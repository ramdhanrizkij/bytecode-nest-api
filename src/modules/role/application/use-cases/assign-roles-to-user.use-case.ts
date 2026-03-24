import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../../user/domain/interfaces/user.repository.interface';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../domain/interfaces/role.repository.interface';
import type { AssignUserRolesDto } from '../dto/assign-user-roles.dto';

@Injectable()
export class AssignRolesToUserUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, dto: AssignUserRolesDto): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const roles = await Promise.all(
      dto.roleIds.map((roleId) => this.roleRepository.findById(roleId)),
    );

    if (roles.some((role) => !role)) {
      throw new NotFoundError('One or more roles were not found');
    }

    await this.roleRepository.assignRolesToUser(userId, dto.roleIds);
  }
}
