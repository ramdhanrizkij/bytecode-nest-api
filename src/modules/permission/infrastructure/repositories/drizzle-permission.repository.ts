import { Inject, Injectable } from '@nestjs/common';
import { and, count, desc, eq, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type DrizzleDatabase,
} from '../../../../database/database.module';
import {
  type PermissionRecord,
  permissions,
  rolePermissions,
  userRoles,
} from '../../../../database/schema';
import { Permission } from '../../domain/entities/permission.entity';
import {
  type CreatePermissionRepositoryInput,
  type IPermissionRepository,
  type PaginatedPermissions,
  type PermissionPaginationParams,
  type UpdatePermissionRepositoryInput,
} from '../../domain/interfaces/permission.repository.interface';

@Injectable()
export class DrizzlePermissionRepository implements IPermissionRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: DrizzleDatabase,
  ) {}

  async create(data: CreatePermissionRepositoryInput): Promise<Permission> {
    const [createdPermission] = await this.db
      .insert(permissions)
      .values({
        name: data.name,
        description: data.description ?? null,
        updatedAt: new Date(),
      })
      .returning();

    return this.toEntity(createdPermission);
  }

  async update(
    id: string,
    data: UpdatePermissionRepositoryInput,
  ): Promise<Permission | null> {
    const updatePayload: Partial<typeof permissions.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (data.name !== undefined) {
      updatePayload.name = data.name;
    }

    if (data.description !== undefined) {
      updatePayload.description = data.description;
    }

    const [updatedPermission] = await this.db
      .update(permissions)
      .set(updatePayload)
      .where(eq(permissions.id, id))
      .returning();

    return updatedPermission ? this.toEntity(updatedPermission) : null;
  }

  async findById(id: string): Promise<Permission | null> {
    const [permission] = await this.db
      .select()
      .from(permissions)
      .where(eq(permissions.id, id));

    return permission ? this.toEntity(permission) : null;
  }

  async findByName(name: string): Promise<Permission | null> {
    const [permission] = await this.db
      .select()
      .from(permissions)
      .where(eq(permissions.name, name));

    return permission ? this.toEntity(permission) : null;
  }

  async list(
    params: PermissionPaginationParams,
  ): Promise<PaginatedPermissions> {
    const page = Math.max(params.page, 1);
    const limit = Math.max(params.limit, 1);
    const offset = (page - 1) * limit;

    const [items, totalResult] = await Promise.all([
      this.db
        .select()
        .from(permissions)
        .orderBy(desc(permissions.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ count: count() }).from(permissions),
    ]);

    return {
      items: items.map((item) => this.toEntity(item)),
      total: Number(totalResult[0]?.count ?? 0),
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(permissions).where(eq(permissions.id, id));
  }

  async assignPermissionsToRole(
    roleId: string,
    permissionIds: string[],
  ): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));

      if (permissionIds.length === 0) {
        return;
      }

      await tx.insert(rolePermissions).values(
        permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
      );
    });
  }

  async removePermissionsFromRole(
    roleId: string,
    permissionIds: string[],
  ): Promise<void> {
    if (permissionIds.length === 0) {
      return;
    }

    await this.db
      .delete(rolePermissions)
      .where(
        and(
          eq(rolePermissions.roleId, roleId),
          inArray(rolePermissions.permissionId, permissionIds),
        ),
      );
  }

  async findByRoleId(roleId: string): Promise<Permission[]> {
    const rows = await this.db
      .select({ permission: permissions })
      .from(rolePermissions)
      .innerJoin(
        permissions,
        eq(rolePermissions.permissionId, permissions.id),
      )
      .where(eq(rolePermissions.roleId, roleId));

    return rows.map(({ permission }) => this.toEntity(permission));
  }

  async findByUserId(userId: string): Promise<Permission[]> {
    const rows = await this.db
      .select({ permission: permissions })
      .from(userRoles)
      .innerJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
      .innerJoin(
        permissions,
        eq(rolePermissions.permissionId, permissions.id),
      )
      .where(eq(userRoles.userId, userId));

    const uniquePermissions = new Map<string, Permission>();

    for (const { permission } of rows) {
      uniquePermissions.set(permission.id, this.toEntity(permission));
    }

    return [...uniquePermissions.values()];
  }

  private toEntity(record: PermissionRecord): Permission {
    return Permission.create({
      id: record.id,
      name: record.name,
      description: record.description,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
