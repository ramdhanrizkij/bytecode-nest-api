import { Permission } from '../entities/permission.entity';

export const PERMISSION_REPOSITORY = Symbol('PERMISSION_REPOSITORY');

export interface PermissionPaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedPermissions {
  items: Permission[];
  total: number;
  page: number;
  limit: number;
}

export interface CreatePermissionRepositoryInput {
  name: string;
  description?: string | null;
}

export interface UpdatePermissionRepositoryInput {
  name?: string;
  description?: string | null;
}

export interface IPermissionRepository {
  create(data: CreatePermissionRepositoryInput): Promise<Permission>;
  update(id: string, data: UpdatePermissionRepositoryInput): Promise<Permission | null>;
  findById(id: string): Promise<Permission | null>;
  findByName(name: string): Promise<Permission | null>;
  list(params: PermissionPaginationParams): Promise<PaginatedPermissions>;
  delete(id: string): Promise<void>;
  assignPermissionsToRole(roleId: string, permissionIds: string[]): Promise<void>;
  removePermissionsFromRole(roleId: string, permissionIds: string[]): Promise<void>;
  findByRoleId(roleId: string): Promise<Permission[]>;
  findByUserId(userId: string): Promise<Permission[]>;
}
