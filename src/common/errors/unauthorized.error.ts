import { HttpStatus } from '@nestjs/common';
import { DomainError } from './domain.error';

export class UnauthorizedError extends DomainError {
  constructor(message = 'Unauthorized', details?: unknown) {
    super(message, {
      code: 'UNAUTHORIZED',
      statusCode: HttpStatus.UNAUTHORIZED,
      details,
    });
  }
}
