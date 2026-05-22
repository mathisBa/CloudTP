const { app, output } = require("@azure/functions");

const queueOutput = output.storageQueue({
  queueName: "messages",
  connection: "AzureWebJobsStorage",
});

app.http("httpTrigger", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  extraOutputs: [queueOutput],
  handler: async (request, context) => {
    let body = {};

    try {
      body = await request.json();
    } catch {
      body = {
        message: request.query.get("message") || "Message de test",
      };
    }

    const message = {
      id: Date.now().toString(),
      content: body.message || body.content || "Message vide",
      createdAt: new Date().toISOString(),
    };

    context.extraOutputs.set(queueOutput, message);

    return {
      status: 200,
      jsonBody: {
        status: "Message envoyé dans la queue",
        data: message,
      },
    };
  },
});
