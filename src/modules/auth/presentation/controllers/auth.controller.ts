import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { RefreshRequestUser } from '../../domain/types/auth-payload.type';
import type { AuthResult } from '../../domain/types/auth-result.type';
import { LoginDto } from '../../application/dto/login.dto';
import { LogoutDto } from '../../application/dto/logout.dto';
import { RefreshTokenDto } from '../../application/dto/refresh-token.dto';
import { RegisterUserDto } from '../../application/dto/register-user.dto';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case';
import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { JwtRefreshGuard } from '../guards/jwt-refresh.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  async register(@Body() dto: RegisterUserDto): Promise<{
    message: string;
    data: AuthResult;
  }> {
    const result = await this.registerUserUseCase.execute(dto);

    return {
      message: 'Registration successful',
      data: result,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and issue token pair' })
  async login(@Body() dto: LoginDto): Promise<{
    message: string;
    data: AuthResult;
  }> {
    const result = await this.loginUseCase.execute(dto);

    return {
      message: 'Login successful',
      data: result,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rotate refresh token and issue a new token pair' })
  async refresh(
    @CurrentUser() currentUser: RefreshRequestUser,
    @Body() _dto: RefreshTokenDto,
  ): Promise<{
    message: string;
    data: AuthResult;
  }> {
    const result = await this.refreshTokenUseCase.execute(currentUser);

    return {
      message: 'Token refreshed successfully',
      data: result,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Invalidate refresh token or all active sessions' })
  async logout(
    @CurrentUser() currentUser: RefreshRequestUser,
    @Body() dto: LogoutDto,
  ): Promise<{
    message: string;
    data: null;
  }> {
    await this.logoutUseCase.execute({
      userId: currentUser.userId,
      tokenId: currentUser.tokenId,
      revokeAll: dto.revokeAll,
    });

    return {
      message: dto.revokeAll
        ? 'All sessions revoked successfully'
        : 'Logout successful',
      data: null,
    };
  }
}
