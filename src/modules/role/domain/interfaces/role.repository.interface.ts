import { Role } from '../entities/role.entity';

export const ROLE_REPOSITORY = Symbol('ROLE_REPOSITORY');

export interface RolePaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedRoles {
  items: Role[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateRoleRepositoryInput {
  name: string;
  description?: string | null;
}

export interface UpdateRoleRepositoryInput {
  name?: string;
  description?: string | null;
}

export interface IRoleRepository {
  create(data: CreateRoleRepositoryInput): Promise<Role>;
  update(id: string, data: UpdateRoleRepositoryInput): Promise<Role | null>;
  findById(id: string): Promise<Role | null>;
  findByName(name: string): Promise<Role | null>;
  list(params: RolePaginationParams): Promise<PaginatedRoles>;
  delete(id: string): Promise<void>;
  assignRolesToUser(userId: string, roleIds: string[]): Promise<void>;
  removeRolesFromUser(userId: string, roleIds: string[]): Promise<void>;
  findByUserId(userId: string): Promise<Role[]>;
}
