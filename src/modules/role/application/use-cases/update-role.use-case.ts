import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../common/errors/conflict.error';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../domain/interfaces/role.repository.interface';
import type { UpdateRoleDto } from '../dto/update-role.dto';

@Injectable()
export class UpdateRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(id: string, dto: UpdateRoleDto) {
    const currentRole = await this.roleRepository.findById(id);

    if (!currentRole) {
      throw new NotFoundError('Role not found');
    }

    if (dto.name && dto.name !== currentRole.name) {
      const existingRole = await this.roleRepository.findByName(dto.name);

      if (existingRole) {
        throw new ConflictError('Role name is already in use');
      }
    }

    const updatedRole = await this.roleRepository.update(id, dto);

    if (!updatedRole) {
      throw new NotFoundError('Role not found');
    }

    return updatedRole;
  }
}
