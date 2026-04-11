let electronNs = null;
let frontendNs = null;
let ioInstance = null;

export function registerSocketNamespaces(io) {
  ioInstance = io;
  electronNs = io.of('/electron');
  frontendNs = io.of('/frontend');
  return { electronNs, frontendNs };
}

export function getElectronNs() {
  return electronNs;
}

export function getFrontendNs() {
  return frontendNs;
}

export function getIo() {
  return ioInstance;
}

export function electronClientCount() {
  if (!electronNs) return 0;
  return electronNs.sockets?.size ?? 0;
}

export function emitToFrontend(event, payload) {
  if (frontendNs) frontendNs.emit(event, payload);
}
