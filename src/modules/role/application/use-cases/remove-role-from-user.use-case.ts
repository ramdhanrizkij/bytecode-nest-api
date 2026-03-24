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
export class RemoveRoleFromUserUseCase {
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

    await this.roleRepository.removeRolesFromUser(userId, dto.roleIds);
  }
}
