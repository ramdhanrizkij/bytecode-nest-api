import { Inject, Injectable } from '@nestjs/common';
import { NotFoundError } from '../../../../common/errors/not-found.error';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../domain/interfaces/permission.repository.interface';

@Injectable()
export class DeletePermissionUseCase {
  constructor(
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const permission = await this.permissionRepository.findById(id);

    if (!permission) {
      throw new NotFoundError('Permission not found');
    }

    await this.permissionRepository.delete(id);
  }
}
