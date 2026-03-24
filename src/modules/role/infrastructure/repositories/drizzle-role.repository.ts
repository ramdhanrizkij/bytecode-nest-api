import { Inject, Injectable } from '@nestjs/common';
import { and, count, desc, eq, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type DrizzleDatabase,
} from '../../../../database/database.module';
import { type RoleRecord, roles, userRoles } from '../../../../database/schema';
import { Role } from '../../domain/entities/role.entity';
import {
  type CreateRoleRepositoryInput,
  type IRoleRepository,
  type PaginatedRoles,
  type RolePaginationParams,
  type UpdateRoleRepositoryInput,
} from '../../domain/interfaces/role.repository.interface';

@Injectable()
export class DrizzleRoleRepository implements IRoleRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: DrizzleDatabase,
  ) {}

  async create(data: CreateRoleRepositoryInput): Promise<Role> {
    const [createdRole] = await this.db
      .insert(roles)
      .values({
        name: data.name,
        description: data.description ?? null,
        updatedAt: new Date(),
      })
      .returning();

    return this.toEntity(createdRole);
  }

  async update(
    id: string,
    data: UpdateRoleRepositoryInput,
  ): Promise<Role | null> {
    const updatePayload: Partial<typeof roles.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (data.name !== undefined) {
      updatePayload.name = data.name;
    }

    if (data.description !== undefined) {
      updatePayload.description = data.description;
    }

    const [updatedRole] = await this.db
      .update(roles)
      .set(updatePayload)
      .where(eq(roles.id, id))
      .returning();

    return updatedRole ? this.toEntity(updatedRole) : null;
  }

  async findById(id: string): Promise<Role | null> {
    const [role] = await this.db.select().from(roles).where(eq(roles.id, id));

    return role ? this.toEntity(role) : null;
  }

  async findByName(name: string): Promise<Role | null> {
    const [role] = await this.db.select().from(roles).where(eq(roles.name, name));

    return role ? this.toEntity(role) : null;
  }

  async list(params: RolePaginationParams): Promise<PaginatedRoles> {
    const page = Math.max(params.page, 1);
    const limit = Math.max(params.limit, 1);
    const offset = (page - 1) * limit;

    const [items, totalResult] = await Promise.all([
      this.db
        .select()
        .from(roles)
        .orderBy(desc(roles.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ count: count() }).from(roles),
    ]);

    return {
      items: items.map((item) => this.toEntity(item)),
      total: Number(totalResult[0]?.count ?? 0),
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(roles).where(eq(roles.id, id));
  }

  async assignRolesToUser(userId: string, roleIds: string[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(userRoles).where(eq(userRoles.userId, userId));

      if (roleIds.length === 0) {
        return;
      }

      await tx.insert(userRoles).values(
        roleIds.map((roleId) => ({
          userId,
          roleId,
        })),
      );
    });
  }

  async removeRolesFromUser(userId: string, roleIds: string[]): Promise<void> {
    if (roleIds.length === 0) {
      return;
    }

    await this.db
      .delete(userRoles)
      .where(and(eq(userRoles.userId, userId), inArray(userRoles.roleId, roleIds)));
  }

  async findByUserId(userId: string): Promise<Role[]> {
    const rows = await this.db
      .select({ role: roles })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));

    return rows.map(({ role }) => this.toEntity(role));
  }

  private toEntity(record: RoleRecord): Role {
    return Role.create({
      id: record.id,
      name: record.name,
      description: record.description,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
