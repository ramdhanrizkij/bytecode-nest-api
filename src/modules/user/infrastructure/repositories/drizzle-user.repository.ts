import { Inject, Injectable } from '@nestjs/common';
import { count, desc, eq } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type DrizzleDatabase,
} from '../../../../database/database.module';
import { type UserRecord, users } from '../../../../database/schema';
import { User } from '../../domain/entities/user.entity';
import {
  type CreateUserRepositoryInput,
  type IUserRepository,
  type PaginatedUsers,
  type UpdateUserRepositoryInput,
  type UserPaginationParams,
} from '../../domain/interfaces/user.repository.interface';

@Injectable()
export class DrizzleUserRepository implements IUserRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: DrizzleDatabase,
  ) {}

  async create(data: CreateUserRepositoryInput): Promise<User> {
    const [createdUser] = await this.db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        password: data.password,
        updatedAt: new Date(),
      })
      .returning();

    return this.toEntity(createdUser);
  }

  async update(
    id: string,
    data: UpdateUserRepositoryInput,
  ): Promise<User | null> {
    const updatePayload: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (data.name !== undefined) {
      updatePayload.name = data.name;
    }

    if (data.email !== undefined) {
      updatePayload.email = data.email;
    }

    if (data.password !== undefined) {
      updatePayload.password = data.password;
    }

    const [updatedUser] = await this.db
      .update(users)
      .set(updatePayload)
      .where(eq(users.id, id))
      .returning();

    return updatedUser ? this.toEntity(updatedUser) : null;
  }

  async findById(id: string): Promise<User | null> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));

    return user ? this.toEntity(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));

    return user ? this.toEntity(user) : null;
  }

  async list(params: UserPaginationParams): Promise<PaginatedUsers> {
    const page = Math.max(params.page, 1);
    const limit = Math.max(params.limit, 1);
    const offset = (page - 1) * limit;

    const [items, totalResult] = await Promise.all([
      this.db
        .select()
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ count: count() }).from(users),
    ]);

    return {
      items: items.map((item) => this.toEntity(item)),
      total: Number(totalResult[0]?.count ?? 0),
      page,
      limit,
    };
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }

  private toEntity(record: UserRecord): User {
    return User.create({
      id: record.id,
      name: record.name,
      email: record.email,
      password: record.password,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
