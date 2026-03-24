# Step 5 – RBAC (Roles, Permissions, Guards)

1. Create `src/rbac` and/or dedicated `RBAC` support in `modules/role` and `modules/permission` following Clean Architecture.
2. Domain layer:
   - Define `Role` and `Permission` entities in their respective modules (`domain/entities`).
   - Define interfaces:
     - `IRoleRepository` (create, update, delete, find, list, assign roles to user, remove roles from user).
     - `IPermissionRepository` (create, update, delete, find, list, assign permissions to role, remove).
   - Optionally define a domain service to compute effective permissions for a user.
3. Application layer use-cases:
   - For roles:
     - `CreateRoleUseCase`, `UpdateRoleUseCase`, `DeleteRoleUseCase`, `ListRolesUseCase`.
     - `AssignRolesToUserUseCase`, `RemoveRoleFromUserUseCase`.
   - For permissions:
     - `CreatePermissionUseCase`, `UpdatePermissionUseCase`, `DeletePermissionUseCase`, `ListPermissionsUseCase`.
     - `AssignPermissionToRoleUseCase`, `RemovePermissionFromRoleUseCase`.
4. Infrastructure layer:
   - Implement Drizzle-based repositories for roles, permissions, user_roles, and role_permissions tables.
   - Ensure queries are efficient (e.g., joining as needed to fetch user with roles and permissions).
5. Presentation layer:
   - Implement `RoleController` and `PermissionController` for admin-level management (CRUD + assignment endpoints).
   - Protect these endpoints with appropriate guards (e.g., require specific admin role/permission).
6. RBAC decorators & guards:
   - In `src/rbac` or `common/decorators`, create:
     - `@Roles(...roles: string[])` decorator to attach required roles to route metadata.
     - `@Permissions(...permissions: string[])` decorator to attach required permissions.
   - Implement an `RbacGuard` that:
     - Reads metadata from handlers/classes.
     - Uses the authenticated user (from `request.user`) to determine if they have all required roles/permissions.
     - Queries `IRoleRepository`/`IPermissionRepository` or uses pre-loaded user roles/permissions.
   - Compose `RbacGuard` with `JwtAuthGuard` (e.g., using `UseGuards(JwtAuthGuard, RbacGuard)`).
7. Integration with Auth:
   - Ensure user payload in access token contains minimal identifiers (e.g., userId) and not full roles/permissions logic.
   - Rbac guard should rely on database/repositories, not on untrusted token claims for permissions.
