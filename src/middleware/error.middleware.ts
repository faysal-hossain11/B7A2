import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { sendErrorResponse } from '../utils/response';
import { StatusCodes } from 'http-status-codes';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  let statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ZodError') {
    statusCode = StatusCodes.BAD_REQUEST;
    message = 'Validation Error';
    return sendErrorResponse(res, statusCode, message, err.errors);
  }

  if (err.code === '23505') { // Postgres unique violation
    statusCode = StatusCodes.CONFLICT;
    message = 'Duplicate field value entered';
  }

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  sendErrorResponse(res, statusCode, message, err.errors || undefined);
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Not Found - ${req.originalUrl}`, StatusCodes.NOT_FOUND));
};
