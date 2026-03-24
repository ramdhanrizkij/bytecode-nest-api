import type { TokenPair } from './token-pair.type';

export interface AuthUserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResult {
  user: AuthUserProfile;
  tokens: TokenPair;
}
