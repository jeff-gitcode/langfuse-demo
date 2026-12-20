Jeff, for your **Langfuse demo**, I'd recommend creating an **end-to-end user journey video** that shows:

1. How the user interacts with the AI application.
2. What happens behind the scenes with the LLM.
3. How Langfuse captures each interaction.
4. How traces help developers understand and debug the process.

The key is to **synchronize the user experience with Langfuse traces**, rather than simply recording the Langfuse dashboard.

## 1. Recommended tools


| Tool                             | Purpose                                                  | Recommendation               |
| -------------------------------- | -------------------------------------------------------- | ---------------------------- |
| **Playwright MCP**               | Automate browser interactions and record footage         | ⭐ Best for automated demos   |
| **OBS Studio**                   | Record the application and Langfuse side by side         | Best for live demonstrations |
| **Remotion**                     | Create animated technical walkthrough videos using React | Best for polished videos     |
| **Langfuse Sessions**            | Group multiple LLM traces into a complete conversation   | Essential                    |
| **Claude Code / GitHub Copilot** | Help generate scripts, automation and video compositions | Useful for automation        |


Playwright supports video recording, including action callouts and chapter markers through its MCP tooling. [\[](https://playwright.dev/mcp/tools/video)[playwright.dev](http://playwright.dev)[\]](https://playwright.dev/mcp/tools/video)

OBS supports recording different application windows and configuring recording scenes. [\[](https://obsproject.com/kb/quick-start-guide)[obsproject.com](http://obsproject.com)[\]](https://obsproject.com/kb/quick-start-guide)

Remotion supports programmatic video generation with React. [\[](https://v3.remotion.dev/)[v3.remotion.dev](http://v3.remotion.dev)[\]](https://v3.remotion.dev/)

---

## 2. How I would structure your demo

### Example: AI-powered customer support assistant

**Scene 1: User starts a conversation**

Show:

- User opens the application.
- User types a question.
- AI starts processing.

**Scene 2: Behind-the-scenes LLM processing**

Show an animated journey:

User → Application → Backend API → LLM → AI Response

For RAG applications, include retrieval, context construction and generation.

**Scene 3: Langfuse trace visualization**

Show the corresponding Langfuse trace:

- Input prompt
- LLM model
- Retrieval or tool calls
- Token usage
- Latency
- Output

Langfuse provides tracing for LLM calls and other application operations, including retrieval and API calls. [\[](https://docs.langfuse.com/)[docs.langfuse.com](http://docs.langfuse.com)[\]](https://docs.langfuse.com/)

**Scene 4: Complete conversation journey**

User asks follow-up questions.

Show how the interactions are grouped under one Langfuse session.

Langfuse Sessions support grouping multiple traces and replaying the conversation. [\[](https://langfuse.com/docs/observability/features/sessions)[langfuse.com](http://langfuse.com)[\]](https://langfuse.com/docs/observability/features/sessions)

**Scene 5: Debugging and observability**

Show:

- A slow LLM request
- The corresponding trace
- Where latency occurred
- How developers investigate it

---

## 3. Best approach: Playwright MCP + Langfuse + Remotion

Since you're interested in AI-assisted development, I recommend this workflow.

### Step 1: Use Playwright MCP to automate the user journey

For example:



1\. Open the AI application

2\. Enter the first user question

3\. Wait for the AI response

4\. Enter a follow-up question

5\. Open the Langfuse dashboard

6\. Find the corresponding session

7\. Open the trace details

8\. Record the demonstration



Playwright MCP provides video recording tools such as `browser_start_video`, `browser_video_chapter`, and `browser_stop_video`. [\[](https://playwright.dev/mcp/tools/video)[playwright.dev](http://playwright.dev)[\]](https://playwright.dev/mcp/tools/video)

### Step 2: Connect interactions using Langfuse session IDs

Use the same `sessionId` across the user's conversation.

This allows Langfuse to group related observations and traces. [\[](https://langfuse.com/docs/observability/features/sessions)[langfuse.com](http://langfuse.com)[\]](https://langfuse.com/docs/observability/features/sessions)

### Step 3: Create a polished video with Remotion

Use the recorded footage alongside animated technical explanations.

My suggested layout:

- **Left:** User application
- **Middle:** Animated LLM processing flow
- **Right:** Corresponding Langfuse trace

The animation is a visual explanation, while the trace provides evidence of what actually happened.

---

## 4. Create a reusable AI skill for demo generation

You could create a custom skill:

`langfuse-demo-video`

Example skill instructions:



\# Langfuse Demo Video Skill

\## Goal

Create an end-to-end demonstration video

showing user interactions, LLM processing,

and corresponding Langfuse traces.

\## Workflow

1\. Analyze the AI application.

2\. Create a user journey scenario.

3\. Generate Playwright automation.

4\. Record user interactions.

5\. Capture corresponding Langfuse traces.

6\. Create an animated LLM processing flow.

7\. Synchronize the recordings.

8\. Generate a narrated demo video.

\## Output

\- [demo-scenario.md](http://demo-scenario.md)

\- playwright-demo.spec.ts

\- user-journey.webm

\- langfuse-traces.webm

\- llm-workflow-animation.mp4

\- final-demo.mp4



This is a proposed skill design, not a built-in Langfuse capability.

## 5. My recommendation

For your demo, I'd choose:

**Claude Code or Copilot CLI + Playwright MCP + Langfuse + Remotion**

This gives you a repeatable workflow for generating demonstrations instead of manually recording everything.

There are two useful approaches:

- **Real-time screen recording:** Best for showing an actual working application.
- **Automated cinematic walkthrough:** Best for presentations, architecture demonstrations and stakeholder demos.

I would use a combination of both.

### One question

Are you aiming to create:

**A.** A real screen-recording video showing actual user interactions and Langfuse traces?

**B.** An animated video showing the entire journey with moving data, LLM calls and Langfuse traces?

**C.** A combination of both, automatically generated using AI agents?

For your Langfuse demonstration, **C would be my recommendation**.