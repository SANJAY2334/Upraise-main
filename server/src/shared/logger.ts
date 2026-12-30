import pino from "pino";
import { config } from "../config.js";

const isProduction = config.nodeEnv === "production";

const options: pino.LoggerOptions = {
  level: isProduction ? "info" : "debug",
  base: {
    env: config.nodeEnv
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers['x-csrf-token']",
      "res.headers['set-cookie']",
      "password",
      "passwordHash",
      "*.password",
      "*.passwordHash",
      "*.token",
      "*.accessToken",
      "*.refreshToken",
      "*.apiSecret",
      "*.apiKey",
      "*.secret"
    ],
    censor: "[REDACTED]"
  }
};

if (!isProduction) {
  options.transport = {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:standard",
      ignore: "pid,hostname,env"
    }
  };
}

export const logger = pino(options);
