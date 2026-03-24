import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../common/errors/conflict.error';
import { ValidationError } from '../../../../common/errors/validation.error';
import { hashPassword } from '../../../../common/utils/password.util';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../user/domain/interfaces/user.repository.interface';
import type { RegisterUserDto } from '../dto/register-user.dto';
import {
  AUTH_TOKEN_SERVICE,
  type IAuthTokenService,
} from '../../domain/interfaces/auth-token-service.interface';
import type { AuthResult } from '../../domain/types/auth-result.type';
import { toAuthUserProfile } from './auth.mapper';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(AUTH_TOKEN_SERVICE)
    private readonly authTokenService: IAuthTokenService,
  ) {}

  async execute(dto: RegisterUserDto): Promise<AuthResult> {
    if (dto.password !== dto.confirmPassword) {
      throw new ValidationError('Password confirmation does not match');
    }

    const existingUser = await this.userRepository.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictError('Email is already registered');
    }

    const hashedPassword = await hashPassword(dto.password);
    const user = await this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });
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
