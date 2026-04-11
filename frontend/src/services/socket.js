import { io } from 'socket.io-client';

const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8000';

export function connectFrontendSocket(handlers) {
  const socket = io(`${url}/frontend`, {
    transports: ['websocket'],
    reconnection: true,
  });

  socket.on('order_status_update', handlers.onOrderStatus);
  socket.on('new_order', handlers.onNewOrder);
  socket.on('order_cancelled', handlers.onCancelled);
  socket.on('printers_updated', handlers.onPrinters);

  return socket;
}
