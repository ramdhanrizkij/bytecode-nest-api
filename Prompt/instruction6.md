# Step 6 – Queue (BullMQ), Mail, and Scheduler

1. Queue setup (BullMQ + Redis):
   - Create `src/queue` with a `QueueModule`.
   - Configure Redis connection using `redis.config.ts` and `ioredis`.
   - Initialize BullMQ `Queue` and `Worker` for at least one queue (e.g., `email` queue).
   - Provide a generic `QueueService` or specific producers for named queues, with support for retry and backoff options.
2. Mail system (Nodemailer):
   - Create `src/mail` with a `MailModule`.
   - Implement `MailService` that uses `nodemailer` and SMTP config from `smtp.config.ts`.
   - Support sending basic HTML/text emails and being extended later for templates.
3. Async email sending with queue:
   - Integrate `MailModule` with `QueueModule`:
     - Implement a job producer (e.g., `EmailQueueProducer`) that enqueues `sendEmail` jobs with payload (to, subject, body, etc.).
     - Implement a worker/processor (e.g., `EmailQueueWorker`) that consumes jobs and calls `MailService.send(...)`.
   - Configure retries, backoff, and dead-letter behavior for email jobs.
4. Scheduler (cron jobs):
   - Enable `@nestjs/schedule` in a `SchedulerModule` or in `AppModule`.
   - Implement a scheduled job (e.g., `RefreshTokenCleanupJob`) that runs every hour to:
     - Use `IRefreshTokenRepository` to delete or mark expired refresh tokens (based on `expiresAt` < now).
     - Optionally log summary stats.
5. Integration points:
   - From auth module, optionally enqueue welcome/verification or password-reset emails via the queue.
   - Ensure modules import each other via interfaces (e.g., auth imports a mail/queue abstraction, not concrete implementations where possible).
