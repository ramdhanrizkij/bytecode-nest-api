You are a senior backend engineer specializing in NestJS, Clean Architecture, and scalable system design.

Your task is to generate a **production-ready NestJS API starter project** with the following strict requirements and architecture.

---

# 🧱 CORE STACK

* Framework: NestJS (latest stable)
* Language: TypeScript (strict mode enabled)
* Database: PostgreSQL
* ORM: Drizzle ORM
* Queue: BullMQ with Redis
* Authentication: JWT (access token + refresh token)
* Documentation: Swagger (OpenAPI)
* Email: SMTP (nodemailer)
* File Upload: Local + S3/MinIO (configurable)
* Scheduler: @nestjs/schedule (cron jobs)

---

# 🧠 ARCHITECTURE (MANDATORY)

Follow **Clean Architecture + Modular Monolith**

Each module MUST follow this structure:

src/modules/<module-name>/
├── domain/
│   ├── entities/
│   ├── interfaces/
│   └── types/
│
├── application/
│   ├── use-cases/
│   └── dto/
│
├── infrastructure/
│   ├── repositories/
│   ├── database/
│   ├── queue/
│   ├── mail/
│   └── storage/
│
├── presentation/
│   ├── controllers/
│   ├── guards/
│   └── routes/
│
└── <module-name>.module.ts

---

# ⚙️ GLOBAL STRUCTURE

src/
├── common/
│   ├── decorators/
│   ├── guards/
│   ├── interceptors/
│   ├── filters/
│   ├── constants/
│   └── utils/
│
├── config/
├── database/
├── queue/
├── mail/
├── storage/
├── auth/
├── rbac/
└── main.ts

---

# 🔐 AUTHENTICATION SYSTEM

Implement:

* JWT Access Token (short-lived)
* JWT Refresh Token (stored securely, hashed in DB)
* Token rotation
* Logout (invalidate refresh token)
* Guard-based authentication

---

# 🛡️ AUTHORIZATION (RBAC)

* Role entity
* Permission entity
* Many-to-many:

  * User ↔ Roles
  * Role ↔ Permissions
* One user can have multiple roles
* Middleware/Guard:

  * `@Roles()`
  * `@Permissions()`

---

# 🗄️ DATABASE (DRIZZLE)

* Setup PostgreSQL connection

* Use schema-first approach

* Create tables:

  * users
  * roles
  * permissions
  * user_roles
  * role_permissions
  * refresh_tokens

* Implement repository pattern:

  * Interface in domain
  * Implementation in infrastructure

---

# 📦 QUEUE SYSTEM (BULLMQ)

* Setup Redis connection
* Create queue module
* Example use case:

  * Send email asynchronously
* Implement:

  * Producer
  * Worker
  * Job retry & backoff

---

# ⏰ CRON JOB

* Setup scheduler
* Example:

  * Clean expired refresh tokens every hour

---

# 📧 EMAIL SYSTEM

* Use nodemailer
* SMTP configurable via env
* Create mail service
* Integrate with queue (async email sending)

---

# 📁 FILE UPLOAD SYSTEM

Support:

1. Local storage (disk)
2. S3 / MinIO (configurable via env)

Implement abstraction:

* IStorageService interface
* LocalStorageService
* S3StorageService

---

# 📊 API RESPONSE STANDARDIZATION

All responses must follow:

{
"success": true,
"message": "string",
"data": {},
"meta": {}
}

---

# ❌ ERROR HANDLING

* Global exception filter
* Custom error classes
* Consistent error format

---

# 🧪 VALIDATION

* class-validator
* Global ValidationPipe:

  * whitelist: true
  * forbidNonWhitelisted: true

---

# 📘 SWAGGER

* Setup Swagger
* Group endpoints by module
* Add auth support (Bearer)

---

# 🔐 SECURITY

* Helmet
* Rate limiting
* CORS config

---

# ⚙️ CONFIGURATION

* Use @nestjs/config
* Support:

  * app
  * database
  * redis
  * jwt
  * smtp
  * storage

---

# 🧪 TESTING (BASIC SETUP)

* Jest
* Example unit test for use-case
* Example e2e test

---

# 📦 INITIAL MODULES TO IMPLEMENT

1. Auth Module
2. User Module
3. Role Module
4. Permission Module

---

# 📌 CODING RULES

* DO NOT put business logic in controllers
* DO NOT directly access DB in use-case
* ALWAYS use dependency injection
* ALWAYS define interfaces in domain layer
* Use async/await consistently
* Use proper typing (no `any`)

---

# 📁 OUTPUT REQUIREMENTS

Generate:

1. Folder structure (tree view)
2. Key files implementation:

   * main.ts
   * app.module.ts
   * database config
   * drizzle setup
   * auth flow
   * RBAC guards
   * queue setup
3. Example:

   * Create User use-case
   * Login flow
4. .env.example
5. README.md (how to run)

---

# 🎯 GOAL

The result must be:

* Production-ready
* Clean and maintainable
* Easily extensible
* Following best practices strictly

---

Start generating the project step by step with explanation where necessary.
