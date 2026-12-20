import { seedDemoFixture } from './demo-fixture';

seedDemoFixture()
  .then((fixture) => {
    console.log(JSON.stringify({
      runId: fixture.runId,
      chatTraces: fixture.chatTraceIds.length,
      datasetItems: fixture.datasetItemCount,
      failedTrace: fixture.failedTraceName,
      agentTrace: fixture.agentTraceName,
    }, null, 2));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
