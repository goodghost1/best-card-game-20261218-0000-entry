// EMBER LEDGER main loop: phases, croupier timing, particles, rendering.
import { G, newMatch, playCard, advanceAfterTrick, isLegal } from './state.js';
import { croupierCard } from './ai-croupier.js';
import { drawTable } from './render-table.js';
import { drawTitle, drawBidOverlay, drawRoundEnd, drawEnd, drawHelp } from './render-screens.js';
import { handleClick, handleHover, handleKey } from './input.js';
import { playEvent } from './audio.js';
import { stageShot, runAutotest } from './autopilot.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'autotest') runAutotest();
else if (shot) stageShot(shot);
else { newMatch(20261218); G.phase = 'title'; }

let aiAt = 0, last = performance.now();
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}
canvas.addEventListener('pointerdown', (e) => { const p = toGameCoords(e); handleClick(p.x, p.y); });
canvas.addEventListener('pointermove', (e) => { const p = toGameCoords(e); handleHover(p.x, p.y); });
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  handleKey(e.key);
});
function update(dt) {
  if (shot) return; // staged screenshots stay frozen and reproducible
  G.time += dt;
  if (G.wheelSpin > 0) G.wheelSpin = Math.max(0, G.wheelSpin - dt * 1.6);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 14);
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.life -= dt; }
  G.particles = G.particles.filter((p) => p.life > 0);
  while (G.events.length) playEvent(G.events.shift());
  if (G.phase === 'audit' && G.time >= G.auditUntil) {
    G.phase = 'play'; G.turn = G.leader; aiAt = G.time + 0.8;
  }
  if (G.phase === 'play' && G.turn === 'croupier') {
    if (!aiAt) aiAt = G.time + 0.75;
    if (G.time >= aiAt) {
      aiAt = 0;
      const card = croupierCard();
      if (card) playCard('croupier', card);
    }
  } else if (G.phase !== 'play') aiAt = 0;
  if (G.phase === 'play' && G.turn === 'you') {
    const sel = G.you.hand[G.selected];
    if (!sel || !isLegal('you', sel)) {
      const first = G.you.hand.findIndex((c) => isLegal('you', c));
      if (first >= 0) G.selected = first;
    }
  }
  if (G.phase === 'trickEnd' && G.time >= G.trickEndAt) {
    advanceAfterTrick();
    aiAt = G.phase === 'play' && G.turn === 'croupier' ? G.time + 0.8 : 0;
  }
  const status = document.getElementById('status');
  if (status) status.textContent = `${G.phase}. Round ${G.round}, trick ${G.trick}. Your life ${G.you.life}, croupier life ${G.croupier.life}. ${G.toast}`;
}
let recordedEnd = '';
function recordEnd() {
  if ((G.phase === 'win' || G.phase === 'loss') && recordedEnd !== `${G.seed}-${G.stats.roundsPlayed}-${G.you.score}`) {
    recordedEnd = `${G.seed}-${G.stats.roundsPlayed}-${G.you.score}`;
    try {
      const best = JSON.parse(localStorage.getItem('ember-ledger-best') || '{"score":0,"wins":0,"matches":0}');
      best.score = Math.max(best.score, G.you.score);
      best.matches++; if (G.phase === 'win') best.wins++;
      localStorage.setItem('ember-ledger-best', JSON.stringify(best));
      G.best = best;
    } catch { /* storage unavailable: game still plays */ }
  }
}
try { G.best = JSON.parse(localStorage.getItem('ember-ledger-best') || 'null'); } catch { G.best = null; }
function render() {
  recordEnd();
  G.buttons = [];
  ctx.save();
  if (G.shake > 0 && !shot) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  if (G.phase === 'title') drawTitle(ctx);
  else if (G.phase === 'win') drawEnd(ctx, true);
  else if (G.phase === 'loss') drawEnd(ctx, false);
  else {
    drawTable(ctx);
    if (G.phase === 'bid') drawBidOverlay(ctx);
    if (G.phase === 'roundEnd') drawRoundEnd(ctx);
  }
  if (G.help) drawHelp(ctx);
  ctx.restore();
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
