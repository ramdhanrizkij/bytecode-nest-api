import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  PERMISSION_REPOSITORY,
  type IPermissionRepository,
} from '../../modules/permission/domain/interfaces/permission.repository.interface';
import {
  ROLE_REPOSITORY,
  type IRoleRepository,
} from '../../modules/role/domain/interfaces/role.repository.interface';
import type { JwtAccessPayload } from '../../modules/auth/domain/types/auth-payload.type';
import { PERMISSIONS_KEY, ROLES_KEY } from '../rbac.constants';

interface RequestWithUser {
  user?: JwtAccessPayload;
}

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
    @Inject(PERMISSION_REPOSITORY)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles =
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (requiredRoles.length === 0 && requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const currentUser = request.user;

    if (!currentUser?.userId) {
      throw new ForbiddenException('Authenticated user context is missing');
    }

    const [roles, permissions] = await Promise.all([
      this.roleRepository.findByUserId(currentUser.userId),
      this.permissionRepository.findByUserId(currentUser.userId),
    ]);

    const roleNames = new Set(roles.map((role) => role.name));
    const permissionNames = new Set(
      permissions.map((permission) => permission.name),
    );

    const hasRequiredRoles = requiredRoles.every((role) => roleNames.has(role));
    const hasRequiredPermissions = requiredPermissions.every((permission) =>
      permissionNames.has(permission),
    );

    if (!hasRequiredRoles || !hasRequiredPermissions) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}
