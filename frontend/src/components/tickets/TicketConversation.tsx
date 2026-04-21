import { useAuthStore } from '../../stores/authStore';
import type { TicketMessage } from '../../types';

interface TicketConversationProps {
  messages: TicketMessage[];
}

export function TicketConversation({ messages }: TicketConversationProps) {
  const role = useAuthStore((s) => s.user?.role);
  const isCustomer = role === 'customer';
  const visibleMessages = isCustomer
    ? messages.filter((m) => !m.isInternal)
    : messages;

  return (
    <div className="space-y-4">
      {visibleMessages.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-lg p-4 ${
            msg.isInternal
              ? 'bg-amber-50 border-l-4 border-amber-400 border border-amber-200'
              : 'bg-white border border-gray-200'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-medium ${msg.isInternal ? 'bg-amber-500' : 'bg-indigo-500'}`}>
              {msg.sender?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <span className="text-sm font-medium text-gray-900">{msg.sender?.name || 'Unknown'}</span>
            {msg.isInternal && (
              <span className="inline-flex items-center gap-1 text-xs bg-amber-200 text-amber-900 rounded-full px-2 py-0.5 font-semibold border border-amber-300">
                🔒 Internal Note
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">
              {new Date(msg.createdAt).toLocaleString()}
            </span>
          </div>
          <div className={`text-sm whitespace-pre-wrap pl-9 ${msg.isInternal ? 'text-amber-900' : 'text-gray-700'}`}>
            {msg.content}
          </div>
        </div>
      ))}
      {visibleMessages.length === 0 && (
        <p className="text-center text-gray-400 py-8">No messages yet</p>
      )}
    </div>
  );
}
