/** Three ridge circuits. Pieces expand into segments whose curve and height ease into each other. */

import { SEGMENT_LENGTH } from './scale.js';
import { lerp, smooth } from './util.js';

export const TRACKS = [
  {
    id: 'kiln',
    name: 'Kiln Spine',
    place: 'Red ridge switchbacks',
    sky: ['#1a1028', '#c4543c', '#f2b27a'],
    fog: '#c98468',
    sun: '#ffe1b0',
    mountain: '#6a2e38',
    mountainFar: '#3a2438',
    road: ['#3c342e', '#4e433a'],
    grass: ['#5a2c2e', '#3a2226'],
    gravel: '#7a5a48',
    rumble: ['#f3efe6', '#d24a2e'],
    lane: '#efe6d4',
    shoulder: 'rock',
    pieces: [
      { n: 28, curve: 0, hill: 0, dress: 'arch' },
      { n: 16, curve: 0.35, hill: 280, dress: 'spire' },
      { n: 18, curve: -1.35, hill: 360, dress: 'spire' },
      { n: 16, curve: -2.85, hill: 80, dress: 'chevron' },
      { n: 14, curve: 0.15, hill: -80, dress: 'spire' },
      { n: 18, curve: 2.15, hill: -260, dress: 'chevron' },
      { n: 14, curve: 2.95, hill: 40, dress: 'chevron' },
      { n: 18, curve: -0.45, hill: 320, dress: 'spire' },
      { n: 16, curve: -2.35, hill: 140, dress: 'chevron' },
      { n: 12, curve: 1.15, hill: -40, dress: 'tree' },
      { n: 20, curve: 0.25, hill: -220, dress: 'spire' },
      { n: 16, curve: -1.05, hill: -120, dress: 'tree' },
      { n: 26, curve: 0, hill: -160, dress: 'arch' },
    ],
  },
  {
    id: 'glass',
    name: 'Glass Ribbon',
    place: 'A coastal S over pale water',
    sky: ['#16384a', '#e28a62', '#f6d7a8'],
    fog: '#e7c4a4',
    sun: '#fff1d4',
    mountain: '#1e4d5c',
    mountainFar: '#163844',
    road: ['#4a5148', '#5c6458'],
    grass: ['#1f6a62', '#184e52'],
    gravel: '#c2b49a',
    rumble: ['#f7f1e4', '#e07a3d'],
    lane: '#f3efe4',
    shoulder: 'water',
    pieces: [
      { n: 36, curve: 0, hill: 20, dress: 'arch' },
      { n: 22, curve: 0.85, hill: 40, dress: 'glass' },
      { n: 28, curve: -1.15, hill: -30, dress: 'glass' },
      { n: 24, curve: 1.35, hill: 80, dress: 'glass' },
      { n: 18, curve: 0.4, hill: 20, dress: 'tree' },
      { n: 22, curve: -1.65, hill: -70, dress: 'chevron' },
      { n: 20, curve: -0.7, hill: 30, dress: 'glass' },
      { n: 26, curve: 1.05, hill: -40, dress: 'tree' },
      { n: 18, curve: -0.35, hill: 10, dress: 'glass' },
      { n: 34, curve: 0, hill: -20, dress: 'arch' },
    ],
  },
  {
    id: 'loom',
    name: 'Night Loom',
    place: 'A fast oval cut by a glowing chicane',
    sky: ['#070814', '#241848', '#3a2458'],
    fog: '#1a1630',
    sun: '#ffd1f2',
    mountain: '#120e22',
    mountainFar: '#0a0814',
    road: ['#1c1e2a', '#2a2c3a'],
    grass: ['#10121c', '#181624'],
    gravel: '#2a2438',
    rumble: ['#39f3d0', '#ff3d8a'],
    lane: '#d9fff6',
    shoulder: 'night',
    pieces: [
      { n: 40, curve: 0, hill: 0, dress: 'lamp' },
      { n: 22, curve: 0.7, hill: 30, dress: 'lamp' },
      { n: 16, curve: -1.9, hill: -20, dress: 'chevron' },
      { n: 14, curve: 2.1, hill: 10, dress: 'chevron' },
      { n: 14, curve: -1.7, hill: 0, dress: 'chevron' },
      { n: 36, curve: 0.15, hill: 40, dress: 'lamp' },
      { n: 28, curve: -0.85, hill: -30, dress: 'lamp' },
      { n: 24, curve: -0.45, hill: 10, dress: 'lamp' },
      { n: 30, curve: 0.55, hill: -20, dress: 'lamp' },
      { n: 32, curve: 0, hill: -10, dress: 'arch' },
    ],
  },
];

