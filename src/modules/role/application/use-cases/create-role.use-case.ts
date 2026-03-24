import { Inject, Injectable } from '@nestjs/common';
import { ConflictError } from '../../../../common/errors/conflict.error';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../domain/interfaces/role.repository.interface';
import type { CreateRoleDto } from '../dto/create-role.dto';

@Injectable()
export class CreateRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(dto: CreateRoleDto) {
    const existingRole = await this.roleRepository.findByName(dto.name);

    if (existingRole) {
      throw new ConflictError('Role name is already in use');
    }

    return this.roleRepository.create({
      name: dto.name,
      description: dto.description,
    });
  }
}
