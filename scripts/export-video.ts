import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

type MasterSlide = { id: string; title: string; description: string };
type JourneySlide = { id: string; title: string; description: string };
type JourneyTiming = { id: string; start: number; end: number };
type DisplayWindow = { start: number; end: number };

const JOURNEY_CLIP = 'artifacts/videos/end-to-end-journey';
const OVERLAY_DIR = 'artifacts/videos/overlay';
const OVERLAY_ASS = `${OVERLAY_DIR}/journey-overlay.ass`;
const SLIDE_COUNT = 8;
const MIN_DISPLAY_SECONDS = 1.2;
const MASTER_SLIDE_COUNT = 10;
const MASTER_SHORT_LABELS: Record<string, string> = {
  'end-to-end-journey': 'Journey',
  dashboard: 'Dashboard',
  tracing: 'Tracing',
  sessions: 'Sessions',
  prompts: 'Prompts',
  'scores-feedback': 'Scores',
  datasets: 'Datasets',
  experiments: 'Experiments',
  'failed-trace': 'Failed trace',
  agent: 'Agent',
};

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeFilterPath(value: string): string {
  return value.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

function assTime(seconds: number): string {
  const cs = Math.max(0, Math.round(seconds * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
}

function escapeAssText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}');
}

function probeDuration(ffprobe: string, file: string): number {
  const probe = spawnSync(ffprobe, [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    file,
  ], { encoding: 'utf8' });
  if (probe.status !== 0) {
    throw new Error(`ffprobe failed for ${file}: ${String(probe.stderr ?? '').slice(-2000)}`);
  }
  const duration = Number(String(probe.stdout ?? '').trim());
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Could not determine a positive duration for ${file}`);
  }
  return duration;
}

function loadJourneySlides(): JourneySlide[] {
  const manifestPath = 'fixtures/journey-slides.json';
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing journey slide manifest: ${manifestPath}`);
  }
  const slides = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as JourneySlide[];
  if (!Array.isArray(slides) || slides.length !== SLIDE_COUNT) {
    throw new Error(
      `Journey slide manifest must contain exactly ${SLIDE_COUNT} entries; found ${Array.isArray(slides) ? slides.length : 'none'}`,
    );
  }
  for (const slide of slides) {
    if (!slide || typeof slide.id !== 'string' || !slide.id.trim()) {
      throw new Error('Journey slide manifest has an entry without a valid id');
    }
    if (typeof slide.title !== 'string' || !slide.title.trim()) {
      throw new Error(`Journey slide "${slide.id}" has an empty title`);
    }
    if (typeof slide.description !== 'string' || !slide.description.trim()) {
      throw new Error(`Journey slide "${slide.id}" has an empty description`);
    }
  }
  return slides;
}

function loadJourneyTiming(slides: JourneySlide[]): JourneyTiming[] {
  const timingPath = 'artifacts/journey-timing.json';
  if (!fs.existsSync(timingPath)) {
    const clip = `${JOURNEY_CLIP}.webm`;
    if (!fs.existsSync(clip)) {
      throw new Error(`Missing journey clip for fallback timing: ${clip}`);
    }
    const duration = probeDuration(ffprobeStatic.path, clip);
    console.warn(
      `WARNING: ${timingPath} is missing; deriving ${SLIDE_COUNT} equal segments from ${clip} (${duration.toFixed(3)}s). Re-run the journey E2E test to record real timings.`,
    );
    return slides.map((slide, index) => ({
      id: slide.id,
      start: (duration * index) / SLIDE_COUNT,
      end: (duration * (index + 1)) / SLIDE_COUNT,
    }));
  }

  const parsed = JSON.parse(fs.readFileSync(timingPath, 'utf8')) as {
    slides?: JourneyTiming[];
  };
  if (!Array.isArray(parsed.slides) || parsed.slides.length !== SLIDE_COUNT) {
    throw new Error(
      `${timingPath} must contain exactly ${SLIDE_COUNT} slide timings; found ${Array.isArray(parsed.slides) ? parsed.slides.length : 'none'}`,
    );
  }
  for (let index = 0; index < parsed.slides.length; index += 1) {
    const entry = parsed.slides[index];
    if (!entry || entry.id !== slides[index].id) {
      throw new Error(
        `${timingPath} slide ${index} id "${entry?.id}" does not match journey slide "${slides[index].id}"`,
      );
    }
    if (!Number.isFinite(entry.start) || !Number.isFinite(entry.end)) {
      throw new Error(`${timingPath} slide "${entry.id}" has non-finite timing`);
    }
    if (entry.start < 0 || entry.end <= entry.start) {
      throw new Error(`${timingPath} slide "${entry.id}" has an invalid time range`);
    }
    if (index > 0 && entry.start < parsed.slides[index - 1].end) {
      throw new Error(`${timingPath} slide "${entry.id}" overlaps the previous slide`);
    }
  }
  return parsed.slides;
}

