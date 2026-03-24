import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import {
	PERMISSION_REPOSITORY,
} from '../modules/permission/domain/interfaces/permission.repository.interface';
import { DrizzlePermissionRepository } from '../modules/permission/infrastructure/repositories/drizzle-permission.repository';
import { ROLE_REPOSITORY } from '../modules/role/domain/interfaces/role.repository.interface';
import { DrizzleRoleRepository } from '../modules/role/infrastructure/repositories/drizzle-role.repository';
import { RbacGuard } from './guards/rbac.guard';

@Module({
	imports: [DatabaseModule],
	providers: [
		DrizzleRoleRepository,
		DrizzlePermissionRepository,
		{
			provide: ROLE_REPOSITORY,
			useExisting: DrizzleRoleRepository,
		},
		{
			provide: PERMISSION_REPOSITORY,
			useExisting: DrizzlePermissionRepository,
		},
		RbacGuard,
	],
	exports: [RbacGuard],
})
export class RbacModule {}
