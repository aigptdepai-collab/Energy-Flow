import test from 'node:test';
import assert from 'node:assert/strict';
import { DIR, rotateMask } from './pipes.js';
import { traceFlow } from './flow.js';
import { createLevelOne } from '../levels/level-data.js';
import { createGame } from './game.js';

test('rotating a conduit turns its ports clockwise', () => {
  assert.equal(rotateMask(DIR.N), DIR.E);
  assert.equal(rotateMask(DIR.E), DIR.S);
  assert.equal(rotateMask(DIR.S), DIR.W);
  assert.equal(rotateMask(DIR.W), DIR.N);
  assert.equal(rotateMask(DIR.N | DIR.S), DIR.E | DIR.W);
});

test('the authored level is solvable when every conduit is aligned', () => {
  const level = createLevelOne();
  level.cells.forEach((cell) => {
    if (Number.isInteger(cell.solutionMask)) cell.mask = cell.solutionMask;
  });
  const result = traceFlow(level);
  assert.equal(result.won, true);
  assert.equal(result.active.has(level.goal[0] * level.cols + level.goal[1]), true);
});

test('the scrambled level does not begin solved', () => {
  const level = createLevelOne();
  assert.equal(traceFlow(level).won, false);
});

test('hazards block energy flow', () => {
  const level = {
    rows: 1,
    cols: 3,
    source: [0, 0],
    goal: [0, 2],
    cells: [
      { type: 'source', mask: DIR.E },
      { type: 'hazard', mask: 0 },
      { type: 'goal', mask: DIR.W }
    ]
  };
  assert.equal(traceFlow(level).won, false);
});

test('a connected source-to-goal route is detected', () => {
  const cells = [
    { type: 'source', mask: DIR.E },
    { type: 'straight', mask: DIR.E | DIR.W },
    { type: 'goal', mask: DIR.W }
  ];
  const result = traceFlow({ rows: 1, cols: 3, cells, source: [0, 0], goal: [0, 2] });
  assert.equal(result.won, true);
});

test('a broken route does not reach the goal', () => {
  const cells = [
    { type: 'source', mask: DIR.E },
    { type: 'straight', mask: DIR.N | DIR.S },
    { type: 'goal', mask: DIR.W }
  ];
  const result = traceFlow({ rows: 1, cols: 3, cells, source: [0, 0], goal: [0, 2] });
  assert.equal(result.won, false);
});

test('game state can be saved and restored', () => {
  const game = createGame();
  game.rotate(37);
  const saved = game.save();
  const restored = createGame();
  restored.restore(saved);
  assert.deepEqual(restored.save(), saved);
});

test('reset restores the initial move and timer limits', () => {
  const game = createGame();
  game.tick();
  game.rotate(37);
  const reset = game.reset();
  assert.equal(reset.moves, 20);
  assert.equal(reset.seconds, 105);
});
