import { io } from 'socket.io-client';

export function createFrontendSocket() {
  const origin =
    import.meta.env.VITE_SOCKET_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
  return io(`${origin}/frontend`, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
}
