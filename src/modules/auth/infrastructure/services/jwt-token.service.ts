import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { hashPassword } from '../../../../common/utils/password.util';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/interfaces/refresh-token.repository.interface';
import {
  type IAuthTokenService,
  type IssueTokenPairInput,
  type VerifyRefreshTokenResult,
} from '../../domain/interfaces/auth-token-service.interface';
import type { JwtAccessPayload } from '../../domain/types/auth-payload.type';
import type { TokenPair } from '../../domain/types/token-pair.type';

@Injectable()
export class JwtTokenService implements IAuthTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async issueTokenPair(input: IssueTokenPairInput): Promise<TokenPair> {
    const refreshTokenId = randomUUID();

    const accessToken = await this.jwtService.signAsync(
      {
        sub: input.userId,
        email: input.email,
        type: 'access',
      },
      {
        secret: this.getAccessSecret(),
        expiresIn: this.getAccessExpiresInOption(),
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: input.userId,
        email: input.email,
        tokenId: refreshTokenId,
        type: 'refresh',
      },
      {
        secret: this.getRefreshSecret(),
        expiresIn: this.getRefreshExpiresInOption(),
      },
    );

    await this.refreshTokenRepository.create({
      id: refreshTokenId,
      userId: input.userId,
      hashedToken: await hashPassword(refreshToken),
      expiresAt: this.getRefreshTokenExpirationDate(),
    });

    return {
      accessToken,
      refreshToken,
      refreshTokenId,
      accessTokenExpiresIn: this.getAccessExpiresIn(),
      refreshTokenExpiresIn: this.getRefreshExpiresIn(),
    };
  }

  async verifyAccessToken(token: string): Promise<JwtAccessPayload> {
    const payload = await this.jwtService.verifyAsync<{
      sub: string;
      email: string;
      type: 'access';
    }>(token, {
      secret: this.getAccessSecret(),
    });

    return {
      userId: payload.sub,
      email: payload.email,
      type: payload.type,
    };
  }

  async verifyRefreshToken(token: string): Promise<VerifyRefreshTokenResult> {
    const payload = await this.jwtService.verifyAsync<{
      sub: string;
      email: string;
      tokenId: string;
      type: 'refresh';
    }>(token, {
      secret: this.getRefreshSecret(),
    });

    return {
      payload: {
        userId: payload.sub,
        email: payload.email,
        tokenId: payload.tokenId,
        type: payload.type,
      },
      refreshToken: token,
    };
  }

  getRefreshTokenExpirationDate(): Date {
    return new Date(
      Date.now() +
        this.parseDurationToMilliseconds(this.getRefreshExpiresIn()),
    );
  }

  private getAccessSecret(): string {
    return (
      this.configService.get<string>('jwt.accessSecret') ??
      'change-me-access-secret'
    );
  }

  private getRefreshSecret(): string {
    return (
      this.configService.get<string>('jwt.refreshSecret') ??
      'change-me-refresh-secret'
    );
  }

  private getAccessExpiresIn(): string {
    return this.configService.get<string>('jwt.accessExpiresIn') ?? '15m';
  }

  private getAccessExpiresInOption(): JwtSignOptions['expiresIn'] {
    return this.getAccessExpiresIn() as JwtSignOptions['expiresIn'];
  }

  private getRefreshExpiresIn(): string {
    return this.configService.get<string>('jwt.refreshExpiresIn') ?? '7d';
  }

  private getRefreshExpiresInOption(): JwtSignOptions['expiresIn'] {
    return this.getRefreshExpiresIn() as JwtSignOptions['expiresIn'];
  }

  private parseDurationToMilliseconds(duration: string): number {
    const normalizedDuration = duration.trim();
    const durationMatch = normalizedDuration.match(/^(\d+)(ms|s|m|h|d)$/);

    if (!durationMatch) {
      return 7 * 24 * 60 * 60 * 1000;
    }

    const [, value, unit] = durationMatch;
    const amount = Number.parseInt(value, 10);

    switch (unit) {
      case 'ms':
        return amount;
      case 's':
        return amount * 1000;
      case 'm':
        return amount * 60 * 1000;
      case 'h':
        return amount * 60 * 60 * 1000;
      case 'd':
        return amount * 24 * 60 * 60 * 1000;
      default:
        return 7 * 24 * 60 * 60 * 1000;
    }
  }
}
