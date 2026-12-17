require("dotenv").config();
const app = require("./app");
const { sequelize, syncDatabase } = require("./models");

const port = Number(process.env.PORT || 5000);

async function startServer() {
  await sequelize.authenticate();
  await syncDatabase();

  const server = app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
    console.log(`Swagger documentation: http://localhost:${port}/api-docs`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Closing server.`);
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Unable to start API server:", error);
  process.exitCode = 1;
});
