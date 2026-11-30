import { DELTA, OPPOSITE } from './pipes.js';

export function traceFlow(level) {
  const { rows, cols, cells, source, goal } = level;
  const index = (r,c) => r * cols + c;
  const visited = new Set([index(...source)]);
  const queue = [{ r: source[0], c: source[1], incoming: null }];
  const active = new Set(visited);
  while (queue.length) {
    const current = queue.shift();
    const cell = cells[index(current.r,current.c)];
    if (!cell || cell.type === 'hazard' || cell.type === 'block') continue;
    for (const dir of Object.keys(DELTA).map(Number)) {
      if (!(cell.mask & dir) || dir === current.incoming) continue;
      const [dr,dc] = DELTA[dir], nr=current.r+dr, nc=current.c+dc;
      if (nr<0 || nr>=rows || nc<0 || nc>=cols) continue;
      const next = cells[index(nr,nc)];
      if (!next || !(next.mask & OPPOSITE[dir])) continue;
      const nextIndex=index(nr,nc);
      active.add(nextIndex);
      if (nr===goal[0] && nc===goal[1]) return { active, won: true, reached: active.size };
      if (!visited.has(nextIndex)) {
        visited.add(nextIndex);
        queue.push({r:nr,c:nc,incoming:OPPOSITE[dir]});
      }
    }
  }
  return { active, won: false, reached: active.size };
}