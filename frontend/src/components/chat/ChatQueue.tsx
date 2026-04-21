import { Clock, MessageSquare } from 'lucide-react';
import { Button } from '../ui/Button';
import type { ChatSession } from '../../types';

interface ChatQueueProps {
  queue: ChatSession[];
  activeSessions: ChatSession[];
  activeSessionId: string | null;
  onAccept: (sessionId: string) => void;
  onSelect: (session: ChatSession) => void;
}

export function ChatQueue({ queue, activeSessions, activeSessionId, onAccept, onSelect }: ChatQueueProps) {
  return (
    <div className="w-72 bg-white rounded-xl border border-gray-200 flex flex-col overflow-hidden">
      {/* Queue */}
      <div className="border-b border-gray-200">
        <div className="px-4 py-3 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Clock size={16} />
            Waiting ({queue.length})
          </h3>
        </div>
        <div className="max-h-48 overflow-y-auto">
          {queue.map((session) => (
            <div key={session.id} className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{session.customer?.name || 'Customer'}</p>
                <p className="text-xs text-gray-500">
                  {new Date(session.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <Button size="sm" onClick={() => onAccept(session.id)}>Accept</Button>
            </div>
          ))}
          {queue.length === 0 && (
            <p className="px-4 py-6 text-sm text-gray-400 text-center">No chats waiting</p>
          )}
        </div>
      </div>

      {/* Active chats */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <MessageSquare size={16} />
            Active ({activeSessions.length})
          </h3>
        </div>
        {activeSessions.map((session) => (
          <button
            key={session.id}
            onClick={() => onSelect(session)}
            className={`w-full px-4 py-3 border-b border-gray-100 text-left hover:bg-gray-50 transition-colors ${
              activeSessionId === session.id ? 'bg-indigo-50 border-l-2 border-l-indigo-500' : ''
            }`}
          >
            <p className="text-sm font-medium text-gray-900">{session.customer?.name || 'Customer'}</p>
            <p className="text-xs text-gray-500">{session.customer?.email}</p>
          </button>
        ))}
        {activeSessions.length === 0 && (
          <p className="px-4 py-6 text-sm text-gray-400 text-center">No active chats</p>
        )}
      </div>
    </div>
  );
}
