import test from 'node:test';
import assert from 'node:assert/strict';
import { DIR, rotateMask } from './pipes.js';
import { traceFlow } from './flow.js';

test('rotating a conduit turns its ports clockwise', () => {
  assert.equal(rotateMask(DIR.N), DIR.E);
  assert.equal(rotateMask(DIR.E), DIR.S);
  assert.equal(rotateMask(DIR.S), DIR.W);
  assert.equal(rotateMask(DIR.W), DIR.N);
  assert.equal(rotateMask(DIR.N | DIR.S), DIR.E | DIR.W);
});

test('a connected source-to-goal route is detected', () => {
  const cells = [
    { type: 'source', mask: DIR.E },
    { type: 'straight', mask: DIR.E | DIR.W },
    { type: 'goal', mask: DIR.W }
  ];
  const result = traceFlow({ rows: 1, cols: 3, cells, source: [0,0], goal: [0,2] });
  assert.equal(result.won, true);
});

test('a broken route does not reach the goal', () => {
  const cells = [
    { type: 'source', mask: DIR.E },
    { type: 'straight', mask: DIR.N | DIR.S },
    { type: 'goal', mask: DIR.W }
  ];
  const result = traceFlow({ rows: 1, cols: 3, cells, source: [0,0], goal: [0,2] });
  assert.equal(result.won, false);
});
