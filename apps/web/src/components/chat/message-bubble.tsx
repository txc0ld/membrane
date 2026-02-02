/**
 * Message Bubble
 *
 * Individual message display.
 */

interface MessageBubbleProps {
  readonly role: 'user' | 'assistant' | 'system';
  readonly content: string;
  readonly timestamp: Date;
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps): React.ReactElement {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white'
            : 'bg-slate-800/50 text-slate-100 border border-white/10'
        }`}
      >
        {role === 'assistant' && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white">AI</span>
            </div>
            <span className="text-xs text-slate-400">Assistant</span>
          </div>
        )}
        <p className="text-sm whitespace-pre-wrap break-words">{content}</p>
        <p
          className={`text-xs mt-2 ${
            isUser ? 'text-white/60' : 'text-slate-500'
          }`}
        >
          {formatTime(timestamp)}
        </p>
      </div>
    </div>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
