export interface RoleProps {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Role {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(props: RoleProps): Role {
    return new Role(
      props.id,
      props.name,
      props.description,
      props.createdAt,
      props.updatedAt,
    );
  }
}
