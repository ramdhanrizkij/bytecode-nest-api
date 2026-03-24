import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import {
	USER_REPOSITORY,
} from './domain/interfaces/user.repository.interface';
import { DrizzleUserRepository } from './infrastructure/repositories/drizzle-user.repository';

@Module({
	imports: [DatabaseModule],
	providers: [
		DrizzleUserRepository,
		{
			provide: USER_REPOSITORY,
			useExisting: DrizzleUserRepository,
		},
	],
	exports: [USER_REPOSITORY],
})
export class UserModule {}
