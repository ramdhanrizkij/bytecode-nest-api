import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '../../database/database.module';
import { QueueModule } from '../../queue/queue.module';
import { UserModule } from '../user/user.module';
import {
  AUTH_TOKEN_SERVICE,
} from './domain/interfaces/auth-token-service.interface';
import {
  REFRESH_TOKEN_REPOSITORY,
} from './domain/interfaces/refresh-token.repository.interface';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { DrizzleRefreshTokenRepository } from './infrastructure/repositories/drizzle-refresh-token.repository';
import { JwtAccessStrategy } from './infrastructure/strategies/jwt-access.strategy';
import { JwtRefreshStrategy } from './infrastructure/strategies/jwt-refresh.strategy';
import { JwtTokenService } from './infrastructure/services/jwt-token.service';
import { AuthController } from './presentation/controllers/auth.controller';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { JwtRefreshGuard } from './presentation/guards/jwt-refresh.guard';

@Module({
	imports: [
		DatabaseModule,
		QueueModule,
		UserModule,
		PassportModule.register({ defaultStrategy: 'jwt' }),
		JwtModule.registerAsync({
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => ({
				secret:
					configService.get<string>('jwt.accessSecret') ??
					'change-me-access-secret',
				signOptions: {
					expiresIn:
						((configService.get<string>('jwt.accessExpiresIn') ??
							'15m') as JwtSignOptions['expiresIn']),
				},
			}),
		}),
	],
	controllers: [AuthController],
	providers: [
		DrizzleRefreshTokenRepository,
		JwtTokenService,
		JwtAccessStrategy,
		JwtRefreshStrategy,
		JwtAuthGuard,
		JwtRefreshGuard,
		RegisterUserUseCase,
		LoginUseCase,
		RefreshTokenUseCase,
		LogoutUseCase,
		{
			provide: REFRESH_TOKEN_REPOSITORY,
			useExisting: DrizzleRefreshTokenRepository,
		},
		{
			provide: AUTH_TOKEN_SERVICE,
			useExisting: JwtTokenService,
		},
	],
	exports: [
		REFRESH_TOKEN_REPOSITORY,
		AUTH_TOKEN_SERVICE,
		JwtAuthGuard,
		JwtRefreshGuard,
		PassportModule,
	],
})
export class AuthModule {}
