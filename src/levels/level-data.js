import { DIR, cellFromPorts } from '../engine/pipes.js';

const PATH = [
  [6, 0], [6, 1], [6, 2], [5, 2], [4, 2], [4, 3],
  [3, 3], [3, 4], [2, 4], [2, 5], [1, 5], [0, 5]
];
const SCRAMBLE_TURNS = [0, 1, 0, 2, 1, 0, 3, 1, 0, 2];

function directionBetween(from, to) {
  const dr = to[0] - from[0];
  const dc = to[1] - from[1];
  if (dr === -1 && dc === 0) return DIR.N;
  if (dr === 1 && dc === 0) return DIR.S;
  if (dr === 0 && dc === 1) return DIR.E;
  if (dr === 0 && dc === -1) return DIR.W;
  throw new Error('Level path contains non-adjacent cells.');
}

function rotateMask(mask, turns) {
  for (let turn = 0; turn < turns; turn += 1) {
    mask = ((mask << 1) & 15) | ((mask & DIR.W) ? DIR.N : 0);
  }
  return mask;
}

function blankCell() {
  return { type: 'empty', mask: 0, rotation: 0, fixed: true };
}

export function createLevelOne() {
  const rows = 7;
  const cols = 6;
  const cells = Array.from({ length: rows * cols }, blankCell);
  const put = (row, col, cell) => { cells[row * cols + col] = cell; };

  PATH.forEach(([row, col], pathIndex) => {
    if (pathIndex === 0) {
      put(row, col, { type: 'source', mask: DIR.E, rotation: 0, fixed: true });
      return;
    }
    if (pathIndex === PATH.length - 1) {
      put(row, col, { type: 'goal', mask: DIR.S, rotation: 0, fixed: true });
      return;
    }

    const previous = PATH[pathIndex - 1];
    const next = PATH[pathIndex + 1];
    const solutionMask = directionBetween([row, col], previous)
      | directionBetween([row, col], next);
    const turns = SCRAMBLE_TURNS[pathIndex - 1] ?? 0;
    const ports = ['N', 'E', 'S', 'W'].filter((name) => solutionMask & DIR[name]);
    const conduit = cellFromPorts(ports, {
      solutionMask,
      mask: rotateMask(solutionMask, turns),
      rotation: turns,
      fixed: false
    });
    put(row, col, conduit);
  });

  // Optional dead-end branches add visual texture without blocking the route.
  put(1, 1, cellFromPorts(['E', 'S']));
  put(2, 1, cellFromPorts(['N', 'S']));
  put(3, 0, cellFromPorts(['E', 'S']));
  put(4, 5, cellFromPorts(['N', 'W']));

  // Cracked tiles are impassable hazards and cannot be rotated.
  for (const [row, col] of [[5, 4], [5, 5], [4, 1], [3, 1]]) {
    put(row, col, { type: 'hazard', mask: 0, rotation: 0, fixed: true });
  }

  return {
    id: 1,
    title: 'First Spark',
    rows,
    cols,
    moves: 20,
    seconds: 105,
    source: [6, 0],
    goal: [0, 5],
    cells,
    path: PATH.map(([row, col]) => row * cols + col)
  };
}
