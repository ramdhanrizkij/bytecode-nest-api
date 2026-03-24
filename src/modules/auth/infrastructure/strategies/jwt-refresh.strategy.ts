import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { RefreshRequestUser } from '../../domain/types/auth-payload.type';

interface RefreshTokenPayload {
  sub: string;
  email: string;
  tokenId: string;
  type: 'refresh';
}

interface RefreshTokenRequest extends Request {
  body: {
    refreshToken?: string;
  };
}

const extractRefreshToken = (request: RefreshTokenRequest): string | null => {
  const bearerToken = ExtractJwt.fromAuthHeaderAsBearerToken()(request);

  if (bearerToken) {
    return bearerToken;
  }

  return request.body?.refreshToken ?? null;
};

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: extractRefreshToken,
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('jwt.refreshSecret') ?? 'change-me-refresh-secret',
      passReqToCallback: true,
    });
  }

  validate(
    request: RefreshTokenRequest,
    payload: RefreshTokenPayload,
  ): RefreshRequestUser {
    return {
      userId: payload.sub,
      email: payload.email,
      tokenId: payload.tokenId,
      type: payload.type,
      refreshToken: extractRefreshToken(request) ?? '',
    };
  }
}
