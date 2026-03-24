import { Inject, Injectable } from '@nestjs/common';
import { normalizePagination } from '../../../../common/utils/pagination.util';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../domain/interfaces/role.repository.interface';
import type { ListRolesDto } from '../dto/list-roles.dto';

@Injectable()
export class ListRolesUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(dto: ListRolesDto) {
    const pagination = normalizePagination(dto);

    return this.roleRepository.list({
      page: pagination.page,
      limit: pagination.limit,
    });
  }
}
