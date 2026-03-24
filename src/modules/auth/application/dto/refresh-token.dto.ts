import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiPropertyOptional({
    example: 'refresh-token-jwt',
    description: 'Optional when refresh token is sent via Authorization Bearer header.',
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  refreshToken?: string;
}
