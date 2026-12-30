import * as Sentry from "@sentry/node";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors.js";
import { logger } from "../shared/logger.js";

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const reqId = req.id || "unknown";

  if (err instanceof AppError) {
    logger.warn({
      msg: err.message,
      statusCode: err.statusCode,
      code: err.code,
      details: err.details,
      requestId: reqId,
      url: req.originalUrl,
      method: req.method
    });

    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details,
      requestId: reqId
    });
  }

  // Capture unexpected internal server errors in Sentry
  Sentry.captureException(err, {
    extra: {
      requestId: reqId,
      url: req.originalUrl,
      method: req.method
    }
  });

  // Generic internal server error
  const logPayload: Record<string, any> = {
    requestId: reqId,
    url: req.originalUrl,
    method: req.method
  };

  if (err instanceof Error) {
    logPayload.message = err.message;
    logPayload.name = err.name;
    logPayload.stack = err.stack;
    logPayload.constructorName = err.constructor?.name;
    if ((err as any).cause) {
      logPayload.cause = (err as any).cause;
    }
  } else if (err && typeof err === "object") {
    const errObj = err as Record<string, unknown>;
    const nestedError =
      errObj.error && typeof errObj.error === "object" ? (errObj.error as Record<string, unknown>) : undefined;
    logPayload.message =
      typeof errObj.message === "string"
        ? errObj.message
        : typeof nestedError?.message === "string"
          ? nestedError.message
          : "Plain object error";
    logPayload.name =
      typeof errObj.name === "string"
        ? errObj.name
        : typeof errObj.code === "string"
          ? errObj.code
          : "UnknownObjectError";
    if (typeof errObj.stack === "string") {
      logPayload.stack = errObj.stack;
    }
    logPayload.constructorName = err.constructor?.name;
  } else {
    logPayload.message = String(err);
    logPayload.name = "PrimitiveError";
  }

  // Extract Prisma & Cloudinary metadata if present
  if (err && typeof err === "object") {
    if ("code" in err) logPayload.prismaCode = (err as any).code;
    if ("meta" in err) logPayload.prismaMeta = (err as any).meta;
    if ("clientVersion" in err) logPayload.prismaClientVersion = (err as any).clientVersion;
    if ("http_code" in err) logPayload.cloudinaryHttpCode = (err as any).http_code;
  }

  logger.error(logPayload, "Unexpected internal server error occurred");

  return res.status(500).json({
    success: false,
    message: "Unexpected server error.",
    code: "INTERNAL_SERVER_ERROR",
    requestId: reqId
  });
}
