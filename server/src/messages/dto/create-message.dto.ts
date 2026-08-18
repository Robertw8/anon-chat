import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text!: string;

  @IsUUID()
  @MaxLength(64)
  sessionId!: string;

  @IsUUID()
  @MaxLength(64)
  clientMessageId!: string;
}
