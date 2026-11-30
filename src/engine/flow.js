import { DELTA, OPPOSITE } from './pipes.js';

/**
 * Trace energy through mutually connected ports.
 * A visit is identified by both tile and entry direction so looped pipe
 * networks are evaluated correctly without suppressing alternate routes.
 */
export function traceFlow(level) {
  const { rows, cols, cells, source, goal } = level;
  const index = (row, col) => row * cols + col;
  const active = new Set([index(...source)]);
  const queue = [{ row: source[0], col: source[1], incoming: null }];
  const visitedStates = new Set();

  while (queue.length) {
    const current = queue.shift();
    const currentIndex = index(current.row, current.col);
    const stateKey = currentIndex + ':' + (current.incoming ?? 0);
    if (visitedStates.has(stateKey)) continue;
    visitedStates.add(stateKey);

    const cell = cells[currentIndex];
    if (!cell || cell.type === 'hazard' || cell.type === 'block') continue;

    for (const direction of Object.keys(DELTA).map(Number)) {
      if (!(cell.mask & direction) || direction === current.incoming) continue;

      const [dr, dc] = DELTA[direction];
      const nextRow = current.row + dr;
      const nextCol = current.col + dc;
      if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) continue;

      const nextCell = cells[index(nextRow, nextCol)];
      if (!nextCell || nextCell.type === 'hazard' || nextCell.type === 'block') continue;
      if (!(nextCell.mask & OPPOSITE[direction])) continue;

      const nextIndex = index(nextRow, nextCol);
      active.add(nextIndex);
      if (nextRow === goal[0] && nextCol === goal[1]) {
        return { active, won: true, reached: active.size };
      }

      queue.push({
        row: nextRow,
        col: nextCol,
        incoming: OPPOSITE[direction]
      });
    }
  }

  return { active, won: false, reached: active.size };
}
