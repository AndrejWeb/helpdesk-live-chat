import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '../config';
import { ChatService } from '../services/chatService';
import { CannedResponseService } from '../services/cannedResponseService';
import { JwtPayload } from '../types';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

function readCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const [rawKey, ...rest] = pair.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

// Helper to safely convert mongoose doc to plain object
function toPlain(doc: unknown): Record<string, unknown> {
  const d = doc as Record<string, unknown>;
  if (typeof d.toJSON === 'function') return d.toJSON() as Record<string, unknown>;
  return d;
}

export function setupSocket(io: Server): void {
  // Auth middleware for socket connections
  io.use((socket: AuthenticatedSocket, next) => {
    const tokenFromAuth = socket.handshake.auth.token as string | undefined;
    const tokenFromCookie = readCookie(socket.handshake.headers.cookie, config.authCookieName);
    const token = tokenFromAuth || tokenFromCookie;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token as string, config.jwtSecret) as JwtPayload;
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    const userRole = socket.userRole!;

    // Join user-specific room for notifications
    socket.join(`user:${userId}`);

    if (userRole === 'agent' || userRole === 'admin') {
      socket.join('agents');
    }

    console.log(`User connected: ${userId} (${userRole})`);

    // Customer starts a chat
    socket.on('chat:start', async (data: { department?: string }, callback?: (response: unknown) => void) => {
      if (userRole !== 'customer') {
        const message = 'Only customers can start chat sessions';
        if (callback) callback({ error: message });
        else socket.emit('error', { error: message });
        return;
      }

      try {
        const session = await ChatService.startSession(userId, data?.department);
        const sessionObj = toPlain(session);

        socket.join(`chat:${String(session._id)}`);

        // Notify agents about new chat in queue
        const queueCount = await ChatService.getQueueCount();
        io.to('agents').emit('chat:queue_update', { waitingCount: queueCount });

        if (callback) callback({ data: sessionObj });
        else socket.emit('chat:started', { data: sessionObj });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to start chat';
        if (callback) callback({ error: message });
        else socket.emit('error', { error: message });
      }
    });

    // Agent joins a waiting chat
    socket.on('chat:join', async (data: { sessionId: string }, callback?: (response: unknown) => void) => {
      try {
        const session = await ChatService.joinSession(data.sessionId, userId, userRole);
        const sessionObj = toPlain(session);
        const joinedSessionId = String(sessionObj.id || data.sessionId);
        socket.join(`chat:${joinedSessionId}`);

        io.to(`chat:${joinedSessionId}`).emit('chat:agent_joined', { data: sessionObj });

        // Update queue count for agents
        const queueCount = await ChatService.getQueueCount();
        io.to('agents').emit('chat:queue_update', { waitingCount: queueCount });

        if (callback) callback({ data: sessionObj });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to join chat';
        if (callback) callback({ error: message });
        else socket.emit('error', { error: message });
      }
    });

    // Subscribe current socket to an existing chat room (e.g., after reconnect or page refresh)
    socket.on('chat:subscribe', async (data: { sessionId: string }, callback?: (response: unknown) => void) => {
      try {
        if (!data?.sessionId) {
          const response = { error: 'sessionId is required' };
          if (callback) callback(response);
          else socket.emit('error', response);
          return;
        }

        const session = await ChatService.getByIdForUser(data.sessionId, userId, userRole);
        const sessionObj = toPlain(session);
        const subscribedSessionId = String(sessionObj.id || data.sessionId);
        socket.join(`chat:${subscribedSessionId}`);
        if (callback) callback({ data: { sessionId: subscribedSessionId } });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to subscribe chat room';
        if (callback) callback({ error: message });
        else socket.emit('error', { error: message });
      }
    });

    // Send message in chat
    socket.on(
      'chat:message',
      async (data: { sessionId: string; content: string; type?: 'text' | 'system' | 'canned' }, callback?: (response: unknown) => void) => {
        try {
          const content = data.content?.trim();
          if (!content) {
            const response = { error: 'Message content is required' };
            if (callback) callback(response);
            else socket.emit('error', response);
            return;
          }

          let finalContent = content;
          let finalType: 'text' | 'system' | 'canned' = data.type || 'text';

          if ((userRole === 'admin' || userRole === 'agent') && content.startsWith('/')) {
            const shortcut = content.slice(1).trim();
            if (shortcut) {
              const canned = await CannedResponseService.findByShortcut(shortcut, userId, userRole);
              if (canned) {
                finalContent = canned.content;
                finalType = 'canned';
              }
            }
          }

          const session = await ChatService.addMessage(
            data.sessionId,
            userId,
            userRole,
            finalContent,
            finalType
          );
          const sessionObj = toPlain(session);
          const emittedMessage = (sessionObj as Record<string, unknown>).messages
            ? ((sessionObj as Record<string, unknown>).messages as unknown[]).slice(-1)[0]
            : null;

          io.to(`chat:${data.sessionId}`).emit('chat:message', {
            data: {
              sessionId: data.sessionId,
              message: emittedMessage,
            },
          });

          if (callback) {
            callback({
              data: {
                sessionId: data.sessionId,
                message: emittedMessage,
                session: sessionObj,
              },
            });
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to send message';
          if (callback) callback({ error: message });
          else socket.emit('error', { error: message });
        }
      }
    );

    // Typing indicator
    socket.on('chat:typing', (data: { sessionId: string; isTyping: boolean }) => {
      if (!socket.rooms.has(`chat:${data.sessionId}`)) return;
      socket.to(`chat:${data.sessionId}`).emit('chat:typing', {
        userId,
        isTyping: data.isTyping,
      });
    });

    // End chat session
    socket.on('chat:end', async (data: { sessionId: string }, callback?: (response: unknown) => void) => {
      try {
        const session = await ChatService.endSession(data.sessionId, userId, userRole);
        const sessionObj = toPlain(session);

        io.to(`chat:${data.sessionId}`).emit('chat:ended', { data: sessionObj });

        // Update queue count
        const queueCount = await ChatService.getQueueCount();
        io.to('agents').emit('chat:queue_update', { waitingCount: queueCount });

        if (callback) callback({ data: sessionObj });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to end chat';
        if (callback) callback({ error: message });
        else socket.emit('error', { error: message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId}`);
    });
  });
}

// Helper to emit ticket notifications
export function emitTicketEvent(
  io: Server,
  event: string,
  data: Record<string, unknown>,
  targetUserIds?: string[]
): void {
  if (targetUserIds && targetUserIds.length > 0) {
    targetUserIds.forEach((uid) => {
      io.to(`user:${uid}`).emit(event, { data });
    });
  } else if (event === 'ticket:new') {
    io.to('agents').emit(event, { data });
  }
}
