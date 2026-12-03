/** Projects a world point into the canvas. The road's x is applied by the camera, not the mesh. */

import { CAMERA_HEIGHT, ROAD_WIDTH, SEGMENT_LENGTH } from './scale.js';

export function projectPoint(worldX, worldY, worldZ, camera, view) {
  const dz = worldZ - camera.z;
  if (dz <= camera.depth) return null;
  const scale = camera.depth / dz;
  const lean = (camera.lean ?? 0) * Math.min(1, scale * 420);
  return {
    x: view.width / 2 + scale * (worldX - camera.x) * view.width / 2 + lean,
    y: view.height / 2 - scale * (worldY - camera.y) * view.height / 2,
    scale,
    dz,
  };
}

/**
 * Project every segment from the camera forward. Each entry carries the screen
 * edges of its near and far rims so the road can be painted back to front.
 */
export function projectRoad(track, camera, view) {
  const count = track.segments.length;
  const base = camera.base;
  const percent = camera.percent;
  const bend = 7.4;
  let dx = -track.segments[base].curve * percent * bend;
  let x = 0;
  const span = [];
  let clip = view.height + 8;
  for (let n = 0; n < camera.draw; n += 1) {
    const index = (base + n) % count;
    const seg = track.segments[index];
    const looped = index < base;
    const z1 = (looped ? track.length : 0) + index * SEGMENT_LENGTH;
    const z2 = z1 + SEGMENT_LENGTH;
    const camX1 = camera.x - x;
    const camX2 = camera.x - x - dx;
    let near = projectPoint(0, seg.y1, z1, { ...camera, x: camX1 }, view);
    const far = projectPoint(0, seg.y2, z2, { ...camera, x: camX2 }, view);
    x += dx;
    dx += seg.curve * bend;
    if (!far) continue;
    if (!near) {
      near = {
        x: far.x,
        y: view.height + 30,
        scale: far.scale * 5,
        dz: camera.depth,
      };
    }
    if (far.y >= near.y) continue;
    if (far.y >= clip) continue;
    const halfNear = near.scale * ROAD_WIDTH * view.width / 2;
    const halfFar = far.scale * ROAD_WIDTH * view.width / 2;
    span.push({
      n,
      seg,
      index,
      near,
      far,
      halfNear,
      halfFar,
      fog: Math.min(1, (n / camera.draw) ** 1.15),
    });
    clip = far.y;
  }
  return span;
}

export function cameraFromCar(car, track, view, time) {
  const count = track.segments.length;
  const base = Math.floor(car.z / SEGMENT_LENGTH) % count;
  const safeBase = base < 0 ? base + count : base;
  const percent = ((car.z % SEGMENT_LENGTH) + SEGMENT_LENGTH) % SEGMENT_LENGTH / SEGMENT_LENGTH;
  const seg = track.segments[safeBase];
  const y = seg.y1 + (seg.y2 - seg.y1) * percent;
  const speedN = car.speed / car.spec.top;
  const bob = Math.sin(time * 9 + car.z * 0.002) * (6 + speedN * 16);
  return {
    x: car.x * ROAD_WIDTH,
    y: y + CAMERA_HEIGHT + bob,
    z: car.z,
    depth: 0.92 - speedN * 0.16,
    lean: car.steer * 26 + car.drift * 18,
    base: safeBase,
    percent,
    draw: Math.round(100 + speedN * 10),
    speedN,
  };
}
