import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny } from 'zod';

interface ValidateSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: ZodTypeAny | ValidateSchemas) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if ('safeParse' in schemas || 'parseAsync' in schemas) {
        req.body = await (schemas as any).parseAsync(req.body);
      } else {
        const valSchemas = schemas as ValidateSchemas;
        if (valSchemas.body) {
          req.body = await valSchemas.body.parseAsync(req.body);
        }
        if (valSchemas.query) {
          req.query = await valSchemas.query.parseAsync(req.query) as any;
        }
        if (valSchemas.params) {
          req.params = await valSchemas.params.parseAsync(req.params) as any;
        }
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
