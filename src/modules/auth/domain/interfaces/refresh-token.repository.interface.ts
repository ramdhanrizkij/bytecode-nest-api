import { RefreshToken } from '../entities/refresh-token.entity';

export const REFRESH_TOKEN_REPOSITORY = Symbol('REFRESH_TOKEN_REPOSITORY');

export interface CreateRefreshTokenRepositoryInput {
  id: string;
  userId: string;
  hashedToken: string;
  expiresAt: Date;
}

export interface IRefreshTokenRepository {
  create(data: CreateRefreshTokenRepositoryInput): Promise<RefreshToken>;
  findById(id: string): Promise<RefreshToken | null>;
  findValidById(id: string): Promise<RefreshToken | null>;
  findActiveByUserId(userId: string): Promise<RefreshToken[]>;
  revoke(id: string, revokedAt?: Date): Promise<void>;
  revokeAllByUserId(userId: string, revokedAt?: Date): Promise<void>;
  deleteExpired(referenceDate?: Date): Promise<number>;
}