function displayWindows(timing: JourneyTiming[]): DisplayWindow[] {
  let previousEnd = 0;
  return timing.map((entry) => {
    const start = Math.max(entry.start, previousEnd);
    const end = Math.max(entry.end, start + MIN_DISPLAY_SECONDS);
    previousEnd = end;
    return { start, end };
  });
}

function assHeaderLines(): string[] {
  return [
    '[Script Info]',
    'ScriptType: v4.00+',
    'PlayResX: 1920',
    'PlayResY: 1080',
    'WrapStyle: 2',
    'ScaledBorderAndShadow: yes',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Default,Arial,34,&H00FFFFFF&,&H000000FF&,&H00000000&,&H00000000&,0,0,0,0,100,100,0,0,1,2,0,8,10,10,10,1',
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];
}

function buildJourneyAss(slides: JourneySlide[], timing: JourneyTiming[]): string {
  // Full ASS colours are &H0000FF00& (green past), &H000000FF& (red current)
  // and &H00808080& (gray remaining); the hex digits are wrapped by \c&H...&.
  const colours = ['0000FF00', '000000FF', '00808080'];
  const windows = displayWindows(timing);
  const lines = assHeaderLines();

  for (let i = 0; i < slides.length; i += 1) {
    const window = windows[i];
    for (let j = 0; j < slides.length; j += 1) {
      const colour = j < i ? colours[0] : j === i ? colours[1] : colours[2];
      const label = `${j + 1} ${slides[j].title}`;
      lines.push(
        `Dialogue: 0,${assTime(window.start)},${assTime(window.end)},Default,,0,0,0,,{\\an8\\pos(${120 + j * 225},130)\\fs30\\b1\\c&H${colour}&}${escapeAssText(label)}`,
      );
    }
    // \an7 (top-left) is required here: \an8 centres the text on \pos x, which
    // clips the long descriptions at x=40. pos(40,185) is otherwise unchanged.
    lines.push(
      `Dialogue: 0,${assTime(window.start)},${assTime(window.end)},Default,,0,0,0,,{\\an7\\pos(40,185)\\fs34\\c&H00FFFFFF&}${escapeAssText(slides[i].description)}`,
    );
  }
  return `${lines.join('\n')}\n`;
}

