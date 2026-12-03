/** Engine, skid, and the start lights. Every sample is made in the browser; nothing is fetched. */

export function createAudio() {
  let ctx = null;
  let master = null;
  let engine = null;
  let filter = null;
  let noise = null;
  let noiseGain = null;
  let muted = false;

  function ensure() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    engine.frequency.value = 48;
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    engine.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    engine.start();
    const length = ctx.sampleRate * 1;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 900;
    noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;
    noise.connect(band);
    band.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
  }

  function tone(freq, dur, type, level) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(level, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  return {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.22;
      return muted;
    },
    blip(kind) {
      ensure();
      if (kind === 'red') tone(520, 0.12, 'square', 0.2);
      else if (kind === 'go') tone(880, 0.2, 'square', 0.24);
      else tone(660, 0.08, 'square', 0.12);
    },
    update(car) {
      if (!ctx || !engine || muted) return;
      const speedN = car.speed / car.spec.top;
      const gear = Math.min(5, Math.floor(speedN * 6));
      const within = speedN * 6 - gear;
      const freq = 46 + gear * 18 + within * 36 + car.throttle * 12;
      engine.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
      filter.frequency.setTargetAtTime(380 + speedN * 1400 + car.throttle * 400, ctx.currentTime, 0.08);
      const skid = Math.min(1, Math.max(0, Math.abs(car.drift) - 0.3));
      noiseGain.gain.setTargetAtTime(skid * 0.35, ctx.currentTime, 0.05);
    },
  };
}
