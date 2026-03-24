import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../domain/interfaces/role.repository.interface';

@Injectable()
export class DeleteRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const role = await this.roleRepository.findById(id);

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    await this.roleRepository.delete(id);
  }
}
