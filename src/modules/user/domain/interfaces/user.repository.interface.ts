import { User } from '../entities/user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserPaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedUsers {
  items: User[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateUserRepositoryInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateUserRepositoryInput {
  name?: string;
  email?: string;
  password?: string;
}

export interface IUserRepository {
  create(data: CreateUserRepositoryInput): Promise<User>;
  update(id: string, data: UpdateUserRepositoryInput): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  list(params: UserPaginationParams): Promise<PaginatedUsers>;
  delete(id: string): Promise<void>;
}
