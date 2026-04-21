import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Star } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useAuthStore } from '../../stores/authStore';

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
    return String(entity.email ?? '').trim().toLowerCase();
  }
  return '';
}

export function CustomerChatWidget() {
  const { user } = useAuthStore();
  const {
    activeSession, messages, isTyping,
    startChat, sendMessage, sendTyping, fetchMessages,
  } = useChat();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [rating, setRating] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = entityId(user);
  const currentUserEmail = entityEmail(user);

  const isOwnMessage = (msg: { sender?: unknown }): boolean => {
    const senderId = entityId(msg.sender);
    if (senderId && currentUserId) {
      return senderId === currentUserId;
    }
    const senderEmail = entityEmail(msg.sender);
    return Boolean(senderEmail) && Boolean(currentUserEmail) && senderEmail === currentUserEmail;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (activeSession) {
      fetchMessages(activeSession.id);
    }
  }, [activeSession?.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeSession) return;
    sendMessage(activeSession.id, input.trim());
    setInput('');
  };

  if (user?.role !== 'customer') return null;

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-all hover:scale-105"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-80 h-[28rem] bg-white rounded-2xl shadow-2xl border flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-indigo-600 text-white px-4 py-3 flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm">Live Chat</h4>
              <p className="text-xs text-indigo-200">
                {activeSession?.status === 'active' ? 'Connected to agent' : 'Start a conversation'}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="hover:bg-indigo-700 p-1 rounded">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50">
            {!activeSession && (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <MessageCircle size={40} className="text-indigo-300" />
                <p className="text-sm text-gray-500 text-center">Need help? Start a chat with our support team.</p>
                <button
                  onClick={startChat}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
                >
                  Start Chat
                </button>
              </div>
            )}

            {activeSession?.status === 'waiting' && (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <div className="animate-pulse text-indigo-500">
                  <MessageCircle size={32} />
                </div>
                <p className="text-sm text-gray-500">Waiting for an agent...</p>
              </div>
            )}

            {activeSession?.status === 'ended' && (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <p className="text-sm text-gray-500">Chat ended. Thank you!</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} onClick={() => setRating(s)}>
                      <Star size={24} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                    </button>
                  ))}
                </div>
                <button
                  onClick={startChat}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Start new chat
                </button>
              </div>
            )}

            {activeSession?.status === 'active' && messages.map((msg) => {
              const own = isOwnMessage(msg);
              return (
                <div key={msg.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                      own
                        ? 'bg-indigo-600 text-white rounded-br-md'
                        : 'bg-white text-gray-900 border border-gray-200 rounded-bl-md'
                    }`}
                  >
                    {!own && (
                      <p className="text-[11px] font-medium text-gray-500 mb-0.5">
                        {(msg.sender as { name?: string } | undefined)?.name || 'Support'}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className={`text-[10px] mt-1 ${own ? 'text-indigo-200' : 'text-gray-400'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}

            {isTyping && activeSession?.status === 'active' && (
              <div className="text-xs text-gray-400 flex items-center gap-1">
                <span className="animate-bounce">·</span>
                <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>·</span>
                <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>·</span>
                <span>Agent is typing</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          {activeSession?.status === 'active' && (
            <form onSubmit={handleSend} className="p-3 border-t bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => { setInput(e.target.value); if (activeSession) sendTyping(activeSession.id); }}
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none"
                />
                <button type="submit" className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700">
                  <Send size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </>
  );
}
