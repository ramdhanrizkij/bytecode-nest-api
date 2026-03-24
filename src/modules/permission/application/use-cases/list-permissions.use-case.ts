import { Inject, Injectable } from '@nestjs/common';
import { normalizePagination } from '../../../../common/utils/pagination.util';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../domain/interfaces/permission.repository.interface';
import type { ListPermissionsDto } from '../dto/list-permissions.dto';

@Injectable()
export class ListPermissionsUseCase {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async execute(dto: ListPermissionsDto) {
    const pagination = normalizePagination(dto);

    return this.permissionRepository.list({
      page: pagination.page,
      limit: pagination.limit,
    });
  }
}
