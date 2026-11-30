export const DIR = Object.freeze({ N: 1, E: 2, S: 4, W: 8 });
export const ALL_DIRS = [DIR.N, DIR.E, DIR.S, DIR.W];
export const OPPOSITE = Object.freeze({ 1: 4, 2: 8, 4: 1, 8: 2 });
export const DELTA = Object.freeze({
  [DIR.N]: [-1, 0],
  [DIR.E]: [0, 1],
  [DIR.S]: [1, 0],
  [DIR.W]: [0, -1]
});

export function rotateMask(mask) {
  return ((mask << 1) & 15) | ((mask & DIR.W) ? DIR.N : 0);
}

export function rotateCell(cell) {
  if (!cell || cell.fixed || cell.type === 'block' || cell.type === 'hazard') return cell;
  return { ...cell, mask: rotateMask(cell.mask), rotation: ((cell.rotation || 0) + 1) % 4 };
}

export function cellFromPorts(ports, extra = {}) {
  const mask = ports.reduce((value, port) => value | DIR[port], 0);
  return { type: ports.length === 2 ? (mask === 5 || mask === 10 ? 'straight' : 'elbow') : ports.length === 3 ? 'tee' : 'cross', mask, rotation: 0, ...extra };
}