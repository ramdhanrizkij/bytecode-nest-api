import { Inject, Injectable } from '@nestjs/common';
import { UnauthorizedError } from '../../../../common/errors/unauthorized.error';
import { comparePassword } from '../../../../common/utils/password.util';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../user/domain/interfaces/user.repository.interface';
import type { LoginDto } from '../dto/login.dto';
import {
  AUTH_TOKEN_SERVICE,
  type IAuthTokenService,
} from '../../domain/interfaces/auth-token-service.interface';
import type { AuthResult } from '../../domain/types/auth-result.type';
import { toAuthUserProfile } from './auth.mapper';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(AUTH_TOKEN_SERVICE)
    private readonly authTokenService: IAuthTokenService,
  ) {}

  async execute(dto: LoginDto): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await comparePassword(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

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
