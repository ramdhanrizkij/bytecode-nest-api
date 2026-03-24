import process from 'node:process';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { hashPassword } from '../common/utils/password.util';
import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
  type PermissionRecord,
  type RoleRecord,
  type UserRecord,
} from './schema';

process.loadEnvFile?.();

interface SeedPermission {
  name: string;
  description: string;
}

interface SeedRole {
  name: string;
  description: string;
}

const DEFAULT_PERMISSIONS: SeedPermission[] = [
  { name: 'role:create', description: 'Allows creating roles' },
  { name: 'role:read', description: 'Allows viewing roles' },
  { name: 'role:update', description: 'Allows updating roles' },
  { name: 'role:delete', description: 'Allows deleting roles' },
  { name: 'role:assign', description: 'Allows assigning roles to users' },
  { name: 'permission:create', description: 'Allows creating permissions' },
  { name: 'permission:read', description: 'Allows viewing permissions' },
  { name: 'permission:update', description: 'Allows updating permissions' },
  { name: 'permission:delete', description: 'Allows deleting permissions' },
  { name: 'permission:assign', description: 'Allows assigning permissions to roles' },
];

const DEFAULT_ROLES: SeedRole[] = [
  {
    name: 'admin',
    description: 'Administrator role with access to RBAC management endpoints',
  },
  {
    name: 'user',
    description: 'Default application user role',
  },
];

const isDatabaseSslEnabled = (): boolean => process.env.DATABASE_SSL === 'true';

const shouldSeedAdmin = (): boolean => process.env.SEED_ADMIN_ENABLED !== 'false';

const getAdminSeedData = () => ({
  name: process.env.SEED_ADMIN_NAME ?? 'Super Admin',
  email: process.env.SEED_ADMIN_EMAIL ?? 'admin@bytecode.id',
  password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin123!@#',
});

const ensureDatabaseUrl = (): string => {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to run the seed script');
  }

  return databaseUrl;
};

const createDatabase = () => {
  const pool = new Pool({
    connectionString: ensureDatabaseUrl(),
    ssl: isDatabaseSslEnabled() ? { rejectUnauthorized: false } : false,
  });

  return {
    pool,
    db: drizzle(pool),
  };
};

const upsertPermission = async (
  db: ReturnType<typeof createDatabase>['db'],
  seedPermission: SeedPermission,
): Promise<PermissionRecord> => {
  const [existingPermission] = await db
    .select()
    .from(permissions)
    .where(eq(permissions.name, seedPermission.name));

  if (existingPermission) {
    const [updatedPermission] = await db
      .update(permissions)
      .set({
        description: seedPermission.description,
        updatedAt: new Date(),
      })
      .where(eq(permissions.id, existingPermission.id))
      .returning();

    return updatedPermission;
  }

  const [createdPermission] = await db
    .insert(permissions)
    .values({
      name: seedPermission.name,
      description: seedPermission.description,
      updatedAt: new Date(),
    })
    .returning();

  return createdPermission;
};

const upsertRole = async (
  db: ReturnType<typeof createDatabase>['db'],
  seedRole: SeedRole,
): Promise<RoleRecord> => {
  const [existingRole] = await db
    .select()
    .from(roles)
    .where(eq(roles.name, seedRole.name));

  if (existingRole) {
    const [updatedRole] = await db
      .update(roles)
      .set({
        description: seedRole.description,
        updatedAt: new Date(),
      })
      .where(eq(roles.id, existingRole.id))
      .returning();

    return updatedRole;
  }

  const [createdRole] = await db
    .insert(roles)
    .values({
      name: seedRole.name,
      description: seedRole.description,
      updatedAt: new Date(),
    })
    .returning();

  return createdRole;
};

const ensureRolePermission = async (
  db: ReturnType<typeof createDatabase>['db'],
  roleId: string,
  permissionId: string,
): Promise<void> => {
  const [existingMapping] = await db
    .select()
    .from(rolePermissions)
    .where(
      and(
        eq(rolePermissions.roleId, roleId),
        eq(rolePermissions.permissionId, permissionId),
      ),
    );

  if (!existingMapping) {
    await db.insert(rolePermissions).values({
      roleId,
      permissionId,
    });
  }
};

const upsertAdminUser = async (
  db: ReturnType<typeof createDatabase>['db'],
): Promise<UserRecord> => {
  const adminSeedData = getAdminSeedData();
  const hashedPassword = await hashPassword(adminSeedData.password);
  const [existingAdmin] = await db
    .select()
    .from(users)
    .where(eq(users.email, adminSeedData.email));

  if (existingAdmin) {
    const [updatedAdmin] = await db
      .update(users)
      .set({
        name: adminSeedData.name,
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingAdmin.id))
      .returning();

    return updatedAdmin;
  }

  const [createdAdmin] = await db
    .insert(users)
    .values({
      name: adminSeedData.name,
      email: adminSeedData.email,
      password: hashedPassword,
      updatedAt: new Date(),
    })
    .returning();

  return createdAdmin;
};

const ensureUserRole = async (
  db: ReturnType<typeof createDatabase>['db'],
  userId: string,
  roleId: string,
): Promise<void> => {
  const [existingMapping] = await db
    .select()
    .from(userRoles)
    .where(and(eq(userRoles.userId, userId), eq(userRoles.roleId, roleId)));

  if (!existingMapping) {
    await db.insert(userRoles).values({
      userId,
      roleId,
    });
  }
};

const seed = async (): Promise<void> => {
  const { db, pool } = createDatabase();

  try {
    console.info('Seeding permissions...');
    const seededPermissions = await Promise.all(
      DEFAULT_PERMISSIONS.map((permission) => upsertPermission(db, permission)),
    );

    console.info('Seeding roles...');
    const seededRoles = await Promise.all(
      DEFAULT_ROLES.map((role) => upsertRole(db, role)),
    );

    const adminRole = seededRoles.find((role) => role.name === 'admin');

    if (!adminRole) {
      throw new Error('Admin role could not be created during seeding');
    }

    console.info('Linking admin role permissions...');
    for (const permission of seededPermissions) {
      await ensureRolePermission(db, adminRole.id, permission.id);
    }

    if (shouldSeedAdmin()) {
      console.info('Seeding admin user...');
      const adminUser = await upsertAdminUser(db);
      await ensureUserRole(db, adminUser.id, adminRole.id);
    } else {
      console.info('Skipping admin user seed because SEED_ADMIN_ENABLED=false');
    }

    console.info('Seed completed successfully.');
  } finally {
    await pool.end();
  }
};

seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
