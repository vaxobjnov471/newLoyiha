const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const setupSwagger = require("./swagger/swagger");
const apiRouter = require("./router");
const HttpError = require("./utils/httpError");
const {
  notFoundHandler,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

const localPort = Number(process.env.PORT || 5000);
const defaultCorsOrigins = `http://localhost:${localPort},http://localhost:5173`;
const corsOrigins = (`${process.env.CORS_ORIGIN || ""},${defaultCorsOrigins}`)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        new HttpError(403, "CORS_ORIGIN_NOT_ALLOWED", "Origin is not allowed.")
      );
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

setupSwagger(app);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", apiRouter);

const frontendDistDir = path.resolve(__dirname, "../frontend/dist");
const frontendIndexHtml = path.join(frontendDistDir, "index.html");
const hasFrontendBuild = fs.existsSync(frontendIndexHtml);

if (hasFrontendBuild) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(frontendIndexHtml);
    }
    return next();
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;