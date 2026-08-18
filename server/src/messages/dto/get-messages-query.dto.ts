import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

export class GetMessagesQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1024)
  @Transform(({ value }: { value: unknown }) => (value === '' ? undefined : value))
  cursor?: string;

  @IsUUID()
  @MaxLength(64)
  sessionId!: string;
}
