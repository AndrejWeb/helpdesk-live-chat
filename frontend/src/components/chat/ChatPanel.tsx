import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { ChatMessage as ChatMsg } from './ChatMessage';
import type { ChatSession, ChatMessage, User } from '../../types';

interface ChatPanelProps {
  session: ChatSession | null;
  messages: ChatMessage[];
  currentUser: User;
  isTyping: boolean;
  onSend: (content: string) => void;
  onTyping: () => void;
  onEnd: () => void;
}

function entityId(value: unknown): string {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  if (value && typeof value === 'object') {
    const entity = value as { id?: unknown; _id?: unknown };
    const normalized = String(entity.id ?? entity._id ?? '').trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  return '';
}

function entityEmail(value: unknown): string {
  if (value && typeof value === 'object') {
    const entity = value as { email?: unknown };
    const email = String(entity.email ?? '').trim().toLowerCase();
    return email;
  }
  return '';
}

export function ChatPanel({ session, messages, currentUser, isTyping, onSend, onTyping, onEnd }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = entityId(currentUser);
  const currentUserEmail = entityEmail(currentUser);

  const isOwnMessage = (message: ChatMessage): boolean => {
    const senderId = entityId(message.sender);
    if (senderId && currentUserId) {
      return senderId === currentUserId;
    }
    const senderEmail = entityEmail(message.sender);
    return Boolean(senderEmail) && Boolean(currentUserEmail) && senderEmail === currentUserEmail;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !session) return;
    onSend(input.trim());
    setInput('');
  };

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-xl">
        <div className="text-center text-gray-400">
          <p className="text-lg font-medium">Select a chat</p>
          <p className="text-sm mt-1">Choose a conversation from the sidebar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200">
      {/* Chat header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-medium">
            {session.customer?.name?.charAt(0)?.toUpperCase() || 'C'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{session.customer?.name || 'Customer'}</p>
            <p className="text-xs text-gray-500">{session.customer?.email}</p>
          </div>
        </div>
        {session.status === 'active' && (
          <button
            onClick={onEnd}
            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium"
          >
            End Chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <ChatMsg key={msg.id} message={msg} isOwn={isOwnMessage(msg)} />
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="flex gap-1">
              <span className="animate-bounce">·</span>
              <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>·</span>
              <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>·</span>
            </div>
            <span>typing</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {session.status === 'active' && (
        <form onSubmit={handleSend} className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => { setInput(e.target.value); onTyping(); }}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
