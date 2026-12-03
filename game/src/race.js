/** A race: grid, lights, laps, and the order on the road. */

import { DRIVERS, driveOpponent } from './ai.js';
import { carById, liveryVariant } from './cars.js';
import { LAPS, SEGMENT_LENGTH } from './scale.js';
import { buildTrack, segmentAt, trackById } from './tracks.js';
import { wrap } from './util.js';
import { makeVehicle, separateCars, stepVehicle } from './vehicle.js';

const GRID = [
  { x: -0.32, row: 1 },
  { x: 0.32, row: 1 },
  { x: -0.32, row: 0 },
  { x: 0.32, row: 0 },
  { x: -0.32, row: 2 },
  { x: 0.32, row: 2 },
];

const RIVAL_CARS = ['lark', 'mast', 'bramble', 'cinder', 'lark'];

export function createRace(trackId, carId) {
  const track = buildTrack(trackById(trackId));
  const playerSpec = carById(carId);
  const cars = [];
  for (let i = 0; i < GRID.length; i += 1) {
    const spot = GRID[i];
    const z = (9.2 - spot.row * 2.8) * SEGMENT_LENGTH;
    if (i === 0) {
      cars.push(makeVehicle(playerSpec, { name: 'You', player: true, x: spot.x, z }));
    } else {
      const rival = RIVAL_CARS[i - 1];
      const spec = liveryVariant(carById(rival), i);
      const driver = DRIVERS[i - 1];
      cars.push(makeVehicle(spec, { name: driver.name, player: false, x: spot.x, z }));
      cars[i].driver = driver;
    }
  }
  return {
    track,
    cars,
    laps: LAPS,
    phase: 'countdown',
    light: 3,
    lightTime: 0,
    clock: 0,
    banner: 'HOLD',
    bannerUntil: 1.6,
    bog: false,
    launchUntil: 0,
    greenAt: null,
    bestLap: null,
    paused: false,
  };
}

export function stepRace(race, playerInput, dt) {
  if (race.paused || race.phase === 'done') return race;
  race.clock += dt;
  if (race.phase === 'countdown') {
    stepCountdown(race, playerInput, dt);
    return race;
  }
  const racing = race.phase === 'racing' || race.phase === 'finished';
  if (!racing) return race;
  for (let i = 0; i < race.cars.length; i += 1) {
    const car = race.cars[i];
    if (car.done && race.phase === 'finished') {
      car.speed = Math.max(0, car.speed - 900 * dt);
      car.travel += car.speed * dt;
      car.z = wrap(car.travel, race.track.length);
      continue;
    }
    const segment = segmentAt(race.track, car.z);
    const input = car.player ? playerInputFor(race, playerInput) : driveOpponent(car, race.track, race.cars, car.driver);
    const before = car.travel;
    stepVehicle(car, input, segment, dt);
    car.z = wrap(car.travel, race.track.length);
    noteLap(race, car, before);
  }
  separateCars(race.cars, race.track.length);
  for (let i = 0; i < race.cars.length; i += 1) {
    race.cars[i].z = wrap(race.cars[i].travel, race.track.length);
  }
  const player = race.cars[0];
  if (player.done && race.phase === 'racing') {
    race.phase = 'finished';
    race.banner = 'FINISH';
    race.bannerUntil = race.clock + 2.4;
  }
  return race;
}

function stepCountdown(race, playerInput, dt) {
  if (playerInput.throttle) race.bog = true;
  race.lightTime += dt;
  const step = 0.78;
  const next = 3 - Math.floor(race.lightTime / step);
  if (next !== race.light) {
    race.light = next;
    race.banner = next > 0 ? String(next) : 'GO';
    race.bannerUntil = race.clock + 0.7;
    if (next <= 0) {
      race.phase = 'racing';
      race.greenAt = race.clock;
      race.launchUntil = race.bog ? 0 : race.clock + 0.15;
      for (let i = 0; i < race.cars.length; i += 1) race.cars[i].lapStart = race.clock;
    }
  }
}

function playerInputFor(race, input) {
  const launched = !race.bog && input.throttle && race.clock < (race.launchUntil ?? 0) + 0.42 && race.greenAt !== null && race.clock - race.greenAt < 0.42;
  return {
    steer: input.steer,
    throttle: input.throttle,
    brake: input.brake,
    handbrake: input.handbrake,
    bog: race.bog && race.clock - (race.greenAt ?? race.clock) < 0.7,
    launch: launched,
  };
}

function noteLap(race, car, before) {
  const length = race.track.length;
  const prevLap = Math.floor(before / length);
  const lap = Math.floor(car.travel / length);
  car.lap = lap + 1;
  if (lap === prevLap) return;
  const split = race.clock - car.lapStart;
  car.lapStart = race.clock;
  if (prevLap >= 1 && split > 1) {
    car.lastLap = split;
    if (car.bestLap === null || split < car.bestLap) car.bestLap = split;
    if (car.player && (race.bestLap === null || split < race.bestLap)) race.bestLap = split;
  }
  if (car.player && lap > 0 && lap < race.laps) {
    race.banner = `LAP ${lap + 1}`;
    race.bannerUntil = race.clock + 1.25;
  }
  if (lap >= race.laps && !car.done) {
    car.done = true;
    car.time = race.clock;
  }
}

export function standings(race) {
  const order = race.cars.map((car, index) => index);
  order.sort((a, b) => race.cars[b].travel - race.cars[a].travel);
  return order;
}

export function playerPlace(race) {
  const order = standings(race);
  return order.indexOf(0);
}
