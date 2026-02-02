/**
 * Chat Layout
 *
 * Layout for authenticated chat routes with sidebar.
 */

import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

import { ChatSidebar } from '@/components/chat/chat-sidebar';

interface ChatLayoutProps {
  readonly children: React.ReactNode;
}

export default async function ChatLayout({ children }: ChatLayoutProps): Promise<React.ReactElement> {
  const { userId } = await auth();

  if (userId === null) {
    redirect('/sign-in');
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <ChatSidebar />
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
