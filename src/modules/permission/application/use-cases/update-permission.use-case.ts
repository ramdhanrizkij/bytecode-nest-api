import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../common/errors/conflict.error';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../domain/interfaces/permission.repository.interface';
import type { UpdatePermissionDto } from '../dto/update-permission.dto';

@Injectable()
export class UpdatePermissionUseCase {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async execute(id: string, dto: UpdatePermissionDto) {
    const currentPermission = await this.permissionRepository.findById(id);

    if (!currentPermission) {
      throw new NotFoundError('Permission not found');
    }

    if (dto.name && dto.name !== currentPermission.name) {
      const existingPermission = await this.permissionRepository.findByName(dto.name);

      if (existingPermission) {
        throw new ConflictError('Permission name is already in use');
      }
    }

    const updatedPermission = await this.permissionRepository.update(id, dto);

    if (!updatedPermission) {
      throw new NotFoundError('Permission not found');
    }

    return updatedPermission;
  }
}
