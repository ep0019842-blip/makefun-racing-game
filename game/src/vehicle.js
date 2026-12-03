/** One car's speed, slide, and drift for a single tick. x is in half-road widths. */

import { clamp, lerp } from './util.js';

export function makeVehicle(spec, extras) {
  return {
    spec,
    name: extras.name,
    model: spec.model,
    color: spec.color,
    dark: spec.dark,
    glass: spec.glass,
    trim: spec.trim,
    player: Boolean(extras.player),
    x: extras.x ?? 0,
    z: extras.z ?? 0,
    travel: extras.z ?? 0,
    speed: 0,
    lat: 0,
    drift: 0,
    steer: 0,
    throttle: 0,
    brake: 0,
    lap: 1,
    done: false,
    time: null,
    lapStart: 0,
    bestLap: null,
    lastLap: null,
  };
}

/** Speed a car can still steer through a corner of this curve. */
export function cornerLimit(curve, spec) {
  const c = Math.abs(curve);
  if (c < 0.18) return spec.top;
  const hold = spec.steerHigh * 0.92;
  const v = Math.sqrt(hold / (c * spec.centri));
  return clamp(v, spec.top * 0.3, spec.top);
}

export function stepVehicle(car, input, segment, dt) {
  const spec = car.spec;
  const steer = clamp(input.steer ?? 0, -1, 1);
  const braking = Boolean(input.brake);
  const throttle = Boolean(input.throttle) && !braking;
  const hand = Boolean(input.handbrake);
  const off = Math.abs(car.x) > 1.04;

  let accel = (throttle ? spec.accel : 0) - (braking ? spec.brake : 0);
  accel -= spec.drag * car.speed * car.speed + spec.roll * car.speed;
  if (off) accel -= spec.offroad * car.speed;
  if (input.bog) accel *= 0.45;
  if (input.launch) accel += spec.accel * 0.35;
  car.speed = Math.max(0, Math.min(spec.top, car.speed + accel * dt));

  const speedN = spec.top > 0 ? car.speed / spec.top : 0;
  const authority = lerp(spec.steerLow, spec.steerHigh, speedN);
  let grip = spec.grip;
  if (off) grip *= 0.48;
  if (hand) grip *= 0.38;
  else if (braking && Math.abs(steer) > 0.12) grip *= 0.72;

  const command = steer * authority;
  const follow = clamp(grip * dt * 5.5, 0, 1);
  car.lat = lerp(car.lat, command, follow);
  const push = segment.curve * car.speed * car.speed * spec.centri * (off ? 1.4 : 1);
  car.x = clamp(car.x + (car.lat - push) * dt, -2.5, 2.5);

  const slip = (command - car.lat) * 0.55 + push * (hand ? 1.4 : 0.85) * spec.driftGain;
  car.drift = clamp(lerp(car.drift, slip, clamp(dt * 6, 0, 1)), -1.35, 1.35);
  if (Math.abs(car.drift) > 0.32) {
    car.speed = Math.max(0, car.speed - spec.top * spec.driftCost * (Math.abs(car.drift) - 0.32) * dt);
  }

  car.z += car.speed * dt;
  car.travel += car.speed * dt;
  car.steer = steer;
  car.throttle = throttle ? 1 : 0;
  car.brake = braking ? 1 : 0;
}

export function separateCars(cars, trackLength) {
  for (let i = 0; i < cars.length; i += 1) {
    for (let j = i + 1; j < cars.length; j += 1) {
      const a = cars[i];
      const b = cars[j];
      let dz = a.z - b.z;
      if (dz > trackLength / 2) dz -= trackLength;
      if (dz < -trackLength / 2) dz += trackLength;
      if (Math.abs(dz) > 260) continue;
      const dx = a.x - b.x;
      if (Math.abs(dx) > 0.42) continue;
      const sign = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
      const push = (0.42 - Math.abs(dx)) * 0.28;
      a.x = clamp(a.x + sign * push, -2.2, 2.2);
      b.x = clamp(b.x - sign * push, -2.2, 2.2);
      const ahead = dz >= 0 ? a : b;
      const behind = dz >= 0 ? b : a;
      if (Math.abs(dz) < 130 && Math.abs(dx) < 0.28 && behind.speed > ahead.speed) {
        behind.speed = ahead.speed + (behind.speed - ahead.speed) * 0.55;
      }
    }
  }
}
