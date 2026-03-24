import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, gt, isNull, lt } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type DrizzleDatabase,
} from '../../../../database/database.module';
import {
  refreshTokens,
  type RefreshTokenRecord,
} from '../../../../database/schema';
import { RefreshToken } from '../../domain/entities/refresh-token.entity';
import {
  type CreateRefreshTokenRepositoryInput,
  type IRefreshTokenRepository,
} from '../../domain/interfaces/refresh-token.repository.interface';

@Injectable()
export class DrizzleRefreshTokenRepository
  implements IRefreshTokenRepository
{
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: DrizzleDatabase,
  ) {}

  async create(
    data: CreateRefreshTokenRepositoryInput,
  ): Promise<RefreshToken> {
    const [createdToken] = await this.db
      .insert(refreshTokens)
      .values({
        id: data.id,
        userId: data.userId,
        hashedToken: data.hashedToken,
        expiresAt: data.expiresAt,
      })
      .returning();

    return this.toEntity(createdToken);
  }

  async findById(id: string): Promise<RefreshToken | null> {
    const [token] = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.id, id));

    return token ? this.toEntity(token) : null;
  }

  async findValidById(id: string): Promise<RefreshToken | null> {
    const [token] = await this.db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.id, id),
          isNull(refreshTokens.revokedAt),
          gt(refreshTokens.expiresAt, new Date()),
        ),
      );

    return token ? this.toEntity(token) : null;
  }

  async findActiveByUserId(userId: string): Promise<RefreshToken[]> {
    const tokens = await this.db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          isNull(refreshTokens.revokedAt),
          gt(refreshTokens.expiresAt, new Date()),
        ),
      )
      .orderBy(desc(refreshTokens.createdAt));

    return tokens.map((token) => this.toEntity(token));
  }

  async revoke(id: string, revokedAt = new Date()): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt })
      .where(eq(refreshTokens.id, id));
  }

  async revokeAllByUserId(
    userId: string,
    revokedAt = new Date(),
  ): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt })
      .where(
        and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)),
      );
  }

  async deleteExpired(referenceDate = new Date()): Promise<number> {
    const deletedTokens = await this.db
      .delete(refreshTokens)
      .where(lt(refreshTokens.expiresAt, referenceDate))
      .returning({ id: refreshTokens.id });

    return deletedTokens.length;
  }

  private toEntity(record: RefreshTokenRecord): RefreshToken {
    return RefreshToken.create({
      id: record.id,
      userId: record.userId,
      hashedToken: record.hashedToken,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      revokedAt: record.revokedAt,
    });
  }
}
