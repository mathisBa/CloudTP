const { app } = require("@azure/functions");
const { TableClient, AzureNamedKeyCredential } = require("@azure/data-tables");

const account = "devstoreaccount1";
const accountKey =
  "Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==";
const credential = new AzureNamedKeyCredential(account, accountKey);

const tableClient = new TableClient(
  "http://127.0.0.1:10002/devstoreaccount1",
  "Messages",
  credential,
  {
    allowInsecureConnection: true,
  }
);

app.storageQueue("queueTrigger", {
  queueName: "messages",
  connection: "AzureWebJobsStorage",
  handler: async (queueItem, context) => {
    context.log("Message reçu depuis la queue:", queueItem);

    await tableClient.createTable().catch(() => {});

    const entity = {
      partitionKey: "messages",
      rowKey: queueItem.id || Date.now().toString(),
      content: queueItem.content || JSON.stringify(queueItem),
      createdAt: queueItem.createdAt || new Date().toISOString(),
    };

    await tableClient.createEntity(entity);

    context.log("Message écrit dans Table Storage:", entity);
  },
});
