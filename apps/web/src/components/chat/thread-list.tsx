/**
 * Thread List
 *
 * Displays list of threads in sidebar.
 */

'use client';

import Link from 'next/link';

import { trpc } from '@/lib/trpc';

interface ThreadListProps {
  readonly currentPath: string;
}

interface Thread {
  id: string;
  title: string | null;
  updatedAt: Date | string;
}

export function ThreadList({ currentPath }: ThreadListProps): React.ReactElement {
  const { data: threads, isLoading, error } = trpc.threads.list.useQuery({
    limit: 50,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={`skeleton-${i}`}
            className="h-12 rounded-lg bg-white/5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error !== null) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-400 text-sm">Failed to load threads</p>
      </div>
    );
  }

  if (threads === undefined || threads.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-slate-500 text-sm">No conversations yet</p>
      </div>
    );
  }

  return (
    <nav className="p-2 space-y-1">
      {threads.map((thread: Thread) => {
        const isActive = currentPath === `/chat/${thread.id}`;
        return (
          <Link
            key={thread.id}
            href={`/chat/${thread.id}`}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              isActive
                ? 'bg-violet-500/20 text-white'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <p className="font-medium text-sm truncate">
              {thread.title ?? 'New conversation'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {formatRelativeTime(new Date(thread.updatedAt))}
            </p>
          </Link>
        );
      })}
    </nav>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 7) {
    return date.toLocaleDateString();
  }
  if (diffDays > 0) {
    return `${diffDays}d ago`;
  }
  if (diffHours > 0) {
    return `${diffHours}h ago`;
  }
  if (diffMins > 0) {
    return `${diffMins}m ago`;
  }
  return 'Just now';
}
