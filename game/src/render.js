/** Paints the ridge: sky, road, roadside props, and the cars ahead of the camera. */

import { drawCarSprite } from './drawcar.js';
import { ROAD_WIDTH, SEGMENT_LENGTH } from './scale.js';
import { cameraFromCar, projectRoad } from './project.js';
import { mixHex } from './util.js';

export function renderWorld(ctx, view, race, time) {
  const player = race.cars[0];
  const camera = cameraFromCar(player, race.track, view, time);
  const span = projectRoad(race.track, camera, view);
  drawSky(ctx, view, race.track, camera);
  drawMountains(ctx, view, race.track, camera, player);
  for (let i = span.length - 1; i >= 0; i -= 1) drawSegment(ctx, view, race.track, span[i]);
  const haze = ctx.createLinearGradient(0, view.height * 0.46, 0, view.height * 0.64);
  haze.addColorStop(0, 'rgba(255,255,255,0)');
  haze.addColorStop(1, hexAlpha(race.track.sky[2], 0.55));
  ctx.fillStyle = haze;
  ctx.fillRect(0, view.height * 0.46, view.width, view.height * 0.2);
  drawTraffic(ctx, view, race, span);
  return { camera, span };
}

function drawSky(ctx, view, track, camera) {
  const g = ctx.createLinearGradient(0, 0, 0, view.height * 0.72);
  g.addColorStop(0, track.sky[0]);
  g.addColorStop(0.45, track.sky[1]);
  g.addColorStop(1, track.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, view.width, view.height);
  const sunX = view.width * 0.74 + camera.lean * 0.4;
  const sunY = view.height * 0.3;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, view.width * 0.28);
  glow.addColorStop(0, track.sun);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, view.width * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = track.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.max(18, view.width * 0.028), 0, Math.PI * 2);
  ctx.fill();
}

function drawMountains(ctx, view, track, camera, player) {
  const shift = player.z * 0.02 + camera.lean;
  const horizon = view.height * 0.58;
  ridge(ctx, view, track.mountainFar, horizon + 10, 90, 0.004, shift * 0.4, view.height);
  ridge(ctx, view, track.mountain, horizon + 36, 120, 0.009, shift, view.height);
}

function ridge(ctx, view, color, base, amp, freq, shift, floor) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, floor);
  for (let x = 0; x <= view.width; x += 10) {
    const h = amp * (0.55 + Math.sin((x + shift) * freq) * 0.35 + Math.sin((x + shift) * freq * 0.37 + 2) * 0.25);
    ctx.lineTo(x, base - h);
  }
  ctx.lineTo(view.width, floor);
  ctx.closePath();
  ctx.fill();
}

function drawSegment(ctx, view, track, item) {
  const { near, far, halfNear, halfFar, seg, fog } = item;
  const grass = mixHex(track.grass[seg.index % 2], track.sky[2], fog);
  quad(ctx, grass, 0, far.y, view.width, view.width, near.y);
  const gravelNear = halfNear * 1.55;
  const gravelFar = halfFar * 1.55;
  quad(ctx, mixHex(track.gravel, track.sky[2], fog), far.x - gravelFar, far.y, far.x + gravelFar, near.x + gravelNear, near.y, near.x - gravelNear);
  const rumble = track.rumble[Math.floor(seg.index / 3) % 2];
  const rumbleNear = halfNear * 1.16;
  const rumbleFar = halfFar * 1.16;
  quad(ctx, mixHex(rumble, track.fog, fog), far.x - rumbleFar, far.y, far.x + rumbleFar, near.x + rumbleNear, near.y, near.x - rumbleNear);
  const road = mixHex(track.road[Math.floor(seg.index / 4) % 2], track.sky[2], fog);
  quad(ctx, road, far.x - halfFar, far.y, far.x + halfFar, near.x + halfNear, near.y, near.x - halfNear);
  if (seg.finish) drawCheckers(ctx, track, item, seg.index === 0);
  else if (seg.index % 4 === 0) {
    const lane = mixHex(track.lane, track.fog, fog);
    dash(ctx, lane, item, 0, 0.025);
    dash(ctx, lane, item, -0.92, 0.012);
    dash(ctx, lane, item, 0.92, 0.012);
  }
  if (track.shoulder === 'water' && seg.index % 2 === 0) {
    const band = mixHex('#7fd0c8', track.fog, Math.min(1, fog + 0.15));
    ctx.globalAlpha = 0.35;
    quad(ctx, band, far.x + halfFar * 1.2, far.y, far.x + halfFar * 2.4, near.x + halfNear * 2.4, near.y, near.x + halfNear * 1.2);
    ctx.globalAlpha = 1;
  }
  drawProp(ctx, track, item);
}

function quad(ctx, color, x1, y1, x2, x3, y2, x4) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (x4 === undefined) {
    ctx.rect(0, y1, x2, y2 - y1);
  } else {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y1);
    ctx.lineTo(x3, y2);
    ctx.lineTo(x4, y2);
  }
  ctx.closePath();
  ctx.fill();
}

function dash(ctx, color, item, at, width) {
  const { near, far, halfNear, halfFar } = item;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(far.x + halfFar * (at - width), far.y);
  ctx.lineTo(far.x + halfFar * (at + width), far.y);
  ctx.lineTo(near.x + halfNear * (at + width), near.y);
  ctx.lineTo(near.x + halfNear * (at - width), near.y);
  ctx.closePath();
  ctx.fill();
}

