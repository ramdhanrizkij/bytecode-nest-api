import {
  DEFAULT_ACCEPTED_MESSAGE,
  DEFAULT_CREATED_MESSAGE,
  DEFAULT_SUCCESS_MESSAGE,
} from '../constants/api.constants';
import type { ApiResponse } from '../types/api-response.type';

export const ok = <T>(
  message = DEFAULT_SUCCESS_MESSAGE,
  data: T | null = null,
  meta?: Record<string, unknown>,
): ApiResponse<T> => ({
  success: true,
  message,
  data,
  meta,
});

export const created = <T>(
  message = DEFAULT_CREATED_MESSAGE,
  data: T | null = null,
  meta?: Record<string, unknown>,
): ApiResponse<T> => ({
  success: true,
  message,
  data,
  meta,
});

export const accepted = <T>(
  message = DEFAULT_ACCEPTED_MESSAGE,
  data: T | null = null,
  meta?: Record<string, unknown>,
): ApiResponse<T> => ({
  success: true,
  message,
  data,
  meta,
});

export const isApiResponse = <T>(value: unknown): value is ApiResponse<T> => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return 'success' in value && 'message' in value && 'data' in value;
};
