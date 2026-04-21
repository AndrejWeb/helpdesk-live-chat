import { useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { useAuthStore } from '../stores/authStore';
import { ChatPanel } from '../components/chat/ChatPanel';
import { ChatQueue } from '../components/chat/ChatQueue';

export default function ChatPage() {
  const { user } = useAuthStore();
  const {
    sessions, activeSession, messages, queue, isTyping,
    fetchSessions, fetchQueue, fetchMessages,
    setActiveSession, sendMessage, acceptChat, endChat, sendTyping,
  } = useChat();

  useEffect(() => {
    fetchSessions();
    fetchQueue();
  }, [fetchSessions, fetchQueue]);

  useEffect(() => {
    if (activeSession?.id) {
      fetchMessages(activeSession.id);
    }
  }, [activeSession?.id, fetchMessages]);

  const handleAccept = (sessionId: string) => {
    acceptChat(sessionId);
    fetchSessions();
    fetchQueue();
  };

  const handleEnd = () => {
    if (activeSession) {
      endChat(activeSession.id);
    }
  };

  if (!user) return null;

  const activeSessions = sessions.filter((s) => s.status === 'active');

  return (
    <div className="h-[calc(100vh-7rem)]">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Live Chat</h1>
      <div className="flex gap-4 h-[calc(100%-3rem)]">
        <ChatQueue
          queue={queue}
          activeSessions={activeSessions}
          activeSessionId={activeSession?.id || null}
          onAccept={handleAccept}
          onSelect={setActiveSession}
        />
        <ChatPanel
          session={activeSession}
          messages={messages}
          currentUser={user}
          isTyping={isTyping}
          onSend={(content) => activeSession && sendMessage(activeSession.id, content)}
          onTyping={() => activeSession && sendTyping(activeSession.id)}
          onEnd={handleEnd}
        />
      </div>
    </div>
  );
}
