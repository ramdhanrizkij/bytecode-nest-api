export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  meta?: Record<string, unknown>;
}

export interface SuccessResponseOptions<T> {
  message?: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export interface ErrorResponseMeta extends Record<string, unknown> {
  code: string;
  details?: unknown;
  timestamp?: string;
  path?: string;
}
