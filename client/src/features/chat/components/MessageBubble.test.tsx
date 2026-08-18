import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MessageBubble } from './MessageBubble';

describe('MessageBubble', () => {
  it('labels a current-session message without exposing an identifier', () => {
    render(
      <MessageBubble
        message={{
          id: 'server-message',
          roomId: 'room',
          text: '<script>alert("no")</script>',
          createdAt: '2026-07-31T08:00:00.000Z',
          clientMessageId: 'client-message',
          isCurrentSession: true,
          deliveryStatus: 'sent',
        }}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('<script>alert("no")</script>')).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
  });
});
