import { rotateCell } from './pipes.js';
import { traceFlow } from './flow.js';
import { createLevelOne } from '../levels/level-data.js';

const SAVE_VERSION = 1;

export function createGame() {
  const level = createLevelOne();
  const initialCells = level.cells.map((cell) => ({ ...cell }));
  let moves = level.moves;
  let seconds = level.seconds;
  let finished = false;

  const snapshot = () => ({
    level,
    moves,
    seconds,
    finished,
    flow: traceFlow(level)
  });

  function restore(saved) {
    if (!saved || saved.version !== SAVE_VERSION || saved.levelId !== level.id) return snapshot();
    if (!Array.isArray(saved.cells) || saved.cells.length !== level.cells.length) return snapshot();

    level.cells = initialCells.map((original, index) => {
      const candidate = saved.cells[index];
      if (!candidate || original.fixed || candidate.type !== original.type) return { ...original };
      const mask = Number(candidate.mask);
      const rotation = Number(candidate.rotation);
      if (!Number.isInteger(mask) || mask < 0 || mask > 15) return { ...original };
      if (!Number.isInteger(rotation) || rotation < 0 || rotation > 3) return { ...original };
      return { ...original, mask, rotation };
    });

    moves = Number.isInteger(saved.moves) ? Math.max(0, Math.min(level.moves, saved.moves)) : level.moves;
    seconds = Number.isInteger(saved.seconds) ? Math.max(0, Math.min(level.seconds, saved.seconds)) : level.seconds;
    const flow = traceFlow(level);
    finished = flow.won || moves === 0 || seconds === 0;
    return snapshot();
  }

  return {
    snapshot,
    save() {
      return {
        version: SAVE_VERSION,
        levelId: level.id,
        moves,
        seconds,
        cells: level.cells.map(({ type, mask, rotation }) => ({ type, mask, rotation }))
      };
    },
    restore,
    rotate(index) {
      if (finished || moves <= 0) return snapshot();
      const cell = level.cells[index];
      if (!cell || cell.fixed || cell.type === 'hazard' || cell.type === 'empty') return snapshot();
      level.cells[index] = rotateCell(cell);
      moves -= 1;
      const flow = traceFlow(level);
      if (flow.won || moves === 0) finished = true;
      return snapshot();
    },
    tick() {
      if (finished) return snapshot();
      seconds = Math.max(0, seconds - 1);
      if (seconds === 0) finished = true;
      return snapshot();
    },
    reset() {
      level.cells = initialCells.map((cell) => ({ ...cell }));
      moves = level.moves;
      seconds = level.seconds;
      finished = false;
      return snapshot();
    },
    hint() {
      return level.cells.findIndex(
        (cell) => cell.solutionMask && cell.mask !== cell.solutionMask
      );
    }
  };
}
