import { DIR, cellFromPorts } from '../engine/pipes.js';

const blank = () => ({ type: 'empty', mask: 0, rotation: 0 });
const key = (r, c) => r + ',' + c;

// A deliberately scrambled route. Tap the conduit tiles to rotate them into alignment.
export function createLevelOne() {
  const rows = 7, cols = 6;
  const cells = Array.from({ length: rows * cols }, blank);
  const put = (r, c, cell) => { cells[r * cols + c] = cell; };
  const path = [[6,0],[6,1],[6,2],[5,2],[4,2],[4,3],[3,3],[3,4],[2,4],[2,5],[1,5],[0,5]];
  const dirs = [[0,1],[1,0],[0,1],[-1,0],[0,1],[-1,0],[0,1],[-1,0],[0,1],[-1,0],[-1,0]];
  const portFor = (dr, dc) => dr === -1 ? DIR.N : dr === 1 ? DIR.S : dc === 1 ? DIR.E : DIR.W;
  const rotate = (mask, turns) => { for (let i=0;i<turns;i++) mask = ((mask << 1) & 15) | ((mask & DIR.W) ? DIR.N : 0); return mask; };
  path.forEach(([r,c], i) => {
    if (i === 0) { put(r,c,{type:'source',mask:DIR.E,fixed:true,rotation:0}); return; }
    if (i === path.length-1) { put(r,c,{type:'goal',mask:DIR.S,fixed:true,rotation:0}); return; }
    const prev = path[i-1], next = path[i+1];
    const a = portFor(prev[0]-r, prev[1]-c);
    const b = portFor(next[0]-r, next[1]-c);
    const correct = a | b;
    const turns = [0,1,0,2,1,0,3,1,0,2][i-1] || 0;
    put(r,c,{...cellFromPorts(a === DIR.N || a === DIR.S ? (b === DIR.N || b === DIR.S ? ['N','S'] : [a===DIR.N?'N':'S',b===DIR.E?'E':'W']) : [a===DIR.E?'E':'W',b===DIR.N?'N':b===DIR.S?'S':b===DIR.E?'E':'W']),mask:rotate(correct,turns),rotation:turns,solutionMask:correct});
  });
  // Decorative dead-end conduits and dangerous cracked tiles.
  put(1,1,cellFromPorts(['E','S']));
  put(2,1,cellFromPorts(['N','S']));
  put(3,0,cellFromPorts(['E','S']));
  put(4,5,cellFromPorts(['N','W']));
  put(5,4,{type:'hazard',mask:0,fixed:true});
  put(5,5,{type:'hazard',mask:0,fixed:true});
  put(4,1,{type:'hazard',mask:0,fixed:true});
  put(3,1,{type:'hazard',mask:0,fixed:true});
  return { id: 1, rows, cols, moves: 20, seconds: 105, source: [6,0], goal: [0,5], cells, path };
}