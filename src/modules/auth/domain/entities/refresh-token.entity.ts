export interface RefreshTokenProps {
  id: string;
  userId: string;
  hashedToken: string;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

export class RefreshToken {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly hashedToken: string,
    public readonly createdAt: Date,
    public readonly expiresAt: Date,
    public readonly revokedAt: Date | null,
  ) {}

  static create(props: RefreshTokenProps): RefreshToken {
    return new RefreshToken(
      props.id,
      props.userId,
      props.hashedToken,
      props.createdAt,
      props.expiresAt,
      props.revokedAt,
    );
  }
}
