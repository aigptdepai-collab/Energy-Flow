const symbols = { N: 'M50 50 V0', E: 'M50 50 H100', S: 'M50 50 V100', W: 'M50 50 H0' };
const dirs = [[1,'N'],[2,'E'],[4,'S'],[8,'W']];

function pipeSvg(mask, lit, type) {
  if (type === 'source' || type === 'goal') return '<div class="core '+type+'"><span></span></div>';
  const paths = dirs.filter(([bit]) => mask & bit).map(([,name]) => {
    const path = symbols[name];
    return '<path d="'+path+'" class="pipe-path"/>' + (lit ? '<path d="'+path+'" class="energy-stream"/>' : '');
  }).join('');
  return '<svg class="pipe '+(lit?'lit':'')+'" viewBox="0 0 100 100" aria-hidden="true"><g>'+paths+'</g><circle cx="50" cy="50" r="7" class="pipe-joint"/></svg>';
}

export function renderBoard(root, state, onTap) {
  const { level, flow } = state;
  root.style.setProperty('--cols', level.cols);
  root.innerHTML = level.cells.map((cell,index) => {
    const lit = flow.active.has(index);
    const blocked = cell.type === 'hazard';
    const label = cell.type === 'source' ? 'Energy source' : cell.type === 'goal' ? 'Energy goal' : blocked ? 'Cracked hazard' : 'Rotate conduit';
    return '<button class="tile '+cell.type+(lit?' active':'')+(blocked?' blocked':'')+'" data-index="'+index+'" aria-label="'+label+'" '+(cell.fixed?'disabled':'')+'>'+ (blocked ? '<span class="crack" aria-hidden="true">╱</span>' : cell.type === 'empty' ? '' : pipeSvg(cell.mask,lit,cell.type)) + '</button>';
  }).join('');
  root.querySelectorAll('.tile:not(:disabled)').forEach(tile => tile.addEventListener('click', () => onTap(Number(tile.dataset.index))));
}
