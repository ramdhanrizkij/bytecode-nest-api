import { HttpStatus } from '@nestjs/common';
import { DomainError } from './domain.error';

export class ConflictError extends DomainError {
  constructor(message = 'Conflict', details?: unknown) {
    super(message, {
      code: 'CONFLICT',
      statusCode: HttpStatus.CONFLICT,
      details,
    });
  }
}
