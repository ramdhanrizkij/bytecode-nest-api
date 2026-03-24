# Step 1 – Base Project & Global Setup

1. Ensure the NestJS project is initialized and dependencies installed (Nest 11, TypeScript strict, Drizzle ORM, PostgreSQL, BullMQ, ioredis, @nestjs/config, @nestjs/swagger, @nestjs/schedule, @nestjs/throttler, helmet, class-validator, class-transformer, nodemailer, @aws-sdk/client-s3).
2. Enable strict TypeScript options in tsconfig (noImplicitAny, strictNullChecks, etc.).
3. Create and/or verify global folder structure under `src/`:
   - `common/` (decorators, guards, interceptors, filters, constants, utils)
   - `config/` (app, database, redis, jwt, smtp, storage)
   - `database/` (drizzle schema and database module)
   - `queue/`, `mail/`, `storage/`, `auth/`, `rbac/`
   - `modules/` (auth, user, role, permission as Clean Architecture modules).
4. Implement configuration using `@nestjs/config`:
   - `app.config.ts` (port, environment).
   - `database.config.ts` (DATABASE_URL and related DB options).
   - `redis.config.ts` (Redis host, port, password, DB index).
   - `jwt.config.ts` (accessSecret, refreshSecret, accessExpiresIn, refreshExpiresIn).
   - `smtp.config.ts` (host, port, secure, user, password, from name/email).
   - `storage.config.ts` (driver: local | s3, base paths, S3/MinIO credentials and bucket).
   - Register all configs in `AppModule` via `ConfigModule.forRoot({ isGlobal: true, load: [...] })`.
5. Implement `main.ts` bootstrap:
   - Create Nest app from `AppModule`.
   - Enable Helmet for security headers.
   - Enable CORS with configurable origins from config.
   - Register global `ValidationPipe` with `{ whitelist: true, forbidNonWhitelisted: true, transform: true }`.
   - Configure rate limiting using `@nestjs/throttler` (e.g., global guard with sensible default limits).
   - Setup Swagger (DocumentBuilder) with app title, description, version, and `addBearerAuth()`; expose at `/docs`.
   - Start server on port from configuration (fallback 3000).
6. Implement `AppModule`:
   - Import `ConfigModule` with the configuration files above.
   - Import `DatabaseModule`, `QueueModule`, `MailModule`, `StorageModule`, `AuthModule`, `RbacModule`, `UserModule`, `RoleModule`, `PermissionModule`.
   - Provide any global services if needed (e.g., global response interceptor).
7. Create `.env.example` file (later step will fill variables) and ensure environment loading works (e.g., `dotenv` via Nest ConfigModule).
