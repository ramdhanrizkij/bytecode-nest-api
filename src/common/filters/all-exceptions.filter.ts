import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { DEFAULT_ERROR_CODE } from '../constants/api.constants';
import { DomainError } from '../errors/domain.error';
import type { ApiResponse, ErrorResponseMeta } from '../types/api-response.type';

interface HttpExceptionResponse {
  message?: string | string[];
  error?: string;
  code?: string;
  details?: unknown;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const { statusCode, body } = this.mapException(exception, request.url);

    response.status(statusCode).json(body);
  }

  private mapException(
    exception: unknown,
    path: string,
  ): { statusCode: number; body: ApiResponse<null> } {
    if (exception instanceof DomainError) {
      return {
        statusCode: exception.statusCode,
        body: this.buildErrorBody(
          exception.message,
          exception.code,
          exception.details,
          path,
        ),
      };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const normalizedResponse = this.normalizeHttpExceptionResponse(
        exceptionResponse,
      );

      return {
        statusCode,
        body: this.buildErrorBody(
          normalizedResponse.message,
          normalizedResponse.code,
          normalizedResponse.details,
          path,
        ),
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      body: this.buildErrorBody(
        'Internal server error',
        DEFAULT_ERROR_CODE,
        undefined,
        path,
      ),
    };
  }

  private normalizeHttpExceptionResponse(
    response: string | object,
  ): { message: string; code: string; details?: unknown } {
    if (typeof response === 'string') {
      return {
        message: response,
        code: DEFAULT_ERROR_CODE,
      };
    }

    const exceptionResponse = response as HttpExceptionResponse;
    const message = Array.isArray(exceptionResponse.message)
      ? 'Validation failed'
      : exceptionResponse.message ?? exceptionResponse.error ?? 'Request failed';

    return {
      message,
      code: exceptionResponse.code ?? exceptionResponse.error ?? DEFAULT_ERROR_CODE,
      details: Array.isArray(exceptionResponse.message)
        ? exceptionResponse.message
        : exceptionResponse.details,
    };
  }

  private buildErrorBody(
    message: string,
    code: string,
    details: unknown,
    path: string,
  ): ApiResponse<null> {
    const meta: ErrorResponseMeta = {
      code,
      details,
      path,
      timestamp: new Date().toISOString(),
    };

    return {
      success: false,
      message,
      data: null,
      meta,
    };
  }
}
