import type {
  JwtAccessPayload,
  JwtRefreshPayload,
} from '../types/auth-payload.type';
import type { TokenPair } from '../types/token-pair.type';

export const AUTH_TOKEN_SERVICE = Symbol('AUTH_TOKEN_SERVICE');

export interface IssueTokenPairInput {
  userId: string;
  email: string;
}

export interface VerifyRefreshTokenResult {
  payload: JwtRefreshPayload;
  refreshToken: string;
}

export interface IAuthTokenService {
  issueTokenPair(input: IssueTokenPairInput): Promise<TokenPair>;
  verifyAccessToken(token: string): Promise<JwtAccessPayload>;
  verifyRefreshToken(token: string): Promise<VerifyRefreshTokenResult>;
  getRefreshTokenExpirationDate(): Date;
}
