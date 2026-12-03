/** Posed frames of the real race for the three or four screenshots. Same renderer, fixed places. */

import { createRace } from './race.js';
import { SEGMENT_LENGTH } from './scale.js';
import { wrap } from './util.js';

export function stageShot(name) {
  if (name === 'start') return stageStart();
  if (name === 'play') return stagePlay();
  if (name === 'finish') return stageFinish();
  return stageCover();
}

function stageCover() {
  const race = createRace('kiln', 'cinder');
  const length = race.track.length;
  const z = 148 * SEGMENT_LENGTH;
  place(race, 0, length + z, z, -0.48, 1540, -0.9, -0.95);
  place(race, 2, length + 162 * SEGMENT_LENGTH, 162 * SEGMENT_LENGTH, -0.05, 1600, -0.4, 0.2);
  place(race, 3, length + 174 * SEGMENT_LENGTH, 174 * SEGMENT_LENGTH, 0.42, 1680, 0.25, 0);
  place(race, 1, length + 134 * SEGMENT_LENGTH, 134 * SEGMENT_LENGTH, 0.2, 1480, 0.1, 0);
  place(race, 4, length + 118 * SEGMENT_LENGTH, 118 * SEGMENT_LENGTH, -0.35, 1700, 0, 0);
  place(race, 5, 24 * SEGMENT_LENGTH, 24 * SEGMENT_LENGTH, 0.15, 1760, 0, 0);
  race.phase = 'racing';
  race.light = 0;
  race.clock = 62;
  race.banner = '';
  race.bannerUntil = 0;
  race.greenAt = 0;
  return { screen: 'race', race, trackId: 'kiln', carId: 'cinder' };
}

function stageStart() {
  const race = createRace('loom', 'lark');
  race.phase = 'racing';
  race.light = 0;
  race.clock = 0.28;
  race.greenAt = 0.02;
  race.banner = 'GO';
  race.bannerUntil = 1.2;
  race.cars.forEach((car, index) => {
    car.speed = 420 + index * 30;
    car.throttle = 1;
  });
  return { screen: 'race', race, trackId: 'loom', carId: 'lark' };
}

function stagePlay() {
  const race = createRace('glass', 'mast');
  const length = race.track.length;
  const z = 66 * SEGMENT_LENGTH;
  place(race, 0, z, z, -0.28, 2360, -0.55, -0.55);
  place(race, 2, z + 16 * SEGMENT_LENGTH, z + 16 * SEGMENT_LENGTH, 0.34, 2280, 0.3, 0.1);
  place(race, 3, z + 10 * SEGMENT_LENGTH, z + 10 * SEGMENT_LENGTH, -0.48, 2300, -0.2, 0);
  place(race, 1, z - 7 * SEGMENT_LENGTH, wrap(z - 7 * SEGMENT_LENGTH, length), 0.2, 2200, 0, 0);
  place(race, 4, z + 26 * SEGMENT_LENGTH, z + 26 * SEGMENT_LENGTH, 0.05, 2340, 0.4, 0);
  place(race, 5, z - 18 * SEGMENT_LENGTH, wrap(z - 18 * SEGMENT_LENGTH, length), -0.2, 2100, 0, 0);
  race.phase = 'racing';
  race.light = 0;
  race.clock = 28;
  race.banner = '';
  race.bannerUntil = 0;
  race.greenAt = 0;
  return { screen: 'race', race, trackId: 'glass', carId: 'mast' };
}

function stageFinish() {
  const race = createRace('kiln', 'bramble');
  const length = race.track.length;
  const z = length - 14 * SEGMENT_LENGTH;
  const travel = 3 * length - 14 * SEGMENT_LENGTH;
  place(race, 0, travel, z, 0.02, 2280, 0.04, 0.08);
  place(race, 2, travel - 10 * SEGMENT_LENGTH, wrap(z - 10 * SEGMENT_LENGTH, length), -0.42, 2100, 0, 0);
  place(race, 3, travel - 16 * SEGMENT_LENGTH, wrap(z - 16 * SEGMENT_LENGTH, length), 0.36, 2040, 0, 0);
  place(race, 1, travel - 22 * SEGMENT_LENGTH, wrap(z - 22 * SEGMENT_LENGTH, length), 0.1, 1980, 0, 0);
  race.phase = 'racing';
  race.light = 0;
  race.clock = 96;
  race.banner = 'FINISH';
  race.bannerUntil = 200;
  race.greenAt = 0;
  race.cars[0].lap = 3;
  return { screen: 'race', race, trackId: 'kiln', carId: 'bramble' };
}

function place(race, index, travel, z, x, speed, steer, drift) {
  const car = race.cars[index];
  const length = race.track.length;
  car.travel = travel;
  car.z = wrap(z, length);
  car.x = x;
  car.speed = speed;
  car.steer = steer;
  car.drift = drift;
  car.throttle = speed > 400 ? 1 : 0;
  car.lap = Math.floor(travel / length) + 1;
}
