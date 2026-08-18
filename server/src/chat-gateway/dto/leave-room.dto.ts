import { IsString, Matches } from 'class-validator';

export class LeaveRoomDto {
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{16,32}$/)
  roomId!: string;
}
