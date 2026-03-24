# Step 3 – Common Layer, Responses & Errors

1. Structure `src/common` directory:
   - `decorators/`, `guards/`, `interceptors/`, `filters/`, `constants/`, `utils/`, optionally `dto/` and `errors/`.
2. Standardize API responses:
   - Define a generic response interface, e.g.,
     - `ApiResponse<T> = { success: boolean; message: string; data?: T; meta?: Record<string, any>; }`.
   - Implement a response helper (e.g., functions `ok(message, data, meta?)`, `created(...)`, etc.) that returns this shape.
   - Option A (recommended): Implement a Nest interceptor (e.g., `ResponseTransformInterceptor`) that wraps non-error controller responses into the standardized format automatically.
3. Global error handling:
   - Create custom error classes in `common/errors` or domain (e.g., `DomainError`, `ValidationError`, `NotFoundError`, `UnauthorizedError`, `ForbiddenError`, `ConflictError`).
   - Implement a global exception filter (e.g., `AllExceptionsFilter`) that:
     - Catches both Nest HTTP exceptions and custom domain errors.
     - Maps them to a consistent error response: `{ success: false, message, data: null, meta: { code, details? } }`.
   - Register the global filter in `main.ts` or `AppModule` using `APP_FILTER` provider.
4. Validation setup:
   - Ensure `class-validator` and `class-transformer` are enabled globally via `ValidationPipe` (already configured in Step 1).
   - Use DTOs in `application/dto` for all input data.
5. Common utilities & constants:
   - Define common constants (e.g., token names, header keys, default pagination limits) in `common/constants`.
   - Implement utility helpers where needed (e.g., password hashing helpers can live in user/auth domain or a dedicated util).
6. Ensure controllers do not contain business logic:
   - Controllers must call use-case classes from the application layer and return standardized responses; all domain rules stay in use-cases and domain services.
