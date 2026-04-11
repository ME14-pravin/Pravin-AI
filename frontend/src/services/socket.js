import { io } from 'socket.io-client';

export function connectFrontendSocket() {
  return io('/frontend', {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
  });
}
