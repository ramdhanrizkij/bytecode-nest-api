# Step 4 – Auth Module (JWT + Refresh Tokens)

1. Create `src/modules/auth` structure following Clean Architecture:
   - `domain/` (entities, interfaces, types).
   - `application/` (use-cases, dto).
   - `infrastructure/` (repositories, mail, queue if auth-related).
   - `presentation/` (controllers, guards, routes).
   - `auth.module.ts` wiring all layers.
2. Auth domain design:
   - Define auth-related types: e.g., `AuthPayload`, `JwtPayload`, `TokenPair` (access + refresh).
   - Use `User` entity from user domain; avoid duplicating user model inside auth.
   - Define `IAuthService` / domain-level interfaces for token issuing and validation if needed.
3. DTOs (application layer):
   - `LoginDto` (email, password).
   - `RegisterUserDto` (name, email, password, confirmPassword or similar).
   - `RefreshTokenDto` (refreshToken or tokenId, depending on design).
4. Use-cases (application layer):
   - `RegisterUserUseCase`: create user via `IUserRepository`, hash password, ensure unique email, and optionally return token pair.
   - `LoginUseCase`: validate email/password, throw auth errors on failure, generate token pair.
   - `RefreshTokenUseCase`: validate existing refresh token (hashed in DB), check not expired/revoked, perform token rotation (invalidate old token and create a new record), return new token pair.
   - `LogoutUseCase`: revoke current refresh token (or all tokens for the user, depending on design).
5. JWT configuration & services:
   - Use `@nestjs/jwt` with config from `jwt.config.ts` (accessSecret, refreshSecret, expiration times).
   - Implement a `JwtTokenService` (infrastructure or application-level service) to:
     - Sign access token (short-lived) and refresh token (longer-lived) with separate secrets/expirations.
     - Validate tokens and extract payload.
6. Refresh token persistence:
   - Implement `IRefreshTokenRepository` (domain) and concrete Drizzle-based repository (infrastructure) using `refresh_tokens` table:
     - Store only hashed refresh token (e.g., using bcrypt or similar), never raw token.
     - Track `userId`, `expiresAt`, `revokedAt`, optional `ip`/`userAgent`.
   - Implement token rotation: each refresh request invalidates (revokes) the previous token and creates a new one.
7. Guards & Strategies:
   - Implement `JwtAccessStrategy` using `passport-jwt` for access tokens (reading from `Authorization: Bearer` header).
   - Implement `JwtRefreshStrategy` for refresh tokens (could come from header or cookie).
   - Implement guards `JwtAuthGuard` (access token) and `JwtRefreshGuard` (refresh token) using Nest `AuthGuard`.
8. Auth controller (presentation):
   - Define routes such as:
     - `POST /auth/register` → `RegisterUserUseCase`.
     - `POST /auth/login` → `LoginUseCase`.
     - `POST /auth/refresh` → `RefreshTokenUseCase` (guarded by refresh strategy or parses token body).
     - `POST /auth/logout` → `LogoutUseCase`.
   - All responses must follow the standardized API response format.
9. Integration:
   - Ensure `AuthModule` imports `UserModule`, `DatabaseModule`, `QueueModule` (if sending auth emails), and provides exported guards/services where necessary.
