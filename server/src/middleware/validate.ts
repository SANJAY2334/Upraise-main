import type { NextFunction, Request, Response } from "express";
import { z, type ZodType } from "zod";
import { ValidationError } from "../shared/errors.js";

type ValidationSchemas = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
  headers?: ZodType;
  cookies?: ZodType;
};

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      // Validate Body
      if (schemas.body) {
        const parsed = schemas.body.safeParse(req.body);

        if (!parsed.success) {
          throw new ValidationError("Invalid request body.", z.treeifyError(parsed.error));
        }

        req.body = parsed.data;
      }

      // Validate Query
      if (schemas.query) {
        const parsed = schemas.query.safeParse(req.query);

        if (!parsed.success) {
          throw new ValidationError("Invalid query parameters.", z.treeifyError(parsed.error));
        }

        Object.assign(req.query, parsed.data as Record<string, unknown>);
      }

      // Validate Params
      if (schemas.params) {
        const parsed = schemas.params.safeParse(req.params);

        if (!parsed.success) {
          throw new ValidationError("Invalid path parameters.", z.treeifyError(parsed.error));
        }

        Object.assign(req.params, parsed.data as Record<string, unknown>);
      }

      // Validate Headers
      if (schemas.headers) {
        const parsed = schemas.headers.safeParse(req.headers);

        if (!parsed.success) {
          throw new ValidationError("Invalid request headers.", z.treeifyError(parsed.error));
        }
      }

      // Validate Cookies
      if (schemas.cookies) {
        const parsed = schemas.cookies.safeParse(req.cookies);

        if (!parsed.success) {
          throw new ValidationError("Invalid cookies payload.", z.treeifyError(parsed.error));
        }
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

export function validateBody(schema: ZodType) {
  return validate({ body: schema });
}

export function validateQuery(schema: ZodType) {
  return validate({ query: schema });
}

export function validateParams(schema: ZodType) {
  return validate({ params: schema });
}
