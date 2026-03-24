import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { ROLE_REPOSITORY } from './domain/interfaces/role.repository.interface';
import { DrizzleRoleRepository } from './infrastructure/repositories/drizzle-role.repository';
import { RoleController } from './presentation/controllers/role.controller';
import { CreateRoleUseCase } from './application/use-cases/create-role.use-case';
import { UpdateRoleUseCase } from './application/use-cases/update-role.use-case';
import { DeleteRoleUseCase } from './application/use-cases/delete-role.use-case';
import { ListRolesUseCase } from './application/use-cases/list-roles.use-case';
import { AssignRolesToUserUseCase } from './application/use-cases/assign-roles-to-user.use-case';
import { RemoveRoleFromUserUseCase } from './application/use-cases/remove-role-from-user.use-case';
import { RbacModule } from '../../rbac/rbac.module';

@Module({
	imports: [DatabaseModule, UserModule, AuthModule, RbacModule],
	controllers: [RoleController],
	providers: [
		DrizzleRoleRepository,
		CreateRoleUseCase,
		UpdateRoleUseCase,
		DeleteRoleUseCase,
		ListRolesUseCase,
		AssignRolesToUserUseCase,
		RemoveRoleFromUserUseCase,
		{
			provide: ROLE_REPOSITORY,
			useExisting: DrizzleRoleRepository,
		},
	],
	exports: [ROLE_REPOSITORY],
})
export class RoleModule {}
