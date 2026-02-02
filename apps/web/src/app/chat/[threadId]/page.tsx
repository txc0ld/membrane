/**
 * Thread Page
 *
 * Displays a specific thread conversation.
 */

import { ChatInterface } from '@/components/chat/chat-interface';

interface ThreadPageProps {
  readonly params: Promise<{
    threadId: string;
  }>;
}

export default async function ThreadPage({ params }: ThreadPageProps): Promise<React.ReactElement> {
  const { threadId } = await params;

  return <ChatInterface threadId={threadId} />;
}
