// Simulated only: replace these timers with a real transport in Phase 2.
const $ = id => document.getElementById(id);
const ctx = $('graph').getContext('2d');
let state = 'off', timer, history = [];

const link = () => document.querySelector('[name=link]:checked').value;

function render() {
  const text = { off: 'Disconnected', wait: 'Connecting…', on: `Connected over ${link() === 'usb' ? 'USB' : 'Wi‑Fi'} (simulated)` };
  $('status').textContent = text[state];
  $('connect').textContent = state === 'off' ? 'Connect' : 'Disconnect';
  $('screen').classList.toggle('live', state === 'on');
  const audio = [$('system').checked && `system audio ${$('volume').value}%`, $('mic').checked && 'mic'].filter(Boolean).join(' + ') || 'muted';
  $('screen').textContent = state === 'on' ? `Simulated iPhone screen (${audio})` : 'No device connected';
}

function sample() {
  const base = link() === 'usb' ? 18 : 55;
  const ms = Math.round(base + Math.random() * base * 0.6);
  history = [...history, ms].slice(-40);
  $('latency').textContent = ms + ' ms';
  draw();
}

function draw() {
  ctx.clearRect(0, 0, 280, 70);
  ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--signal');
  ctx.beginPath();
  history.forEach((v, i) => ctx.lineTo(i * 7, 70 - Math.min(v, 100) * 0.68));
  ctx.stroke();
}

function disconnect() {
  clearTimeout(timer); clearInterval(timer);
  state = 'off'; history = [];
  $('latency').textContent = '–';
  draw(); render();
}

$('connect').onclick = () => {
  if (state !== 'off') return disconnect();
  state = 'wait'; render();
  timer = setTimeout(() => { state = 'on'; render(); sample(); timer = setInterval(sample, 500); }, 1200);
};
document.querySelectorAll('[name=link]').forEach(r => r.onchange = disconnect);
['system', 'mic', 'volume'].forEach(id => $(id).oninput = render);
