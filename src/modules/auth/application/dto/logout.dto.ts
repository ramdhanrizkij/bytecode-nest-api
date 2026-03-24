import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class LogoutDto {
  @ApiPropertyOptional({
    example: false,
    description: 'Revoke all active refresh tokens for the current user.',
  })
  @IsOptional()
  @IsBoolean()
  revokeAll?: boolean;
}
