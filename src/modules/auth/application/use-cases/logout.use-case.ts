import { Inject, Injectable } from '@nestjs/common';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/interfaces/refresh-token.repository.interface';

export interface LogoutInput {
  userId: string;
  tokenId: string;
  revokeAll?: boolean;
}

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async execute(input: LogoutInput): Promise<void> {
    if (input.revokeAll) {
      await this.refreshTokenRepository.revokeAllByUserId(input.userId);
      return;
    }

    await this.refreshTokenRepository.revoke(input.tokenId);
  }
}
