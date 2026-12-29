// Embedded at build time. Decoding AudioBuffers needs no player, fetch, permission dialog or DOM overlay.
import rainMP3 from '../assets/street-rain.mp3';
import dropsMP3 from '../assets/eaves.mp3';
import doorMP3 from '../assets/door-chime.mp3';

function decode(context, encoded) {
  const str = atob(encoded),
    bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
  return new Promise((resolve, reject) => context.decodeAudioData(bytes.buffer, resolve, reject));
}

// Crossfade after decoding, so a browser's handling of the encoder padding cannot put silence at the seam.
function seamless(context, buffer) {
  const n = Math.floor(buffer.sampleRate * 1.87),
    size = buffer.length - n;
  const cycle = context.createBuffer(buffer.numberOfChannels, size, buffer.sampleRate);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = buffer.getChannelData(c),
      out = cycle.getChannelData(c);
    out.set(src.subarray(n));
    for (let i = 0; i < n; i++) {
      const theta = (Math.PI * 0.5 * i) / n;
      out[size - n + i] = src[size + i] * Math.cos(theta) + src[i] * Math.sin(theta);
    }
  }
  return cycle;
}

export function streetSound(surface) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx, master, rain, drips, chime;
  let muted = false,
    quietTimer,
    nextDrop = Infinity,
    prev = -1,
    second = false,
    requested = false;
  let recent = -Infinity;
  function voice(
    buffer,
    volume,
    pan,
    rate = 1,
    at = ctx.currentTime,
    offset = 0,
    duration = buffer.duration
  ) {
    const source = ctx.createBufferSource(),
      level = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    level.gain.value = volume;
    source.connect(level);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      level.connect(p);
      p.connect(master);
    } else level.connect(master);
    source.start(at, offset, duration);
  }
  function enter() {
    if (!chime || ctx.state !== 'running' || muted || document.hidden) return;
    if (requested) {
      requested = false;
      if (performance.now() - recent < 900) voice(chime, 0.536, doorPan);
    }
  }
  let doorPan = 0;
  function setup() {
    ctx = new Audio({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
    // The door is the first, smallest decode, including when it is the first thing tapped.
    decode(ctx, doorMP3)
      .then((buf) => {
        chime = buf;
        enter();
      })
      .catch(() => {});
    decode(ctx, dropsMP3)
      .then((buf) => {
        drips = buf;
        nextDrop = ctx.currentTime + 0.8;
      })
      .catch(() => {});
    decode(ctx, rainMP3)
      .then((buf) => {
        const src = ctx.createBufferSource();
        src.buffer = seamless(ctx, buf);
        src.loop = true;
        rain = ctx.createGain();
        rain.gain.value = 0;
        src.connect(rain);
        rain.connect(master);
        const t = ctx.currentTime;
        rain.gain.setTargetAtTime(0.68, t, 0.25);
        src.start(t);
      })
      .catch(() => {});
    ctx.addEventListener('statechange', enter);
  }
  function fade(on) {
    if (!ctx) return;
    clearTimeout(quietTimer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 0.065 : 0.024);
    if (!on) {
      requested = false;
      quietTimer = setTimeout(() => {
        if ((document.hidden || muted) && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 160);
    }
  }
  function unlock() {
    if (!Audio || document.hidden || muted) return;
    try {
      if (!ctx) setup();
      if (ctx.state !== 'running') ctx.resume().then(enter, () => {});
    } catch {}
  }
  function switchTab() {
    if (!ctx) return;
    if (document.hidden || muted) {
      fade(false);
      return;
    }
    fade(true);
    unlock();
  }
  // Touch and mouse activation differ on mobile Safari and desktop Chromium.
  for (const kind of ['pointerdown', 'pointerup', 'touchend', 'click'])
    surface.addEventListener(kind, unlock, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (e.code === 'KeyM') {
      muted = !muted;
      fade(!muted);
    }
    unlock();
  });
  document.addEventListener('visibilitychange', switchTab);
  window.addEventListener('pagehide', () => {
    if (ctx) {
      requested = false;
      ctx.suspend().catch(() => {});
    }
  });
  window.addEventListener('pageshow', switchTab);
  function bearing(x, z, view) {
    const right = (x - view.x) * Math.cos(view.yaw) - (z - view.z) * Math.sin(view.yaw);
    return Math.max(-0.73, Math.min(0.73, right * 0.117 * Math.sqrt(view.zoom)));
  }
  function door(view) {
    if (muted || !ctx || document.hidden) return;
    requested = true;
    recent = performance.now();
    doorPan = bearing(-1.57, 0.86, view) * 0.76;
    enter();
  }
  function tick(view) {
    if (!ctx || muted || ctx.state !== 'running' || !drips) return;
    const t = ctx.currentTime;
    if (t + 0.066 < nextDrop) return;
    const at = Math.max(t + 0.008, nextDrop);
    const x = -5.46 + Math.random() * 8.24;
    let id = Math.floor(Math.random() * 6);
    if (id === prev) id = (id + 1 + Math.floor(Math.random() * 5)) % 6;
    prev = id;
    const near = Math.min(1.24, 0.67 + 0.31 * Math.sqrt(view.zoom));
    const shelter = (0.8 + 0.2 * Math.cos(view.yaw)) * near;
    const volume = (0.34 + Math.random() * 0.234) * shelter * (second ? 0.62 : 1);
    const rate = 0.817 + Math.random() * 0.272;
    // The six half-second cells contain distinct recorded transients and their own short decays.
    voice(drips, volume, bearing(x, 1.64, view), rate, at, (id * drips.duration) / 6, drips.duration / 6);
    second = !second && Math.random() < 0.182;
    nextDrop = at + (second ? 0.146 + Math.random() * 0.144 : 0.634 + Math.random() ** 1.46 * 1.845);
  }
  return { tick, door };
}
