import { NextFunction, Request, Response } from 'express';
import { apiError } from '../utils/apiError';

const errorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  const isProd = process.env.NODE_ENV === 'dev';

  if (error instanceof apiError) {
    return res.status(error.statusCode).json({
      message: error.message,
      statusCode: error.statusCode,
      success: false,
      errors: isProd ? [] : error.errors,
      stack: isProd ? [] : error.stack,
    });
  }

  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
    return res.status(409).json({
      message: 'Dublicate key value found',
      statusCode: 409,
      success: false,
    });
  }

  const err = error as Error;

  console.log(err);

  res.status(500).json({
    message: 'Internal server Error',
    statusCode: 500,
    success: false,
    errors: isProd ? [] : error.errors,
  });
};

export default errorHandler;
