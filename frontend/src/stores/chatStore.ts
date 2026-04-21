import { create } from 'zustand';
import type { ChatState } from '../types';

export const useChatStore = create<ChatState>((set) => ({
  sessions: [],
  activeSession: null,
  messages: [],
  queue: [],
  isTyping: false,

  setActiveSession: (session) => set({ activeSession: session }),
  addMessage: (message) =>
    set((s) => {
      const alreadyExists = s.messages.some((existing) => {
        if (message.id && existing.id) return existing.id === message.id;
        return (
          existing.sessionId === message.sessionId &&
          existing.createdAt === message.createdAt &&
          existing.content === message.content
        );
      });
      if (alreadyExists) return s;
      return { messages: [...s.messages, message] };
    }),
  setSessions: (sessions) => set({ sessions }),
  setQueue: (queue) => set({ queue }),
  setTyping: (typing) => set({ isTyping: typing }),
  setMessages: (messages) => set({ messages }),
  updateSession: (session) =>
    set((s) => ({
      sessions: s.sessions.map((se) => (se.id === session.id ? session : se)),
      activeSession: s.activeSession?.id === session.id ? session : s.activeSession,
    })),
}));
