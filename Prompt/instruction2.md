# Step 2 – Database & Drizzle ORM

1. Configure PostgreSQL + Drizzle:
   - Implement `DatabaseModule` that creates a `pg.Pool` using `database.config.ts` and wraps it with `drizzle` from `drizzle-orm/node-postgres`.
   - Export a typed database provider token (e.g., `DRIZZLE_DB` or `'DB'`) for injection into repositories.
   - Ensure `drizzle.config.ts` points to `src/database/schema.ts` and `DATABASE_URL`.
2. Define database schema with Drizzle (schema-first):
   - In `src/database/schema.ts`, create tables:
     - `users`: id (uuid, PK), name, email (unique), password, createdAt, updatedAt.
     - `roles`: id (uuid, PK), name (unique), description, createdAt, updatedAt.
     - `permissions`: id (uuid, PK), name (unique), description, createdAt, updatedAt.
     - `user_roles`: userId (FK users.id), roleId (FK roles.id), composite PK.
     - `role_permissions`: roleId (FK roles.id), permissionId (FK permissions.id), composite PK.
     - `refresh_tokens`: id (uuid), userId (FK users.id), hashedToken, createdAt, expiresAt, revokedAt (nullable).
   - Define relations where helpful for queries.
3. Configure Drizzle migrations:
   - Add NPM scripts to generate and run migrations (e.g., `drizzle-kit generate`, `drizzle-kit migrate`).
   - Generate initial migration from schema and ensure it applies cleanly against PostgreSQL.
4. Define domain entities for core models:
   - In each module domain (user, role, permission, auth): create entity classes/value objects representing `User`, `Role`, `Permission`, `RefreshToken` with strong typing, but independent of Drizzle types.
5. Define repository interfaces (domain layer):
   - In `src/modules/user/domain/interfaces`, define interfaces such as `IUserRepository` (CRUD, find by email/id, list with pagination, etc.).
   - In `src/modules/role/domain/interfaces`, define `IRoleRepository` (CRUD, assign roles to user).
   - In `src/modules/permission/domain/interfaces`, define `IPermissionRepository` (CRUD, assign permissions to roles).
   - In `src/modules/auth/domain/interfaces`, define `IRefreshTokenRepository` (create, find valid by user/token id, revoke, delete expired).
6. Implement repository implementations (infrastructure layer):
   - In each module’s `infrastructure/repositories`, implement classes that use Drizzle to satisfy the domain interfaces.
   - Inject Drizzle DB provider from `DatabaseModule` via constructor.
   - Do not expose Drizzle types to domain or application layers.
7. Wire repositories into Nest modules:
   - In each `<module>.module.ts`, bind interfaces to concrete implementations using `provide/useClass` and export them where needed by other modules.
