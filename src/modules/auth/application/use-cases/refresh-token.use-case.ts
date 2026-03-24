import { Inject, Injectable } from '@nestjs/common';
import { UnauthorizedError } from '../../../../common/errors/unauthorized.error';
import { comparePassword } from '../../../../common/utils/password.util';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../user/domain/interfaces/user.repository.interface';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/interfaces/refresh-token.repository.interface';
import type { AuthResult } from '../../domain/types/auth-result.type';
import type { RefreshRequestUser } from '../../domain/types/auth-payload.type';
import { toAuthUserProfile } from './auth.mapper';
import {
  AUTH_TOKEN_SERVICE,
  type IAuthTokenService,
} from '../../domain/interfaces/auth-token-service.interface';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(AUTH_TOKEN_SERVICE)
    private readonly authTokenService: IAuthTokenService,
  ) {}

  async execute(refreshRequestUser: RefreshRequestUser): Promise<AuthResult> {
    const storedToken = await this.refreshTokenRepository.findValidById(
      refreshRequestUser.tokenId,
    );

    if (!storedToken) {
      throw new UnauthorizedError('Refresh token is invalid or revoked');
    }

    if (storedToken.userId !== refreshRequestUser.userId) {
      throw new UnauthorizedError('Refresh token does not belong to this user');
    }

    const matches = await comparePassword(
      refreshRequestUser.refreshToken,
      storedToken.hashedToken,
    );

    if (!matches) {
      throw new UnauthorizedError('Refresh token is invalid or revoked');
    }

    const user = await this.userRepository.findById(refreshRequestUser.userId);

    if (!user) {
      throw new UnauthorizedError('User not found for refresh token');
    }

    await this.refreshTokenRepository.revoke(storedToken.id);

    const tokens = await this.authTokenService.issueTokenPair({
      userId: user.id,
      email: user.email,
    });

    return {
      user: toAuthUserProfile(user),
      tokens,
    };
  }
}
