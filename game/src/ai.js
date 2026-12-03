/** Opponents brake for the corner they will reach, and nudge off a car sitting on their nose. */

import { SEGMENT_LENGTH } from './scale.js';
import { segmentAt } from './tracks.js';
import { cornerLimit } from './vehicle.js';
import { clamp } from './util.js';

export const DRIVERS = [
  { name: 'Sera Voss', pace: 0.985, look: 14, nerve: 1.02 },
  { name: 'Nilo Quent', pace: 0.972, look: 16, nerve: 0.98 },
  { name: 'Brin Hale', pace: 0.99, look: 17, nerve: 1.03 },
  { name: 'Od Maas', pace: 0.968, look: 13, nerve: 0.97 },
  { name: 'Pell Wicker', pace: 0.978, look: 15, nerve: 1 },
];

export function driveOpponent(car, track, cars, driver) {
  const look = SEGMENT_LENGTH * driver.look;
  const ahead = segmentAt(track, car.z + look);
  const sooner = segmentAt(track, car.z + look * 0.45);
  const limit = Math.min(
    cornerLimit(ahead.curve, car.spec),
    cornerLimit(sooner.curve, car.spec) * 1.08,
  ) * driver.pace * driver.nerve;
  const pace = packPace(driver, car, cars);
  const target = limit * (pace / driver.pace);
  const brake = car.speed > target * 1.05;
  const throttle = !brake && car.speed < target * 0.99;
  const turn = ahead.curve || sooner.curve;
  let aim = Math.sign(turn) * Math.min(0.62, Math.abs(turn) * 0.2);
  aim += avoidNeighbor(car, cars, track.length);
  const steer = clamp((aim - car.x) * 1.85, -1, 1);
  return { steer, throttle, brake, handbrake: false, bog: false, launch: false };
}

function packPace(driver, car, cars) {
  let leader = 0;
  for (let i = 0; i < cars.length; i += 1) leader = Math.max(leader, cars[i].travel);
  const behind = (leader - car.travel) / SEGMENT_LENGTH;
  let pace = driver.pace;
  if (behind > 16) pace += 0.045;
  else if (behind > 8) pace += 0.02;
  if (behind < 1.5 && !car.player) pace -= 0.03;
  return clamp(pace, 0.9, 1.04);
}

function avoidNeighbor(car, cars, trackLength) {
  let nudge = 0;
  for (let i = 0; i < cars.length; i += 1) {
    const other = cars[i];
    if (other === car) continue;
    let dz = other.z - car.z;
    if (dz > trackLength / 2) dz -= trackLength;
    if (dz < -trackLength / 2) dz += trackLength;
    if (dz < 40 || dz > 520) continue;
    const dx = other.x - car.x;
    if (Math.abs(dx) > 0.55) continue;
    nudge += dx === 0 ? 0.25 : -Math.sign(dx) * 0.28;
  }
  return clamp(nudge, -0.45, 0.45);
}
