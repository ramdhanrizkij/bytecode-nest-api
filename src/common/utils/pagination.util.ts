import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
} from '../constants/api.constants';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface NormalizedPaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export const normalizePagination = (
  params: PaginationParams,
): NormalizedPaginationParams => {
  const page = Math.max(params.page ?? DEFAULT_PAGE, 1);
  const limit = Math.max(params.limit ?? DEFAULT_LIMIT, 1);

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
};
