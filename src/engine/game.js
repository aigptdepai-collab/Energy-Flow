import { rotateCell } from './pipes.js';
import { traceFlow } from './flow.js';
import { createLevelOne } from '../levels/level-data.js';

export function createGame() {
  const level = createLevelOne();
  const initial = level.cells.map(cell => ({...cell}));
  let moves = level.moves;
  let seconds = level.seconds;
  let finished = false;
  const snapshot = () => ({ level, moves, seconds, finished, flow: traceFlow(level) });
  return {
    snapshot,
    rotate(index) {
      if (finished || moves <= 0) return snapshot();
      const cell = level.cells[index];
      if (!cell || cell.fixed || cell.type === 'hazard' || cell.type === 'empty') return snapshot();
      level.cells[index] = rotateCell(cell);
      moves--;
      const flow = traceFlow(level);
      if (flow.won) finished = true;
      else if (moves === 0) finished = true;
      return snapshot();
    },
    tick() {
      if (finished) return snapshot();
      seconds = Math.max(0, seconds - 1);
      if (seconds === 0) finished = true;
      return snapshot();
    },
    reset() {
      level.cells = initial.map(cell => ({...cell}));
      moves = level.moves;
      seconds = level.seconds;
      finished = false;
      return snapshot();
    },
    hint() {
      const candidate = level.cells.findIndex(cell => cell.solutionMask && cell.mask !== cell.solutionMask);
      return candidate;
    }
  };
}