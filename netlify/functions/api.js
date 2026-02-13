const serverless = require("serverless-http");
const { app, initializeAppOnce } = require("../../server.js");

const expressHandler = serverless(app);

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  await initializeAppOnce();
  return expressHandler(event, context);
};
