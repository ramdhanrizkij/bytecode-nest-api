# Step 8 – Testing, .env.example, and README

1. .env.example:
   - Create `.env.example` at project root containing all required environment variables, e.g.:
     - `PORT`, `NODE_ENV`.
     - `DATABASE_URL`.
     - `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`.
     - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`.
     - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_NAME`, `SMTP_FROM_EMAIL`.
     - `STORAGE_DRIVER`, `STORAGE_LOCAL_PATH`, `STORAGE_PUBLIC_URL`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET`, `S3_FORCE_PATH_STYLE`.
   - Add comments or reasonable default example values where helpful.
2. Testing setup (Jest):
   - Ensure Jest is configured (unit + e2e) as per Nest defaults.
   - Write at least one unit test for an application use-case, e.g., `CreateUserUseCase` or `LoginUseCase`:
     - Mock repository interfaces.
     - Assert business rules (e.g., duplicate email throws error, password hashed, tokens generated, etc.).
   - Write at least one e2e test (e.g., for auth flow):
     - Bootstraps Nest app with testing module.
     - Tests `/auth/register` + `/auth/login` + a protected route using `JwtAuthGuard`.
3. Linting & formatting:
   - Ensure ESLint and Prettier run cleanly on the project (`npm run lint`, `npm run format`).
4. README.md:
   - Update README with:
     - Project overview and architecture summary (Clean Architecture + Modular Monolith).
     - Setup instructions (clone repo, install dependencies, configure `.env`, run migrations, start app).
     - How to run tests and view Swagger docs.
     - Short explanation of modules: Auth, User, Role, Permission, Queue, Mail, Storage.
5. Final verification:
   - Start the app, ensure it connects to PostgreSQL and Redis.
   - Verify basic flows: user registration, login, access protected endpoint, role/permission enforcement, email job execution, cron cleanup of refresh tokens, file upload using selected storage driver.
   - Confirm all responses follow the standardized API format and that errors are handled consistently.
