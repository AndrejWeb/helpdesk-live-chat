import { useEffect, useCallback } from 'react';
import { useChatStore } from '../stores/chatStore';
import { connectSocket, getSocket } from '../api/socket';
import apiClient from '../api/client';
import type { ChatSession, ChatMessage } from '../types';

type ChatSessionApi = Omit<ChatSession, 'id' | 'status'> & {
  id?: string;
  _id?: string;
  status?: string;
  messages?: ChatMessage[];
};

type ChatMessageApi = Omit<ChatMessage, 'id'> & {
  id?: string;
  _id?: string;
};

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function objectId(value: unknown): string {
  if (typeof value === 'string') {
    const normalized = value.trim();
    if (!normalized || normalized === 'undefined' || normalized === 'null') return '';
    return normalized;
  }
  if (value && typeof value === 'object' && '_id' in (value as Record<string, unknown>)) {
    const nested = String((value as { _id: unknown })._id ?? '').trim();
    if (!nested || nested === 'undefined' || nested === 'null') return '';
    return nested;
  }
  return '';
}

function normalizeChatStatus(status: string | undefined): ChatSession['status'] {
  if (status === 'active') return 'active';
  if (status === 'closed' || status === 'ended') return 'ended';
  return 'waiting';
}

function normalizeSession(session: ChatSessionApi): ChatSession {
  return {
    ...session,
    id: session.id ?? session._id ?? '',
    status: normalizeChatStatus(session.status),
  };
}

function normalizeMessage(message: ChatMessageApi): ChatMessage {
  const senderRaw = message.sender as unknown;
  const sender = asObject(senderRaw);
  const senderId = objectId(
    typeof senderRaw === 'string' ? senderRaw : (sender.id ?? sender._id)
  );

  const normalizedSender =
    typeof senderRaw === 'string'
      ? ({
          id: senderId,
          name: '',
          email: '',
          role: 'customer',
          createdAt: '',
        } as ChatMessage['sender'])
      : ({
          ...(senderRaw as unknown as Record<string, unknown>),
          id: senderId,
        } as ChatMessage['sender']);

  return {
    ...message,
    id: objectId(message.id ?? message._id),
    sessionId: objectId((message as unknown as Record<string, unknown>).sessionId),
    sender: normalizedSender,
  };
}

function normalizeSessions(data: unknown): ChatSession[] {
  if (!Array.isArray(data)) return [];
  return data.map((session) => normalizeSession(session as ChatSessionApi));
}

function normalizeEventSession(payload: unknown): ChatSession | null {
  const data = asObject(payload).data ?? payload;
  if (!data || typeof data !== 'object') return null;
  return normalizeSession(data as ChatSessionApi);
}

function normalizeEventMessage(payload: unknown): ChatMessage | null {
  const root = asObject(payload);
  const data = asObject(root.data);
  const raw = (data.message as unknown) ?? root.message ?? root.data ?? payload;
  if (!raw || typeof raw !== 'object') return null;
  const message = normalizeMessage(raw as ChatMessageApi);
  return {
    ...message,
    sessionId: objectId(message.sessionId || data.sessionId || root.sessionId),
  };
}

function upsertSession(existing: ChatSession[], session: ChatSession): ChatSession[] {
  const idx = existing.findIndex((s) => s.id === session.id);
  if (idx === -1) return [session, ...existing];
  return existing.map((s) => (s.id === session.id ? session : s));
}

