import { useEffect, useRef } from 'react';
import { getSocket } from '../api/socket';
import type { Notification } from '../types';

type SocketCallback = (notification: Notification) => void;

export function useSocket(onNotification?: SocketCallback) {
  const cbRef = useRef(onNotification);
  cbRef.current = onNotification;

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handler = (data: Notification) => {
      cbRef.current?.(data);
    };

    socket.on('notification', handler);
    socket.on('ticket:new', handler);
    socket.on('ticket:assigned', handler);
    socket.on('ticket:updated', handler);

    return () => {
      socket.off('notification', handler);
      socket.off('ticket:new', handler);
      socket.off('ticket:assigned', handler);
      socket.off('ticket:updated', handler);
    };
  }, []);
}
