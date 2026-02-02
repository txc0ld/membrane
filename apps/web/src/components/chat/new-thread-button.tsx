/**
 * New Thread Button
 *
 * Creates a new conversation thread.
 */

'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { trpc } from '@/lib/trpc';

export function NewThreadButton(): React.ReactElement {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);

  const createThread = trpc.threads.create.useMutation({
    onSuccess: (thread) => {
      if (thread !== undefined) {
        router.push(`/chat/${thread.id}`);
      }
    },
    onSettled: () => {
      setIsCreating(false);
    },
  });

  const handleClick = (): void => {
    if (isCreating) return;
    setIsCreating(true);
    createThread.mutate({});
  };

  return (
    <button
      onClick={handleClick}
      disabled={isCreating}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isCreating ? (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      )}
      New Conversation
    </button>
  );
}
