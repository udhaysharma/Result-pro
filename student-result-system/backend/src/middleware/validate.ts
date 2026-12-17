import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { ApiError } from '../utils/apiError';

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const formattedErrors: Record<string, string[]> = {};
    errors.array().forEach((error) => {
      if ('path' in error) {
        const path = error.path;
        if (!formattedErrors[path]) formattedErrors[path] = [];
        formattedErrors[path].push(error.msg);
      }
    });

    next(ApiError.badRequest('Validation failed', formattedErrors));
  };
};