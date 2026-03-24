# Step 7 – File Upload & Storage Abstraction

1. Storage configuration:
   - In `storage.config.ts`, support selecting storage driver via env (`STORAGE_DRIVER=local|s3`) and configuration:
     - Local: upload base path, public URL prefix.
     - S3/MinIO: endpoint, region, accessKeyId, secretAccessKey, bucket, forcePathStyle, base URL.
2. Define storage abstraction:
   - In `src/storage`, define `IStorageService` interface with methods like:
     - `upload(file: Buffer | Readable, options): Promise<{ url: string; key: string }>`.
     - `delete(key: string): Promise<void>`.
     - Optionally `getSignedUrl(key: string, options)`.
   - Implement `LocalStorageService` that stores files on disk using `fs` and returns accessible URLs.
   - Implement `S3StorageService` using `@aws-sdk/client-s3` that uploads to S3/MinIO and returns URLs.
3. Storage module wiring:
   - Create `StorageModule` that:
     - Uses ConfigService to decide which implementation to provide for `IStorageService` (e.g., via a token like `STORAGE_SERVICE`).
     - Exports the storage provider for use in feature modules.
4. File upload integration example:
   - In `UserModule` (or a simple demo module), create an endpoint to upload a user avatar:
     - Use `@UseInterceptors(FileInterceptor('file'))` with Multer (default Nest file upload).
     - Inject `IStorageService` and store uploaded file.
     - Persist reference (e.g., avatar URL/key) in user repository.
   - Ensure endpoint is authenticated and returns standardized API response with file metadata.
