/** Rear views. The nose points up the road, so the camera sees tail lamps, wings, and the sail. */

export function drawCarSprite(ctx, car, width, drift) {
  ctx.save();
  ctx.rotate(Math.max(-0.22, Math.min(0.22, drift * 0.16)));
  if (car.model === 'lark') drawLarkRear(ctx, car, width);
  else if (car.model === 'mast') drawMastRear(ctx, car, width);
  else if (car.model === 'bramble') drawBrambleRear(ctx, car, width);
  else drawCinderRear(ctx, car, width);
  ctx.restore();
}

function wheel(ctx, x, y, w, h) {
  ctx.fillStyle = '#14110f';
  round(ctx, x, y, w, h, 3);
  ctx.fillStyle = '#3c3834';
  ctx.fillRect(x + w * 0.38, y + h * 0.15, w * 0.24, h * 0.7);
}

function round(ctx, x, y, w, h, r) {
  const radius = Math.min(Math.abs(r), Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fill();
}

function drawCinderRear(ctx, car, w) {
  const h = w * 0.62;
  wheel(ctx, -w * 0.44, -h * 0.4, w * 0.16, h * 0.32);
  wheel(ctx, w * 0.28, -h * 0.4, w * 0.16, h * 0.32);
  ctx.fillStyle = car.dark;
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, -h * 0.08);
  ctx.lineTo(w * 0.4, -h * 0.08);
  ctx.lineTo(w * 0.28, -h * 0.7);
  ctx.lineTo(-w * 0.28, -h * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, -h * 0.12);
  ctx.lineTo(w * 0.36, -h * 0.12);
  ctx.lineTo(w * 0.24, -h * 0.66);
  ctx.lineTo(-w * 0.24, -h * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = car.glass;
  round(ctx, -w * 0.12, -h * 0.58, w * 0.24, h * 0.16, 3);
  ctx.fillStyle = car.trim;
  ctx.fillRect(-w * 0.2, -h * 0.28, w * 0.08, h * 0.08);
  ctx.fillRect(w * 0.12, -h * 0.28, w * 0.08, h * 0.08);
}

function drawLarkRear(ctx, car, w) {
  const h = w * 0.7;
  wheel(ctx, -w * 0.42, -h * 0.38, w * 0.14, h * 0.28);
  wheel(ctx, w * 0.28, -h * 0.38, w * 0.14, h * 0.28);
  ctx.fillStyle = car.dark;
  round(ctx, -w * 0.34, -h * 0.62, w * 0.68, h * 0.52, 10);
  ctx.fillStyle = car.color;
  round(ctx, -w * 0.3, -h * 0.66, w * 0.6, h * 0.5, 12);
  ctx.fillStyle = car.trim;
  ctx.beginPath();
  ctx.arc(-w * 0.14, -h * 0.28, w * 0.07, 0, Math.PI * 2);
  ctx.arc(w * 0.14, -h * 0.28, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = car.glass;
  round(ctx, -w * 0.14, -h * 0.56, w * 0.28, h * 0.16, 4);
}

function drawMastRear(ctx, car, w) {
  const h = w * 0.95;
  wheel(ctx, -w * 0.28, -h * 0.28, w * 0.12, h * 0.18);
  wheel(ctx, w * 0.16, -h * 0.28, w * 0.12, h * 0.18);
  ctx.fillStyle = car.dark;
  round(ctx, -w * 0.18, -h * 0.48, w * 0.36, h * 0.36, 4);
  ctx.fillStyle = car.color;
  round(ctx, -w * 0.15, -h * 0.52, w * 0.3, h * 0.36, 4);
  ctx.fillStyle = car.trim;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.98);
  ctx.lineTo(w * 0.1, -h * 0.46);
  ctx.lineTo(-w * 0.1, -h * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = car.glass;
  round(ctx, -w * 0.08, -h * 0.46, w * 0.16, h * 0.1, 2);
}

function drawBrambleRear(ctx, car, w) {
  const h = w * 0.68;
  wheel(ctx, -w * 0.52, -h * 0.4, w * 0.16, h * 0.3);
  wheel(ctx, w * 0.36, -h * 0.4, w * 0.16, h * 0.3);
  ctx.fillStyle = car.dark;
  round(ctx, -w * 0.46, -h * 0.5, w * 0.92, h * 0.4, 6);
  ctx.fillStyle = car.color;
  round(ctx, -w * 0.42, -h * 0.54, w * 0.84, h * 0.38, 6);
  ctx.fillStyle = car.dark;
  ctx.fillRect(-w * 0.34, -h * 0.7, w * 0.05, h * 0.18);
  ctx.fillRect(w * 0.29, -h * 0.7, w * 0.05, h * 0.18);
  ctx.fillStyle = car.trim;
  round(ctx, -w * 0.4, -h * 0.76, w * 0.8, h * 0.08, 2);
  ctx.fillStyle = car.glass;
  round(ctx, -w * 0.16, -h * 0.48, w * 0.32, h * 0.12, 2);
}

/** Dust beside the tail when the rear is loose. Origin is the contact patch. */
export function drawDriftSmoke(ctx, car, width) {
  const amount = Math.min(1, Math.abs(car.drift));
  if (amount < 0.28) return;
  ctx.save();
  ctx.globalAlpha = 0.16 + amount * 0.3;
  ctx.fillStyle = '#f0d2b4';
  const side = car.drift >= 0 ? -1 : 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(side * width * (0.28 + i * 0.05), -width * (0.02 + i * 0.04), width * (0.08 + i * 0.02), width * (0.045 + i * 0.012), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
