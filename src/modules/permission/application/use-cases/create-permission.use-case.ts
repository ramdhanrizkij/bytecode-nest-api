import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../common/errors/conflict.error';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../domain/interfaces/permission.repository.interface';
import type { CreatePermissionDto } from '../dto/create-permission.dto';

@Injectable()
export class CreatePermissionUseCase {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async execute(dto: CreatePermissionDto) {
    const existingPermission = await this.permissionRepository.findByName(dto.name);

    if (existingPermission) {
      throw new ConflictError('Permission name is already in use');
    }

    return this.permissionRepository.create({
      name: dto.name,
      description: dto.description,
    });
  }
}
