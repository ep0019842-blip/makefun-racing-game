/** Title, pause, and the result sheet. Hit rectangles are in canvas pixels for the mouse. */

import { CARS } from './cars.js';
import { TRACKS } from './tracks.js';
import { formatTime, ordinal } from './util.js';
import { standings } from './race.js';

export function drawTitle(ctx, view, game) {
  const hits = [];
  ctx.fillStyle = 'rgba(16, 10, 12, 0.55)';
  round(ctx, 36, 36, Math.min(460, view.width - 72), view.height - 72, 22);
  ctx.fill();
  ctx.fillStyle = '#ff5a1f';
  ctx.font = '700 14px Arial, Liberation Sans, sans-serif';
  ctx.fillText('RIDGE GRAND PRIX', 60, 72);
  ctx.fillStyle = '#f6efe4';
  ctx.font = '800 52px Arial, Liberation Sans, sans-serif';
  ctx.fillText('CINDERLINE', 60, 124);
  ctx.fillStyle = '#e7c9a4';
  ctx.font = '600 16px Arial, Liberation Sans, sans-serif';
  ctx.fillText('Brake before the ridge turns. The tail will tell you if you did not.', 60, 156);

  ctx.font = '700 13px Arial, Liberation Sans, sans-serif';
  ctx.fillStyle = '#e7c9a4';
  ctx.fillText('TRACK', 60, 196);
  TRACKS.forEach((track, index) => {
    const x = 60;
    const y = 210 + index * 62;
    const on = game.trackId === track.id;
    ctx.fillStyle = on ? '#ff5a1f' : 'rgba(246, 239, 228, 0.12)';
    round(ctx, x, y, 280, 52, 12);
    ctx.fill();
    ctx.fillStyle = on ? '#1a100e' : '#f6efe4';
    ctx.font = '700 18px Arial, Liberation Sans, sans-serif';
    ctx.fillText(track.name, x + 14, y + 24);
    ctx.font = '600 12px Arial, Liberation Sans, sans-serif';
    ctx.fillText(track.place, x + 14, y + 42);
    hits.push({ id: `track:${track.id}`, x, y, w: 280, h: 52 });
  });

  ctx.fillStyle = '#e7c9a4';
  ctx.font = '700 13px Arial, Liberation Sans, sans-serif';
  ctx.fillText('CAR', 360, 196);
  CARS.forEach((car, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 360 + col * 150;
    const y = 210 + row * 78;
    const on = game.carId === car.id;
    ctx.fillStyle = on ? car.color : 'rgba(246, 239, 228, 0.12)';
    round(ctx, x, y, 140, 68, 12);
    ctx.fill();
    ctx.fillStyle = on ? '#1a100e' : '#f6efe4';
    ctx.font = '700 16px Arial, Liberation Sans, sans-serif';
    ctx.fillText(car.name, x + 12, y + 28);
    ctx.font = '600 11px Arial, Liberation Sans, sans-serif';
    wrapText(ctx, car.blurb, x + 12, y + 46, 116, 12);
    hits.push({ id: `car:${car.id}`, x, y, w: 140, h: 68 });
  });

  const drive = { x: 60, y: view.height - 128, w: 220, h: 56 };
  ctx.fillStyle = '#ff5a1f';
  round(ctx, drive.x, drive.y, drive.w, drive.h, 14);
  ctx.fill();
  ctx.fillStyle = '#1a100e';
  ctx.font = '800 22px Arial, Liberation Sans, sans-serif';
  ctx.fillText('DRIVE', drive.x + 64, drive.y + 36);
  hits.push({ id: 'drive', ...drive });

  ctx.fillStyle = '#f6efe4';
  ctx.font = '600 13px Arial, Liberation Sans, sans-serif';
  ctx.fillText('A D or mouse steers. W or left button is throttle. S brakes. Space loosens the tail.', 60, view.height - 52);
  return hits;
}

export function drawResult(ctx, view, race) {
  const hits = [];
  const panelW = Math.min(440, view.width - 48);
  const x = view.width - panelW - 24;
  const y = 24;
  ctx.fillStyle = 'rgba(16, 10, 12, 0.78)';
  round(ctx, x, y, panelW, view.height - 48, 18);
  ctx.fill();
  ctx.fillStyle = '#ff5a1f';
  ctx.font = '700 13px Arial, Liberation Sans, sans-serif';
  ctx.fillText(race.track.name.toUpperCase(), x + 24, y + 36);
  ctx.fillStyle = '#f6efe4';
  ctx.font = '800 36px Arial, Liberation Sans, sans-serif';
  ctx.fillText('FINISH', x + 24, y + 78);
  const order = standings(race);
  order.forEach((index, place) => {
    const car = race.cars[index];
    const row = y + 110 + place * 42;
    ctx.fillStyle = car.player ? '#ff5a1f' : '#f6efe4';
    ctx.font = '700 16px Arial, Liberation Sans, sans-serif';
    ctx.fillText(`${ordinal(place)}  ${car.name}`, x + 24, row);
    ctx.textAlign = 'right';
    ctx.fillText(car.time === null ? 'RUNNING' : formatTime(car.time), x + panelW - 24, row);
    ctx.textAlign = 'left';
  });
  const again = { x: x + 24, y: y + view.height - 150, w: 180, h: 48 };
  ctx.fillStyle = '#ff5a1f';
  round(ctx, again.x, again.y, again.w, again.h, 12);
  ctx.fill();
  ctx.fillStyle = '#1a100e';
  ctx.font = '800 18px Arial, Liberation Sans, sans-serif';
  ctx.fillText('AGAIN', again.x + 52, again.y + 30);
  hits.push({ id: 'again', ...again });
  const title = { x: again.x + 196, y: again.y, w: 140, h: 48 };
  ctx.fillStyle = 'rgba(246,239,228,0.14)';
  round(ctx, title.x, title.y, title.w, title.h, 12);
  ctx.fill();
  ctx.fillStyle = '#f6efe4';
  ctx.fillText('TRACKS', title.x + 28, title.y + 30);
  hits.push({ id: 'title', ...title });
  return hits;
}

export function drawPause(ctx, view) {
  ctx.fillStyle = 'rgba(10, 8, 10, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6efe4';
  ctx.font = '800 42px Arial, Liberation Sans, sans-serif';
  ctx.fillText('PAUSED', view.width / 2, view.height / 2);
  ctx.font = '600 16px Arial, Liberation Sans, sans-serif';
  ctx.fillText('Esc returns to the ridge list. R restarts this grid.', view.width / 2, view.height / 2 + 32);
  ctx.textAlign = 'left';
}

export function pickHit(hits, x, y) {
  for (let i = 0; i < hits.length; i += 1) {
    const hit = hits[i];
    if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) return hit.id;
  }
  return null;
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

function wrapText(ctx, text, x, y, max, line) {
  const words = text.split(' ');
  let row = '';
  let yy = y;
  for (let i = 0; i < words.length; i += 1) {
    const trial = row ? `${row} ${words[i]}` : words[i];
    if (ctx.measureText(trial).width > max && row) {
      ctx.fillText(row, x, yy);
      row = words[i];
      yy += line;
    } else row = trial;
  }
  if (row) ctx.fillText(row, x, yy);
}
