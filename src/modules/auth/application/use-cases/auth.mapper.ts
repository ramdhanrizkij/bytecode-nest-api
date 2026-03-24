import { User } from '../../../user/domain/entities/user.entity';
import type { AuthUserProfile } from '../../domain/types/auth-result.type';

export const toAuthUserProfile = (user: User): AuthUserProfile => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
