/** The four Cinderline cars. Handling numbers are in world units; silhouettes live in drawcar.js. */

export const CARS = [
  {
    id: 'cinder',
    name: 'Cinder',
    blurb: 'Snaps off the line and hangs the tail out',
    accel: 1760,
    brake: 2500,
    drag: 0.000082,
    roll: 0.2,
    top: 3180,
    steerLow: 2.55,
    steerHigh: 1.12,
    centri: 2.5e-7,
    grip: 0.76,
    driftGain: 1.65,
    driftCost: 0.34,
    offroad: 2.1,
    model: 'cinder',
    color: '#ff5a1f',
    dark: '#8c2c10',
    glass: '#ffe0cc',
    trim: '#ffd166',
  },
  {
    id: 'lark',
    name: 'Lark',
    blurb: 'Even manners, the car that forgives a late apex',
    accel: 1480,
    brake: 2550,
    drag: 0.000086,
    roll: 0.2,
    top: 2980,
    steerLow: 2.4,
    steerHigh: 1.18,
    centri: 2.4e-7,
    grip: 1,
    driftGain: 0.85,
    driftCost: 0.4,
    offroad: 1.9,
    model: 'lark',
    color: '#2ec4b6',
    dark: '#0e5c56',
    glass: '#d9fff8',
    trim: '#f4f1ea',
  },
  {
    id: 'mast',
    name: 'Mast',
    blurb: 'Tall sail, huge grip, gives up the straight',
    accel: 1320,
    brake: 2720,
    drag: 0.0001,
    roll: 0.22,
    top: 2780,
    steerLow: 2.65,
    steerHigh: 1.26,
    centri: 2.2e-7,
    grip: 1.12,
    driftGain: 0.45,
    driftCost: 0.55,
    offroad: 1.7,
    model: 'mast',
    color: '#f4efe4',
    dark: '#8a8172',
    glass: '#9fd7ff',
    trim: '#1c2430',
  },
  {
    id: 'bramble',
    name: 'Bramble',
    blurb: 'Heavy haunches and a long stop from a higher top',
    accel: 1120,
    brake: 2050,
    drag: 0.00006,
    roll: 0.16,
    top: 3380,
    steerLow: 2.1,
    steerHigh: 1.06,
    centri: 2.62e-7,
    grip: 0.9,
    driftGain: 0.7,
    driftCost: 0.22,
    offroad: 2.4,
    model: 'bramble',
    color: '#7d9a4e',
    dark: '#2d3b1c',
    glass: '#e7f2c8',
    trim: '#e8d7a2',
  },
];

const BY_ID = new Map(CARS.map((car) => [car.id, car]));

export function carById(id) {
  return BY_ID.get(id) ?? CARS[0];
}

/** A second livery so two cars of one shape still read apart. */
export function liveryVariant(spec, salt) {
  if (!salt) return spec;
  const swaps = {
    cinder: { color: '#ffd1a8', dark: '#a14b2a', trim: '#ff5a1f' },
    lark: { color: '#f2d15a', dark: '#8a6410', trim: '#1b3a4a' },
    mast: { color: '#3d4c7a', dark: '#141824', glass: '#d5dcff', trim: '#f4efe4' },
    bramble: { color: '#c4493a', dark: '#4a1612', trim: '#f2e2c4' },
  };
  return { ...spec, ...(swaps[spec.model] ?? {}) };
}