export function useChat() {
  const store = useChatStore();

  const subscribeToSession = useCallback((sessionId: string) => {
    if (!sessionId) return;
    const socket = getSocket() ?? connectSocket();
    socket?.emit('chat:subscribe', { sessionId });
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await apiClient.get<ChatSessionApi[]>('/chat/sessions');
      store.setSessions(normalizeSessions(res.data));
    } catch {
      // ignore
    }
  }, []);

  const fetchQueue = useCallback(async () => {
    try {
      const res = await apiClient.get<ChatSessionApi[]>('/chat/sessions?status=waiting');
      store.setQueue(normalizeSessions(res.data));
    } catch {
      // ignore
    }
  }, []);

  const fetchMessages = useCallback(async (sessionId: string) => {
    if (!sessionId) {
      store.setMessages([]);
      return;
    }

    subscribeToSession(sessionId);

    try {
      const res = await apiClient.get<ChatSessionApi>(`/chat/sessions/${sessionId}`);
      const messages = Array.isArray(res.data?.messages)
        ? res.data.messages.map((m) => ({
            ...normalizeMessage(m as ChatMessageApi),
            sessionId,
          }))
        : [];
      store.setMessages(messages);
    } catch {
      // ignore
    }
  }, [store, subscribeToSession]);

  const sendMessage = useCallback((sessionId: string, content: string) => {
    const socket = getSocket() ?? connectSocket();
    if (socket) {
      socket.emit(
        'chat:message',
        { sessionId, content },
        (response: { data?: unknown; error?: string }) => {
          if (response?.error || !response?.data) return;
          const message = normalizeEventMessage(response);
          if (message) {
            store.addMessage({
              ...message,
              sessionId: message.sessionId || sessionId,
            });
          }
        }
      );
    }
  }, [store]);

  const acceptChat = useCallback((sessionId: string) => {
    const socket = getSocket() ?? connectSocket();
    if (socket) {
      socket.emit('chat:join', { sessionId }, (response: { data?: unknown; error?: string }) => {
        if (response?.data) {
          const session = normalizeEventSession(response);
          if (session) {
            store.setSessions(upsertSession(useChatStore.getState().sessions, session));
            store.setActiveSession(session);
            subscribeToSession(session.id);
          }
          void fetchSessions();
          void fetchQueue();
        }
      });
    }
  }, [fetchQueue, fetchSessions, store, subscribeToSession]);

  const endChat = useCallback((sessionId: string) => {
    const socket = getSocket() ?? connectSocket();
    if (socket) {
      socket.emit('chat:end', { sessionId }, (response: { data?: unknown }) => {
        const session = normalizeEventSession(response);
        if (session) {
          store.updateSession(session);
          store.setActiveSession(session);
        }
      });
    }
  }, [store]);

  const startChat = useCallback(() => {
    const socket = getSocket() ?? connectSocket();
    if (socket) {
      socket.emit('chat:start', {}, (response: { data?: unknown; error?: string }) => {
        const session = normalizeEventSession(response);
        if (session) {
          store.setActiveSession(session);
          store.setMessages([]);
        }
      });
    }
  }, [store]);

  const sendTyping = useCallback((sessionId: string) => {
    const socket = getSocket() ?? connectSocket();
    if (socket) {
      socket.emit('chat:typing', { sessionId, isTyping: true });
    }
  }, []);

  useEffect(() => {
    const socket = getSocket() ?? connectSocket();
    if (!socket) return;

    const onMessage = (payload: unknown) => {
      const message = normalizeEventMessage(payload);
      if (message) {
        const activeSessionId = useChatStore.getState().activeSession?.id;
        if (message.sessionId && activeSessionId && message.sessionId !== activeSessionId) return;
        store.addMessage(message);
      }
    };
    const onTyping = () => {
      store.setTyping(true);
      setTimeout(() => store.setTyping(false), 2000);
    };
    const onStarted = (payload: unknown) => {
      const session = normalizeEventSession(payload);
      if (!session) return;
      store.setActiveSession(session);
      subscribeToSession(session.id);
      store.setSessions(upsertSession(useChatStore.getState().sessions, session));
      const sessionMessages = Array.isArray((session as unknown as ChatSessionApi).messages)
        ? ((session as unknown as ChatSessionApi).messages as ChatMessageApi[]).map(normalizeMessage)
        : [];
      store.setMessages(sessionMessages);
    };
    const onAgentJoined = (payload: unknown) => {
      const session = normalizeEventSession(payload);
      if (!session) return;
      store.updateSession(session);
      if (useChatStore.getState().activeSession?.id === session.id || session.status === 'active') {
        store.setActiveSession(session);
        subscribeToSession(session.id);
      }
    };
    const onEnded = (payload: unknown) => {
      const session = normalizeEventSession(payload);
      if (!session) return;
      store.updateSession(session);
      if (useChatStore.getState().activeSession?.id === session.id) {
        store.setActiveSession(session);
      }
    };
    const onQueueUpdate = () => {
      void fetchQueue();
      void fetchSessions();
    };
    const onConnect = () => {
      const activeSessionId = useChatStore.getState().activeSession?.id;
      if (activeSessionId) {
        subscribeToSession(activeSessionId);
      }
    };

    socket.on('chat:message', onMessage);
    socket.on('chat:typing', onTyping);
    socket.on('chat:started', onStarted);
    socket.on('chat:agent_joined', onAgentJoined);
    socket.on('chat:ended', onEnded);
    socket.on('chat:queue_update', onQueueUpdate);
    socket.on('connect', onConnect);

    return () => {
      socket.off('chat:message', onMessage);
      socket.off('chat:typing', onTyping);
      socket.off('chat:started', onStarted);
      socket.off('chat:agent_joined', onAgentJoined);
      socket.off('chat:ended', onEnded);
      socket.off('chat:queue_update', onQueueUpdate);
      socket.off('connect', onConnect);
    };
  }, [fetchQueue, fetchSessions, store, subscribeToSession]);

  return {
    ...store,
    fetchSessions,
    fetchQueue,
    fetchMessages,
    sendMessage,
    acceptChat,
    endChat,
    startChat,
    sendTyping,
  };
}
