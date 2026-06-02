import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

const PRISMA_UNIQUE_CONSTRAINT = 'P2002';
const PRISMA_FOREIGN_KEY = 'P2003';
const PRISMA_NOT_FOUND = 'P2025';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message = typeof res === 'string' ? res : Array.isArray((res as any).message) ? (res as any).message[0] : (res as any).message || message;
    } else if ((exception as any)?.code === PRISMA_UNIQUE_CONSTRAINT) {
      status = HttpStatus.CONFLICT;
      message = 'A record with this value already exists';
    } else if ((exception as any)?.code === PRISMA_FOREIGN_KEY) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Referenced record not found';
    } else if ((exception as any)?.code === PRISMA_NOT_FOUND) {
      status = HttpStatus.NOT_FOUND;
      message = 'Record not found';
    }

    this.logger.error(`${request.method} ${request.url} - ${status} - ${message}`, exception instanceof Error ? exception.stack : '');

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
    });
  }
}
