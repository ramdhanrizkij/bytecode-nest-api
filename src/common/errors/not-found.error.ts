import { HttpStatus } from '@nestjs/common';
import { DomainError } from './domain.error';

export class NotFoundError extends DomainError {
  constructor(message = 'Resource not found', details?: unknown) {
    super(message, {
      code: 'NOT_FOUND',
      statusCode: HttpStatus.NOT_FOUND,
      details,
    });
  }
}
