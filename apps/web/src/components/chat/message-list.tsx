/**
 * Message List
 *
 * Displays list of messages in a thread.
 */

import { MessageBubble } from './message-bubble';

interface MessageContent {
  type: string;
  text?: string;
  imageUrl?: string;
  fileUrl?: string;
  data?: Record<string, unknown>;
}

interface Message {
  id: string;
  role: string;
  content: MessageContent | unknown;
  createdAt: string | Date;
}

interface MessageListProps {
  readonly messages: Message[];
}

export function MessageList({ messages }: MessageListProps): React.ReactElement {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          role={message.role as 'user' | 'assistant' | 'system'}
          content={extractTextContent(message.content)}
          timestamp={new Date(message.createdAt)}
        />
      ))}
    </div>
  );
}

function extractTextContent(content: unknown): string {
  if (typeof content === 'string') {
    return content;
  }
  if (content !== null && typeof content === 'object') {
    const obj = content as Record<string, unknown>;
    if (typeof obj.text === 'string') {
      return obj.text;
    }
  }
  return '[Unsupported content]';
}
