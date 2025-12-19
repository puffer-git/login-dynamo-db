const serverless = require("serverless-http");

require("dotenv").config();

const { app } = require("./app")

if (process.env.ENVIRONMENT == "production") {
  exports.handler = serverless(app);
} else {
  app.listen(4000, () => {
    console.log(`Server is listening on port 4000.`);
  });
}