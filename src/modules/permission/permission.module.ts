import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { RoleModule } from '../role/role.module';
import {
	PERMISSION_REPOSITORY,
} from './domain/interfaces/permission.repository.interface';
import { DrizzlePermissionRepository } from './infrastructure/repositories/drizzle-permission.repository';
import { PermissionController } from './presentation/controllers/permission.controller';
import { CreatePermissionUseCase } from './application/use-cases/create-permission.use-case';
import { UpdatePermissionUseCase } from './application/use-cases/update-permission.use-case';
import { DeletePermissionUseCase } from './application/use-cases/delete-permission.use-case';
import { ListPermissionsUseCase } from './application/use-cases/list-permissions.use-case';
import { AssignPermissionToRoleUseCase } from './application/use-cases/assign-permission-to-role.use-case';
import { RemovePermissionFromRoleUseCase } from './application/use-cases/remove-permission-from-role.use-case';
import { RbacModule } from '../../rbac/rbac.module';

@Module({
	imports: [DatabaseModule, RoleModule, AuthModule, RbacModule],
	controllers: [PermissionController],
	providers: [
		DrizzlePermissionRepository,
		CreatePermissionUseCase,
		UpdatePermissionUseCase,
		DeletePermissionUseCase,
		ListPermissionsUseCase,
		AssignPermissionToRoleUseCase,
		RemovePermissionFromRoleUseCase,
		{
			provide: PERMISSION_REPOSITORY,
			useExisting: DrizzlePermissionRepository,
		},
	],
	exports: [PERMISSION_REPOSITORY],
})
export class PermissionModule {}
