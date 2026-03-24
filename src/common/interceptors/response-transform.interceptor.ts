import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { DEFAULT_SUCCESS_MESSAGE } from '../constants/api.constants';
import type { ApiResponse } from '../types/api-response.type';
import { isApiResponse, ok } from '../utils/api-response.util';

interface PartialSuccessPayload<T> {
  message?: string;
  data?: T;
  meta?: Record<string, unknown>;
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((value) => {
        if (isApiResponse(value)) {
          return value as ApiResponse<T>;
        }

        if (this.isPartialSuccessPayload(value)) {
          return ok(
            value.message ?? DEFAULT_SUCCESS_MESSAGE,
            (value.data ?? null) as T | null,
            value.meta,
          );
        }

        return ok(DEFAULT_SUCCESS_MESSAGE, (value ?? null) as T | null);
      }),
    );
  }

  private isPartialSuccessPayload(
    value: T,
  ): value is T & PartialSuccessPayload<unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    return ['message', 'data', 'meta'].some((key) => key in value);
  }
}
