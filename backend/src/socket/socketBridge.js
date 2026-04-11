/** @type {import('socket.io').Namespace | null} */
let electronNs = null;
/** @type {import('socket.io').Namespace | null} */
let frontendNs = null;

export function setNamespaces(electron, frontend) {
  electronNs = electron;
  frontendNs = frontend;
}

export function getElectronNs() {
  return electronNs;
}

export function getFrontendNs() {
  return frontendNs;
}

export function machineRoom(machineId) {
  return `machine_${machineId}`;
}

export function emitToFrontend(event, payload) {
  frontendNs?.emit(event, payload);
}

export function emitPrintJobToMachine(machineId, payload) {
  if (!electronNs) return { delivered: false, roomSize: 0 };
  const room = machineRoom(machineId);
  const size = electronNs.adapter.rooms.get(room)?.size ?? 0;
  if (!size) return { delivered: false, roomSize: 0 };
  electronNs.to(room).emit('print_job', payload);
  return { delivered: true, roomSize: size };
}

export function emitCancelJob(machineId, payload) {
  electronNs?.to(machineRoom(machineId)).emit('cancel_job', payload);
}
