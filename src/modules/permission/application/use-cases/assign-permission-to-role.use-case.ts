import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../domain/interfaces/permission.repository.interface';
import type { AssignRolePermissionsDto } from '../dto/assign-role-permissions.dto';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../../role/domain/interfaces/role.repository.interface';

@Injectable()
export class AssignPermissionToRoleUseCase {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(roleId: string, dto: AssignRolePermissionsDto): Promise<void> {
    const role = await this.roleRepository.findById(roleId);

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    const permissions = await Promise.all(
      dto.permissionIds.map((permissionId) =>
        this.permissionRepository.findById(permissionId),
      ),
    );

    if (permissions.some((permission) => !permission)) {
      throw new NotFoundError('One or more permissions were not found');
    }

    await this.permissionRepository.assignPermissionsToRole(
      roleId,
      dto.permissionIds,
    );
  }
}
