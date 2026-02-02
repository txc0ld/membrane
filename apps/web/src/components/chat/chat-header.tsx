/**
 * Chat Header
 *
 * Thread header with title and actions.
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { trpc } from '@/lib/trpc';

interface ChatHeaderProps {
  readonly title: string;
  readonly threadId: string;
}

export function ChatHeader({ title, threadId }: ChatHeaderProps): React.ReactElement {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);

  const utils = trpc.useUtils();

  const updateThread = trpc.threads.update.useMutation({
    onSuccess: () => {
      void utils.threads.get.invalidate({ id: threadId });
      void utils.threads.list.invalidate();
      setIsEditing(false);
    },
  });

  const deleteThread = trpc.threads.delete.useMutation({
    onSuccess: () => {
      router.push('/chat');
    },
  });

  const handleSaveTitle = (): void => {
    if (editTitle.trim() !== '' && editTitle !== title) {
      updateThread.mutate({ id: threadId, title: editTitle.trim() });
    } else {
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      setEditTitle(title);
      setIsEditing(false);
    }
  };

  return (
    <header className="h-16 px-6 flex items-center justify-between border-b border-white/10 bg-slate-900/50">
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full bg-transparent text-lg font-semibold text-white border-b border-violet-500 focus:outline-none"
          />
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="text-lg font-semibold text-white hover:text-violet-400 transition-colors truncate block"
          >
            {title}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => deleteThread.mutate({ id: threadId })}
          disabled={deleteThread.isPending}
          className="p-2 text-slate-400 hover:text-red-400 transition-colors"
          title="Delete thread"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