const BY_ID = new Map(TRACKS.map((track) => [track.id, track]));

export function trackById(id) {
  return BY_ID.get(id) ?? TRACKS[0];
}

export function buildTrack(def) {
  const raw = [];
  let y = 0;
  for (let p = 0; p < def.pieces.length; p += 1) {
    const piece = def.pieces[p];
    const prev = p === 0 ? def.pieces[def.pieces.length - 1].curve : def.pieces[p - 1].curve;
    const next = def.pieces[(p + 1) % def.pieces.length].curve;
    for (let i = 0; i < piece.n; i += 1) {
      const t = piece.n === 1 ? 1 : i / (piece.n - 1);
      let curve;
      if (t < 0.32) curve = lerp(prev, piece.curve, smooth(t / 0.32));
      else if (t > 0.78) curve = lerp(piece.curve, next, smooth((t - 0.78) / 0.22));
      else curve = piece.curve;
      const y1 = y;
      y += piece.hill / piece.n;
      let dress = null;
      if (piece.dress === 'arch' && i === Math.min(2, piece.n - 1)) dress = 'arch';
      else if (piece.dress === 'chevron' && i === 1) dress = 'chevron';
      else if (piece.dress !== 'arch' && piece.dress !== 'chevron' && i % 5 === 2) dress = piece.dress;
      raw.push({
        curve,
        y1,
        y2: y,
        dress,
        turn: Math.sign(piece.curve),
        sharp: Math.abs(piece.curve) >= 1.7,
      });
    }
  }
  const endY = raw.length ? raw[raw.length - 1].y2 : 0;
  const segments = raw.map((seg, index) => {
    const drop1 = (endY * index) / raw.length;
    const drop2 = (endY * (index + 1)) / raw.length;
    return {
      index,
      curve: seg.curve,
      y1: seg.y1 - drop1,
      y2: seg.y2 - drop2,
      dress: seg.dress,
      turn: seg.turn,
      sharp: seg.sharp,
        finish: index < 2,
      warn: false,
    };
  });
  for (let i = 0; i < segments.length; i += 1) {
    let ahead = 0;
    for (let k = 8; k <= 22; k += 1) {
      ahead = Math.max(ahead, Math.abs(segments[(i + k) % segments.length].curve));
    }
    const here = Math.abs(segments[i].curve);
    segments[i].warn = ahead > 1.65 && here < ahead * 0.55;
  }
  return {
    id: def.id,
    name: def.name,
    place: def.place,
    sky: def.sky,
    fog: def.fog,
    sun: def.sun,
    mountain: def.mountain,
    mountainFar: def.mountainFar,
    road: def.road,
    grass: def.grass,
    gravel: def.gravel,
    rumble: def.rumble,
    lane: def.lane,
    shoulder: def.shoulder,
    segments,
    length: segments.length * SEGMENT_LENGTH,
  };
}

export function segmentAt(track, z) {
  const n = track.segments.length;
  let i = Math.floor(z / SEGMENT_LENGTH) % n;
  if (i < 0) i += n;
  return track.segments[i];
}

export function roadHeight(track, z) {
  const seg = segmentAt(track, z);
  const t = (z - seg.index * SEGMENT_LENGTH) / SEGMENT_LENGTH;
  const local = ((z % SEGMENT_LENGTH) + SEGMENT_LENGTH) % SEGMENT_LENGTH;
  const u = local / SEGMENT_LENGTH;
  return lerp(seg.y1, seg.y2, u);
}
