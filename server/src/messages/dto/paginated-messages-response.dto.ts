import { MessageResponseDto } from './message-response.dto';

export class PaginatedMessagesResponseDto {
  items!: MessageResponseDto[];

  nextCursor!: string | null;

  hasMore!: boolean;
}