function burnOverlay(ffmpeg: string, source: string, output: string, ext: string): void {
  const args = ['-y', '-i', source, '-vf', `ass='${escapeFilterPath(OVERLAY_ASS)}'`];
  if (ext === 'mp4') {
    args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
  } else {
    args.push('-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-deadline', 'realtime', '-cpu-used', '8');
  }
  args.push(output);
  const result = spawnSync(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  if (result.status !== 0) {
    throw new Error(
      `Overlay ${ext} render failed for ${output}: status ${result.status}; ${String(result.stderr ?? '').slice(-2000)}`,
    );
  }
}

function generateJourneyOverlay(ffmpeg: string): void {
  const slides = loadJourneySlides();
  const timing = loadJourneyTiming(slides);
  fs.mkdirSync(OVERLAY_DIR, { recursive: true });
  fs.writeFileSync(OVERLAY_ASS, buildJourneyAss(slides, timing));

  burnOverlay(ffmpeg, `${JOURNEY_CLIP}.webm`, `${OVERLAY_DIR}/journey-overlay.webm`, 'webm');
  burnOverlay(ffmpeg, `${JOURNEY_CLIP}.mp4`, `${OVERLAY_DIR}/journey-overlay.mp4`, 'mp4');

  for (const ext of ['webm', 'mp4']) {
    const file = `${OVERLAY_DIR}/journey-overlay.${ext}`;
    if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
      throw new Error(`Overlay ${ext} output was not created: ${file}`);
    }
  }
  console.log(`Journey overlay generated from ${timing.length} timed slides: ${OVERLAY_ASS}`);
}

