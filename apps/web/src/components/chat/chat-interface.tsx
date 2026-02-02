/**
 * Chat Interface
 *
 * Main chat view for a specific thread.
 */

'use client';

import { useEffect, useRef } from 'react';

import { trpc } from '@/lib/trpc';

import { MessageList } from './message-list';
import { MessageInput } from './message-input';
import { ChatHeader } from './chat-header';

interface ChatInterfaceProps {
  readonly threadId: string;
}

export function ChatInterface({ threadId }: ChatInterfaceProps): React.ReactElement {
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: thread, isLoading: threadLoading } = trpc.threads.get.useQuery({
    id: threadId,
  });

  const { data: messagesData, isLoading: messagesLoading } = trpc.messages.list.useQuery({
    threadId,
    limit: 100,
  });

  const utils = trpc.useUtils();

  const sendMessage = trpc.messages.send.useMutation({
    onSuccess: () => {
      void utils.messages.list.invalidate({ threadId });
      void utils.threads.list.invalidate();
    },
  });

  const messageList = messagesData ?? [];

  useEffect(() => {
    if (scrollRef.current !== null) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messageList]);

  const handleSend = (content: string): void => {
    sendMessage.mutate({
      threadId,
      content: {
        type: 'text',
        text: content,
      },
    });
  };

  if (threadLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (thread === null || thread === undefined) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-slate-400">Thread not found</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader title={thread.title ?? 'New conversation'} threadId={threadId} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messagesLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messageList.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-500">Send a message to start the conversation</p>
          </div>
        ) : (
          <MessageList messages={messageList} />
        )}
      </div>

      <MessageInput onSend={handleSend} isLoading={sendMessage.isPending} />
    </div>
  );
}
