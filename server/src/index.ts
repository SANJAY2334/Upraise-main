import * as Sentry from "@sentry/node";
import { config } from "./config.js";
import { ensureSuperAdminConfigured, prisma } from "./prisma.js";
import { app } from "./server.js";
import { logger } from "./shared/logger.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

let server: ReturnType<typeof app.listen> | undefined;
let isShuttingDown = false;

async function shutdown(signal: string, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info({ signal }, "Shutting down UPRISE API gracefully...");

  const forceExitTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out; forcing exit");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
      logger.info("HTTP server closed");
    }

    await prisma.$disconnect();
    logger.info("Prisma disconnected");

    if (config.sentryDsn) {
      await Sentry.close(2000);
    }
  } catch (error) {
    logger.error({ error }, "Error during graceful shutdown");
    exitCode = 1;
  } finally {
    clearTimeout(forceExitTimer);
    process.exit(exitCode);
  }
}

process.on("SIGTERM", () => void shutdown("SIGTERM", 0));
process.on("SIGINT", () => void shutdown("SIGINT", 0));

process.on("unhandledRejection", (reason) => {
  logger.error({ error: reason }, "Unhandled promise rejection");
  if (config.sentryDsn) {
    Sentry.captureException(reason);
  }
});

process.on("uncaughtException", (error) => {
  logger.fatal({ error }, "Uncaught exception; shutting down");
  if (config.sentryDsn) {
    Sentry.captureException(error);
  }
  void shutdown("uncaughtException", 1);
});

ensureSuperAdminConfigured()
  .then(() => {
    server = app.listen(config.port, () => {
      logger.info(`UPRISE API listening on http://localhost:${config.port}`);
    });
  })
  .catch((error) => {
    logger.fatal({ error }, "Failed to initialize server");
    process.exit(1);
  });
