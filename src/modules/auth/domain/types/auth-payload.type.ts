export interface AuthPayload {
  userId: string;
  email: string;
}

export interface JwtAccessPayload extends AuthPayload {
  type: 'access';
}

export interface JwtRefreshPayload extends AuthPayload {
  tokenId: string;
  type: 'refresh';
}

export interface RefreshRequestUser extends JwtRefreshPayload {
  refreshToken: string;
}
