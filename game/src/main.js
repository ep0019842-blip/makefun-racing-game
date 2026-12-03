/** Boots Cinderline, runs the race, and draws one frame of a posed shot when the page asks. */

import { createAudio } from './audio.js';
import { drawCarSprite, drawDriftSmoke } from './drawcar.js';
import { drawHud, drawLights } from './hud.js';
import { createInput } from './input.js';
import { drawPause, drawResult, drawTitle, pickHit } from './menu.js';
import { createRace, stepRace } from './race.js';
import { renderWorld } from './render.js';
import { KMH } from './scale.js';
import { stageShot } from './shots.js';
import { ordinal } from './util.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const game = {
  screen: 'title',
  trackId: 'kiln',
  carId: 'cinder',
  race: null,
  hits: [],
  finishAt: null,
  paused: false,
  lastStatus: 0,
  lastLight: 3,
  escWas: false,
  restartWas: false,
  confirmWas: false,
};

if (shotName) {
  const posed = stageShot(shotName);
  game.screen = posed.screen;
  game.trackId = posed.trackId;
  game.carId = posed.carId;
  game.race = posed.race;
}

let last = performance.now();

fit();
draw(fit());
if (shotName) window.__CINDERLINE_READY = shotName;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const view = fit();
  if (!shotName) update(dt);
  draw(view);
  if (shotName) window.__CINDERLINE_READY = shotName;
  requestAnimationFrame(frame);
}

function update(dt) {
  const snap = input.snapshot();
  const clicks = input.takeClicks();
  if (clicks.length || snap.throttle || snap.confirm) audio.unlock();
  for (let i = 0; i < clicks.length; i += 1) applyHit(pickHit(game.hits, clicks[i].x, clicks[i].y));
  if (snap.confirm && !game.confirmWas) {
    if (game.screen === 'title') begin();
    else if (game.screen === 'result') begin();
  }
  game.confirmWas = snap.confirm;
  if (snap.pausePressed && !game.escWas) onEscape();
  game.escWas = snap.pausePressed;
  if (snap.restart && !game.restartWas && game.race) begin();
  game.restartWas = snap.restart;

  if (game.screen === 'race' && game.race && !game.paused) {
    const before = game.race.light;
    stepRace(game.race, snap, dt);
    if (game.race.phase === 'countdown' && game.race.light !== before) {
      audio.blip(game.race.light > 0 ? 'red' : 'go');
    }
    if (game.race.phase !== 'countdown') audio.update(game.race.cars[0]);
    if (game.race.phase === 'finished') {
      if (game.finishAt === null) game.finishAt = game.race.clock;
      if (game.race.clock - game.finishAt > 1.7) game.screen = 'result';
    }
    announce(game.race);
  }
}

function begin() {
  audio.unlock();
  game.race = createRace(game.trackId, game.carId);
  game.screen = 'race';
  game.paused = false;
  game.finishAt = null;
  game.lastLight = 3;
}

function onEscape() {
  if (game.screen === 'race') {
    game.paused = !game.paused;
    if (game.race) game.race.paused = game.paused;
    if (!game.paused) return;
  } else if (game.screen === 'result' || game.paused) {
    game.screen = 'title';
    game.paused = false;
    game.race = null;
  }
}

function applyHit(id) {
  if (!id) return;
  audio.unlock();
  if (id.startsWith('track:')) game.trackId = id.slice(6);
  else if (id.startsWith('car:')) game.carId = id.slice(4);
  else if (id === 'drive') begin();
  else if (id === 'again') begin();
  else if (id === 'title') {
    game.screen = 'title';
    game.race = null;
    game.paused = false;
  }
}

function draw(view) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, view.width, view.height);
  if (game.race) {
    renderWorld(ctx, view, game.race, performance.now() / 1000);
    drawPlayer(ctx, view, game.race.cars[0]);
    drawHud(ctx, view, game.race);
    drawLights(ctx, view, game.race);
  } else {
    const preview = createRace(game.trackId, game.carId);
    preview.phase = 'racing';
    renderWorld(ctx, view, preview, performance.now() / 1000);
    drawPlayer(ctx, view, preview.cars[0]);
  }
  if (game.screen === 'title') game.hits = drawTitle(ctx, view, game);
  else if (game.screen === 'result' && game.race) game.hits = drawResult(ctx, view, game.race);
  else game.hits = [];
  if (game.paused) drawPause(ctx, view);
}

function drawPlayer(ctx, view, car) {
  const width = Math.min(view.width * 0.3, 390);
  const cx = view.width / 2 + car.x * view.width * 0.04 + car.steer * 18;
  const cy = view.height - 16;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.33)';
  ctx.beginPath();
  ctx.ellipse(0, 6, width * 0.26, width * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  drawDriftSmoke(ctx, car, width);
  drawCarSprite(ctx, car, width, car.drift);
  ctx.restore();
}

function fit() {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(480, Math.round(rect.width));
  const height = Math.max(480, Math.round(rect.height));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width: canvas.width, height: canvas.height };
}

function announce(race) {
  if (race.clock - game.lastStatus < 0.45) return;
  game.lastStatus = race.clock;
  const player = race.cars[0];
  const lap = Math.min(player.lap, race.laps);
  const speed = Math.round(player.speed * KMH);
  statusEl.textContent = `${race.track.name}, lap ${lap} of ${race.laps}, ${speed} kilometers per hour, ${ordinal(playerPlaceSafe(race))}`;
}

function playerPlaceSafe(race) {
  const order = race.cars.map((car, index) => ({ index, travel: car.travel }));
  order.sort((a, b) => b.travel - a.travel);
  return order.findIndex((row) => row.index === 0);
}

requestAnimationFrame(frame);
