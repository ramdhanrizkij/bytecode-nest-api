import { HttpStatus } from '@nestjs/common';
import { DomainError } from './domain.error';

export class ForbiddenError extends DomainError {
  constructor(message = 'Forbidden', details?: unknown) {
    super(message, {
      code: 'FORBIDDEN',
      statusCode: HttpStatus.FORBIDDEN,
      details,
    });
  }
}
