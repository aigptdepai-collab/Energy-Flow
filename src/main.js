import { createGame } from './engine/game.js';
import { renderBoard } from './ui/board.js';
import { pulseMessage } from './ui/effects.js';
import './styles/game.css';

const SAVE_KEY = 'energy-flow-save-v1';
const $ = (id) => document.getElementById(id);
const board = $('board');
const message = $('message');

let savedState = null;
try {
  savedState = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
} catch {
  localStorage.removeItem(SAVE_KEY);
}

const game = createGame();
if (savedState) game.restore(savedState);
let timerId = null;
let soundOn = false;
let audioContext = null;

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game.save()));
  } catch {
    // The game remains playable if browser storage is unavailable.
  }
}

function playTone(frequency = 520, duration = 0.07) {
  if (!soundOn) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ||= new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, audioContext.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch {
    // Audio is optional; gameplay must never depend on it.
  }
}

function formatTime(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0')
    + ':' + String(seconds % 60).padStart(2, '0');
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function render() {
  const state = game.snapshot();
  $('moves').textContent = state.moves;
  $('timer').textContent = formatTime(state.seconds);
  $('level').textContent = String(state.level.id).padStart(2, '0');
  $('progress').textContent = state.flow.reached + ' / ' + state.level.path.length;
  $('status').textContent = state.flow.won
    ? 'ENERGY ROUTE COMPLETE'
    : state.finished ? 'PUZZLE ENDED — RESET TO RETRY' : 'ROUTE NOT CONNECTED';
  $('status').classList.toggle('success', state.flow.won);
  $('timer').classList.toggle('urgent', state.seconds <= 15 && !state.finished);
  renderBoard(board, state, (index) => {
    const before = state.moves;
    game.rotate(index);
    const next = game.snapshot();
    if (next.moves < before) playTone(420 + next.flow.reached * 22);
    persist();
    render();
    if (next.flow.won) {
      stopTimer();
      playTone(880, 0.22);
      pulseMessage(message, 'ENERGY FLOW STABILIZED', 'success');
    } else if (next.finished) {
      stopTimer();
      pulseMessage(message, 'NO MOVES LEFT — TRY AGAIN', 'error');
    }
  });
}

$('reset').addEventListener('click', () => {
  game.reset();
  persist();
  stopTimer();
  render();
  startTimer();
  pulseMessage(message, 'PUZZLE RESET');
});

$('hint').addEventListener('click', () => {
  const index = game.hint();
  if (index < 0) {
    pulseMessage(message, 'NO HINT AVAILABLE');
    return;
  }
  const tile = board.querySelector('[data-index="' + index + '"]');
  tile?.classList.add('hinted');
  pulseMessage(message, 'ROTATE THE HIGHLIGHTED CONDUIT');
  setTimeout(() => tile?.classList.remove('hinted'), 1300);
});

$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  $('sound-state').textContent = soundOn ? 'ON' : 'OFF';
  playTone(660);
  pulseMessage(message, 'SOUND ' + (soundOn ? 'ENABLED' : 'DISABLED'));
});

function startTimer() {
  stopTimer();
  if (game.snapshot().finished) return;
  timerId = setInterval(() => {
    const state = game.tick();
    persist();
    render();
    if (state.finished) {
      stopTimer();
      pulseMessage(message, state.flow.won ? 'ENERGY FLOW STABILIZED' : 'TIME UP — RESET TO RETRY', state.flow.won ? 'success' : 'error');
    }
  }, 1000);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) persist();
});
window.addEventListener('pagehide', persist);

render();
startTimer();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