function loadMasterSlides(): MasterSlide[] {
  const manifestPath = 'fixtures/master-slides.json';
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing master slide manifest: ${manifestPath}`);
  }
  const slides = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as MasterSlide[];
  if (!Array.isArray(slides) || slides.length !== 10) {
    throw new Error(
      `Master slide manifest must contain exactly 10 entries; found ${Array.isArray(slides) ? slides.length : 'none'}`,
    );
  }
  return slides;
}

function parseMasterConcatEntries(listPath: string): string[] {
  if (!fs.existsSync(listPath)) {
    throw new Error(`Missing master concat list: ${listPath}`);
  }
  const entries: string[] = [];
  const lines = fs.readFileSync(listPath, 'utf8').split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) continue;
    const match = /^file\s+'([^']+)'$/.exec(line);
    if (!match) {
      throw new Error(
        `Malformed master concat list ${listPath} at line ${index + 1}: ${line}`,
      );
    }
    entries.push(match[1].replace(/\\/g, '/'));
  }
  if (entries.length !== MASTER_SLIDE_COUNT) {
    throw new Error(
      `Master concat list ${listPath} must contain ${MASTER_SLIDE_COUNT} file entries (one per slide); found ${entries.length}`,
    );
  }
  return entries;
}

function loadMasterWindows(ffprobe: string, listPath: string): DisplayWindow[] {
  const entries = parseMasterConcatEntries(listPath);
  const windows: DisplayWindow[] = [];
  let cursor = 0;
  for (let index = 0; index < MASTER_SLIDE_COUNT; index += 1) {
    const clip = entries[index];
    if (!fs.existsSync(clip)) {
      throw new Error(`Master concat list ${listPath} references a missing file: ${clip}`);
    }
    const end = cursor + probeDuration(ffprobe, clip);
    windows.push({ start: cursor, end });
    cursor = end;
  }
  return windows;
}

function buildMasterAss(slides: MasterSlide[], windows: DisplayWindow[]): string {
  if (windows.length !== slides.length) {
    throw new Error(
      `Master chapter windows (${windows.length}) do not match master slides (${slides.length})`,
    );
  }
  // Full ASS colours are &H0000FF00& (green past), &H000000FF& (red current)
  // and &H00808080& (gray remaining); the hex digits are wrapped by \c&H...&.
  const colours = ['0000FF00', '000000FF', '00808080'];
  const lines = assHeaderLines();

  for (let i = 0; i < slides.length; i += 1) {
    const window = windows[i];
    for (let j = 0; j < slides.length; j += 1) {
      const colour = j < i ? colours[0] : j === i ? colours[1] : colours[2];
      const shortLabel = MASTER_SHORT_LABELS[slides[j].id];
      if (!shortLabel) {
        throw new Error(`No master chapter short label for slide "${slides[j].id}"`);
      }
      const label = `${j + 1} ${shortLabel}`;
      lines.push(
        `Dialogue: 0,${assTime(window.start)},${assTime(window.end)},Default,,0,0,0,,{\\an8\\pos(${70 + j * 185},18)\\fs20\\b1\\c&H${colour}&}${escapeAssText(label)}`,
      );
    }
    // \an7 keeps the description left-aligned at x=40 instead of centring on it.
    // The full title is carried here so the chapter strip can use short labels;
    // wrap with ASS soft line breaks so long descriptions do not clip.
    const description = `${slides[i].title} — ${slides[i].description}`;
    const wrappedDescription = wrapText(escapeAssText(description), 100).join('\\N');
    lines.push(
      `Dialogue: 0,${assTime(window.start)},${assTime(window.end)},Default,,0,0,0,,{\\an7\\pos(40,75)\\fs26\\c&H00FFFFFF&}${wrappedDescription}`,
    );
  }
  return `${lines.join('\n')}\n`;
}

function burnMasterOverlay(ffmpeg: string, ext: string, assPath: string): void {
  const finalPath = `artifacts/videos/langfuse-demo.${ext}`;
  const temporaryPath = `artifacts/videos/langfuse-demo.overlay-tmp.${ext}`;
  const args = ['-y', '-i', finalPath, '-vf', `ass='${escapeFilterPath(assPath)}'`];
  if (ext === 'mp4') {
    args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
  } else {
    args.push('-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-deadline', 'realtime', '-cpu-used', '8');
  }
  args.push(temporaryPath);
  const result = spawnSync(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  if (result.status !== 0) {
    throw new Error(
      `Master ${ext} chapter overlay burn failed for ${temporaryPath}: status ${result.status}; ${String(result.stderr ?? '').slice(-2000)}`,
    );
  }
  if (!fs.existsSync(temporaryPath) || fs.statSync(temporaryPath).size === 0) {
    throw new Error(`Master ${ext} chapter overlay burn produced no output: ${temporaryPath}`);
  }
  fs.copyFileSync(temporaryPath, finalPath);
  fs.rmSync(temporaryPath, { force: true });
}

async function main() {
  fs.mkdirSync('artifacts/videos', { recursive: true });
  // Title cards are no longer rendered; drop any stale directory from a prior export.
  fs.rmSync('artifacts/videos/cards', { recursive: true, force: true });
  if (!ffmpegPath) throw new Error('FFmpeg static binary is unavailable');

  const scenes = [
    'end-to-end-journey',
    'dashboard',
    'tracing',
    'sessions',
    'prompts',
    'scores-feedback',
    'datasets',
    'experiments',
    'failed-trace',
    'agent',
  ];

  const slides = loadMasterSlides();

  for (let i = 0; i < scenes.length; i += 1) {
    const slide = slides[i];
    if (!slide || slide.id !== scenes[i]) {
      throw new Error(
        `Master slide ${i} id "${slide?.id}" does not match scene "${scenes[i]}"`,
      );
    }
    if (!slide.title?.trim()) {
      throw new Error(`Master slide "${slide.id}" has an empty title`);
    }
    if (!slide.description?.trim()) {
      throw new Error(`Master slide "${slide.id}" has an empty description`);
    }
  }

  for (const scene of scenes) {
    const sceneInput = `artifacts/videos/${scene}.webm`;
    const sceneOutput = `artifacts/videos/${scene}.mp4`;
    if (!fs.existsSync(sceneInput)) {
      throw new Error(`Missing scene recording: ${sceneInput}`);
    }
    const conversion = spawnSync(ffmpegPath, [
      '-y',
      '-i',
      sceneInput,
      '-vf',
      'scale=1920:1080:flags=lanczos',
      '-c:v',
      'libx264',
      '-crf',
      '20',
      '-preset',
      'medium',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      sceneOutput,
    ], { stdio: 'inherit' });
    if (conversion.status !== 0) {
      throw new Error(`Scene MP4 conversion failed for ${scene}: status ${conversion.status}`);
    }
  }

  generateJourneyOverlay(ffmpegPath);

  const cwd = process.cwd().replace(/\\/g, '/');
  const clipPath = (scene: string, ext: string) => (
    scene === 'end-to-end-journey'
      ? `${cwd}/${OVERLAY_DIR}/journey-overlay.${ext}`
      : `${cwd}/artifacts/videos/${scene}.${ext}`
  );
  const buildList = (ext: string) => scenes
    .map((scene) => `file '${clipPath(scene, ext)}'`)
    .join('\n');

  const webmList = 'artifacts/videos/master-webm-list.txt';
  fs.writeFileSync(webmList, buildList('webm'));
  const masterWebm = spawnSync(ffmpegPath, [
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    webmList,
    '-c',
    'copy',
    'artifacts/videos/langfuse-demo.webm',
  ], { stdio: 'inherit' });
  if (masterWebm.status !== 0) {
    throw new Error(`Master WebM assembly failed with status ${masterWebm.status}`);
  }

  const mp4List = 'artifacts/videos/master-mp4-list.txt';
  fs.writeFileSync(mp4List, buildList('mp4'));
  const masterMp4 = spawnSync(ffmpegPath, [
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    mp4List,
    '-c',
    'copy',
    'artifacts/videos/langfuse-demo.mp4',
  ], { stdio: 'inherit' });
  if (masterMp4.status !== 0) {
    throw new Error(`Master MP4 assembly failed with status ${masterMp4.status}`);
  }

  const masterAssPaths: Record<string, string> = {};
  for (const ext of ['mp4', 'webm']) {
    const listPath = `artifacts/videos/master-${ext}-list.txt`;
    const windows = loadMasterWindows(ffprobeStatic.path, listPath);
    const assPath = `${OVERLAY_DIR}/master-overlay.${ext}.ass`;
    fs.writeFileSync(assPath, buildMasterAss(slides, windows));
    masterAssPaths[ext] = assPath;
    console.log(`Master ${ext} chapter overlay written from ${windows.length} windows: ${assPath}`);
  }

  for (const ext of ['mp4', 'webm']) {
    burnMasterOverlay(ffmpegPath, ext, masterAssPaths[ext]);
  }

  const probeMaster = (ext: string, expectedCodec: string) => {
    const file = `artifacts/videos/langfuse-demo.${ext}`;
    if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
      throw new Error(`${ext.toUpperCase()} output was not created: ${file}`);
    }
    const probe = spawnSync(ffprobeStatic.path, [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=codec_name,width,height,duration',
      '-of',
      'json',
      file,
    ], { encoding: 'utf8' });
    if (probe.status !== 0) {
      throw new Error(`ffprobe failed for ${file}: ${String(probe.stderr ?? '')}`);
    }
    const stream = (JSON.parse(probe.stdout).streams ?? [])[0];
    if (!stream || stream.codec_name !== expectedCodec) {
      throw new Error(`${file} is missing a ${expectedCodec} video stream`);
    }
    if (stream.width !== 1920 || stream.height !== 1080) {
      throw new Error(
        `${file} resolution was ${stream.width}x${stream.height}, expected 1920x1080`,
      );
    }
    return { file, sizeBytes: fs.statSync(file).size, stream };
  };

  const mp4Info = probeMaster('mp4', 'h264');
  const webmInfo = probeMaster('webm', 'vp9');

  console.log(JSON.stringify({
    output: mp4Info.file,
    sizeBytes: mp4Info.sizeBytes,
    codec: mp4Info.stream.codec_name,
    width: mp4Info.stream.width,
    height: mp4Info.stream.height,
    duration: mp4Info.stream.duration,
    webm: {
      output: webmInfo.file,
      sizeBytes: webmInfo.sizeBytes,
      codec: webmInfo.stream.codec_name,
      width: webmInfo.stream.width,
      height: webmInfo.stream.height,
      duration: webmInfo.stream.duration,
    },
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
