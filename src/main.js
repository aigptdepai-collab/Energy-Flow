import { createGame } from './engine/game.js';
import { renderBoard } from './ui/board.js';
import { pulseMessage } from './ui/effects.js';
import './styles/game.css';

const game = createGame();
const $ = id => document.getElementById(id);
const board = $('board');
const message = $('message');
let timerId;
let soundOn = false;

function formatTime(seconds) {
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function render() {
  const state = game.snapshot();
  $('moves').textContent = state.moves;
  $('timer').textContent = formatTime(state.seconds);
  $('level').textContent = String(state.level.id).padStart(2,'0');
  $('progress').textContent = state.flow.reached + ' / ' + state.level.path.length;
  $('status').textContent = state.flow.won ? 'ENERGY ROUTE COMPLETE' : state.finished ? 'PUZZLE ENDED — RESET TO RETRY' : 'ROUTE NOT CONNECTED';
  $('status').classList.toggle('success',state.flow.won);
  renderBoard(board,state,index => { game.rotate(index); render(); const s=game.snapshot(); if(s.flow.won) pulseMessage(message,'ENERGY FLOW STABILIZED','success'); else if(s.finished) pulseMessage(message,'NO MOVES LEFT — TRY AGAIN','error'); });
}
$('reset').addEventListener('click',()=>{game.reset();render();pulseMessage(message,'PUZZLE RESET');});
$('hint').addEventListener('click',()=>{const i=game.hint();if(i<0){pulseMessage(message,'NO HINT AVAILABLE');return;}const tile=board.querySelector('[data-index="'+i+'"]');tile?.classList.add('hinted');pulseMessage(message,'TRY ROTATING THE GLOWING CONDUIT');setTimeout(()=>tile?.classList.remove('hinted'),1300);});
$('sound').addEventListener('click',()=>{soundOn=!soundOn;$('sound-state').textContent=soundOn?'ON':'OFF';pulseMessage(message,'SOUND '+(soundOn?'ENABLED':'DISABLED'));});
render();
timerId=setInterval(()=>{const state=game.tick();render();if(state.finished&&!state.flow.won){clearInterval(timerId);pulseMessage(message,'TIME UP — RESET TO RETRY','error');}},1000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));