function drawCheckers(ctx, track, item, gantry) {
  const cols = 10;
  for (let c = 0; c < cols; c += 1) {
    const a = -1 + (2 * c) / cols;
    const b = a + 2 / cols;
    const dark = (c + item.seg.index) % 2 === 0;
    dash(ctx, dark ? '#161616' : '#f4f1ea', item, (a + b) / 2, (b - a) / 2);
  }
  if (gantry) drawGantry(ctx, track, item);
}

function hexAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawGantry(ctx, track, item) {
  const { near, halfNear } = item;
  if (halfNear < 8 || item.fog > 0.85) return;
  const left = near.x - halfNear * 1.15;
  const right = near.x + halfNear * 1.15;
  const top = near.y - halfNear * 0.55;
  ctx.fillStyle = mixHex('#1a1412', track.fog, item.fog);
  ctx.fillRect(left, top, Math.max(2, halfNear * 0.04), near.y - top);
  ctx.fillRect(right, top, Math.max(2, halfNear * 0.04), near.y - top);
  const banner = Math.max(8, halfNear * 0.16);
  for (let c = 0; c < 12; c += 1) {
    ctx.fillStyle = (c + item.seg.index) % 2 === 0 ? '#f4f1ea' : '#161616';
    const w = (right - left) / 12;
    ctx.fillRect(left + c * w, top, w + 0.5, banner);
  }
}

function drawProp(ctx, track, item) {
  const dress = item.seg.dress;
  if (!dress || item.halfNear < 4) return;
  if (dress === 'arch') return;
  const side = item.seg.index % 2 === 0 ? -1 : 1;
  const { near, halfNear, fog } = item;
  const x = near.x + side * halfNear * 1.45;
  const y = near.y;
  const h = halfNear * (dress === 'spire' ? 1.1 : dress === 'glass' ? 0.85 : 0.55);
  ctx.save();
  ctx.globalAlpha = 1 - fog * 0.75;
  if (dress === 'spire') {
    ctx.fillStyle = mixHex('#8a4038', track.fog, fog);
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + halfNear * 0.18, y);
    ctx.lineTo(x - halfNear * 0.18, y);
    ctx.closePath();
    ctx.fill();
  } else if (dress === 'tree') {
    ctx.fillStyle = mixHex('#1e3a34', track.fog, fog);
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + halfNear * 0.16, y - h * 0.25);
    ctx.lineTo(x - halfNear * 0.16, y - h * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - halfNear * 0.03, y - h * 0.25, halfNear * 0.06, h * 0.25);
  } else if (dress === 'glass') {
    ctx.fillStyle = mixHex('#d7f4ff', track.fog, fog);
    ctx.globalAlpha = 0.8 * (1 - fog);
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + halfNear * 0.1, y);
    ctx.lineTo(x - halfNear * 0.06, y);
    ctx.closePath();
    ctx.fill();
  } else if (dress === 'lamp') {
    ctx.fillStyle = mixHex('#d8fff6', track.fog, fog);
    ctx.fillRect(x - 1, y - h, Math.max(2, halfNear * 0.03), h);
    ctx.beginPath();
    ctx.arc(x, y - h, Math.max(2, halfNear * 0.06), 0, Math.PI * 2);
    ctx.fill();
  } else if (dress === 'chevron') {
    const dir = item.seg.turn || 1;
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(x - halfNear * 0.08, y - h, halfNear * 0.16, h * 0.72);
    ctx.fillStyle = '#d24a2e';
    ctx.beginPath();
    ctx.moveTo(x + dir * halfNear * 0.02, y - h * 0.62);
    ctx.lineTo(x + dir * halfNear * 0.2, y - h * 0.42);
    ctx.lineTo(x + dir * halfNear * 0.02, y - h * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTraffic(ctx, view, race, span) {
  const byIndex = new Map();
  for (let i = 0; i < span.length; i += 1) byIndex.set(span[i].index, span[i]);
  const cars = [];
  for (let i = 1; i < race.cars.length; i += 1) {
    const car = race.cars[i];
    const count = race.track.segments.length;
    let index = Math.floor(car.z / SEGMENT_LENGTH) % count;
    if (index < 0) index += count;
    const item = byIndex.get(index);
    if (!item || item.fog > 0.92) continue;
    const local = ((car.z % SEGMENT_LENGTH) + SEGMENT_LENGTH) % SEGMENT_LENGTH / SEGMENT_LENGTH;
    const x = item.far.x + (item.near.x - item.far.x) * local + car.x * (item.halfFar + (item.halfNear - item.halfFar) * local);
    const y = item.far.y + (item.near.y - item.far.y) * local;
    const half = item.halfFar + (item.halfNear - item.halfFar) * local;
    const width = Math.max(8, Math.min(view.width * 0.34, half * 0.48));
    cars.push({ car, x, y, width, fog: item.fog, depth: item.n });
  }
  cars.sort((a, b) => b.depth - a.depth);
  for (let i = 0; i < cars.length; i += 1) {
    const sprite = cars[i];
    ctx.save();
    ctx.globalAlpha = 1 - sprite.fog * 0.8;
    ctx.translate(sprite.x, sprite.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, sprite.width * 0.32, sprite.width * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCarSprite(ctx, sprite.car, sprite.width, sprite.car.drift * 0.4);
    ctx.restore();
  }
}

export function roadPixelWidth(view) {
  return view.width;
}

export { ROAD_WIDTH, SEGMENT_LENGTH };
