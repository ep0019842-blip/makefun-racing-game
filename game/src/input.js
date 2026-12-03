/** Keyboard and mouse. Keys win when they are down; the mouse steers from the middle of the screen. */

import { clamp } from './util.js';

export function createInput(canvas) {
  const keys = new Set();
  let pointerX = 0;
  let left = false;
  let right = false;
  const clicks = [];

  function keyOf(event) {
    return event.key.toLowerCase();
  }

  window.addEventListener('keydown', (event) => {
    keys.add(keyOf(event));
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(keyOf(event))) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyOf(event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 2) right = true;
    else left = true;
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, button: event.button });
  });
  canvas.addEventListener('pointerup', (event) => {
    if (event.button === 2) right = false;
    else left = false;
  });
  canvas.addEventListener('pointerleave', () => {
    left = false;
    right = false;
    pointerX = 0;
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    pointerX = Math.abs(nx) < 0.04 ? 0 : clamp(nx * 2.1, -1, 1);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    snapshot() {
      const leftKey = keys.has('arrowleft') || keys.has('a');
      const rightKey = keys.has('arrowright') || keys.has('d');
      const keySteer = (rightKey ? 1 : 0) - (leftKey ? 1 : 0);
      const steer = keySteer !== 0 ? keySteer : pointerX;
      const throttle = keys.has('arrowup') || keys.has('w') || left;
      const brake = keys.has('arrowdown') || keys.has('s') || right;
      return {
        steer: clamp(steer, -1, 1),
        throttle,
        brake,
        handbrake: keys.has(' '),
        pausePressed: keys.has('escape'),
        restart: keys.has('r'),
        confirm: keys.has('enter'),
      };
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    held(name) {
      return keys.has(name);
    },
  };
}
