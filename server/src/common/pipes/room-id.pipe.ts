import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{16,32}$/;

@Injectable()
export class RoomIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!ROOM_ID_PATTERN.test(value)) {
      throw new BadRequestException('Invalid chat room identifier.');
    }
    return value;
  }
}
