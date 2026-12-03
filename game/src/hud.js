/** Lap, speed, place, and the ridge map. All of it sits in the corners, off the racing line. */

import { KMH } from './scale.js';
import { ordinal } from './util.js';
import { playerPlace } from './race.js';

export function drawHud(ctx, view, race) {
  const player = race.cars[0];
  const lap = Math.min(player.lap, race.laps);
  const place = playerPlace(race);
  drawChip(ctx, 28, 26, 168, 78);
  label(ctx, 44, 48, 'LAP');
  ctx.fillStyle = '#f6efe4';
  ctx.font = '700 34px Arial, Liberation Sans, sans-serif';
  ctx.fillText(`${lap} / ${race.laps}`, 44, 86);

  const speed = Math.round(player.speed * KMH);
  drawChip(ctx, view.width - 196, 26, 168, 78);
  ctx.textAlign = 'right';
  label(ctx, view.width - 44, 48, 'KM/H');
  ctx.fillStyle = '#f6efe4';
  ctx.font = '700 40px Arial, Liberation Sans, sans-serif';
  ctx.fillText(String(speed), view.width - 44, 88);
  ctx.textAlign = 'left';

  drawChip(ctx, 28, 118, 168, 64);
  ctx.fillStyle = '#ffb088';
  ctx.font = '700 28px Arial, Liberation Sans, sans-serif';
  ctx.fillText(ordinal(place), 44, 160);
  ctx.font = '600 13px Arial, Liberation Sans, sans-serif';
  ctx.fillStyle = '#e7c9a4';
  ctx.fillText(`OF ${race.cars.length}`, 44, 176);

  if (race.clock < race.bannerUntil && race.banner) {
    ctx.textAlign = 'center';
    ctx.font = '800 64px Arial, Liberation Sans, sans-serif';
    ctx.fillStyle = 'rgba(20, 12, 10, 0.45)';
    ctx.fillText(race.banner, view.width / 2 + 3, view.height * 0.24 + 3);
    ctx.fillStyle = '#fff6ea';
    ctx.fillText(race.banner, view.width / 2, view.height * 0.24);
    ctx.textAlign = 'left';
  }
  drawMinimap(ctx, view, race);
  drawSpeedStreaks(ctx, view, player);
}

function drawChip(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18, 12, 12, 0.72)';
  round(ctx, x, y, w, h, 14);
  ctx.fill();
}

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, x, y, text) {
  ctx.fillStyle = '#e7c9a4';
  ctx.font = '700 13px Arial, Liberation Sans, sans-serif';
  ctx.fillText(text, x, y);
}

export function drawMinimap(ctx, view, race) {
  const size = Math.max(112, Math.min(150, view.width * 0.12));
  const x = view.width - size - 28;
  const y = view.height - size - 28;
  ctx.fillStyle = 'rgba(18, 12, 12, 0.72)';
  round(ctx, x - 10, y - 10, size + 20, size + 20, 16);
  ctx.fill();
  const segs = race.track.segments;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const pts = mapPoints(segs);
  for (let i = 0; i < pts.length; i += 1) {
    minX = Math.min(minX, pts[i].x);
    maxX = Math.max(maxX, pts[i].x);
    minY = Math.min(minY, pts[i].y);
    maxY = Math.max(maxY, pts[i].y);
  }
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  const scale = (size * 0.82) / span;
  const ox = x + size / 2 - ((minX + maxX) / 2) * scale;
  const oy = y + size / 2 - ((minY + maxY) / 2) * scale;
  ctx.beginPath();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f0d7b4';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let i = 0; i < pts.length; i += 1) {
    const px = ox + pts[i].x * scale;
    const py = oy + pts[i].y * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  const finish = pts[0];
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(ox + finish.x * scale - 3, oy + finish.y * scale - 3, 6, 6);
  for (let i = 0; i < race.cars.length; i += 1) {
    const car = race.cars[i];
    const at = pointAlong(pts, car.z, race.track.length);
    ctx.fillStyle = car.player ? '#ff5a1f' : car.color;
    ctx.beginPath();
    ctx.arc(ox + at.x * scale, oy + at.y * scale, car.player ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function mapPoints(segs) {
  const pts = [];
  let x = 0;
  let y = 0;
  let heading = 0;
  for (let i = 0; i < segs.length; i += 1) {
    pts.push({ x, y });
    heading += segs[i].curve * 0.08;
    x += Math.sin(heading);
    y += Math.cos(heading);
  }
  return pts;
}

function pointAlong(pts, z, length) {
  if (!pts.length) return { x: 0, y: 0 };
  const u = (z / length) * pts.length;
  const i = Math.floor(u) % pts.length;
  const j = (i + 1) % pts.length;
  const t = u - Math.floor(u);
  return {
    x: pts[i].x + (pts[j].x - pts[i].x) * t,
    y: pts[i].y + (pts[j].y - pts[i].y) * t,
  };
}

export function drawSpeedStreaks(ctx, view, player) {
  const speedN = player.speed / player.spec.top;
  if (speedN < 0.45) return;
  ctx.save();
  ctx.globalAlpha = (speedN - 0.45) * 0.35;
  ctx.strokeStyle = '#fff6ea';
  ctx.lineWidth = 2;
  const rows = 8;
  for (let i = 0; i < rows; i += 1) {
    const y = view.height * (0.35 + i * 0.06);
    const len = 30 + speedN * 90;
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(12 + len, y);
    ctx.moveTo(view.width - 12, y + 8);
    ctx.lineTo(view.width - 12 - len, y + 8);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLights(ctx, view, race) {
  const on = race.phase === 'countdown' ? race.light : 0;
  const cx = view.width / 2;
  const y = 36;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.fillStyle = i >= on && race.phase === 'countdown' ? '#2a201c' : '#2a201c';
    if (race.phase === 'countdown' && i < 4 - on) ctx.fillStyle = '#e23b2f';
    if (race.phase !== 'countdown' && race.clock - (race.greenAt ?? 0) < 0.8) ctx.fillStyle = '#3ddc7a';
    ctx.arc(cx - 36 + i * 36, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

