import { HttpStatus } from '@nestjs/common';
import { DomainError } from './domain.error';

export class ValidationError extends DomainError {
  constructor(message = 'Validation failed', details?: unknown) {
    super(message, {
      code: 'VALIDATION_ERROR',
      statusCode: HttpStatus.BAD_REQUEST,
      details,
    });
  }
}
