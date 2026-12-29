const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const input = process.argv[2] || 'docs/index.html';
const offline = !input.startsWith('https://');
const capture = process.env.RECORD_MIX;
const target = offline ? pathToFileURL(path.resolve(input)).href : input;
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--autoplay-policy=user-gesture-required',
    ],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 792, height: 552 },
      deviceScaleFactor: 1,
      offline,
      hasTouch: true,
    });
    const p = await context.newPage();
    p.setDefaultTimeout(35000);
    const errors = [],
      network = [];
    p.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 250));
    });
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (req) => {
      if (/^https?:/.test(req.url())) network.push(req.url());
    });
    await p.addInitScript(
      ({ capture }) => {
        const probe = (window.probe = { events: [], recording: [], states: [] });
        const orig = AudioNode.prototype.connect,
          start = AudioBufferSourceNode.prototype.start;
        AudioNode.prototype.connect = function (dest, ...args) {
          const result = orig.call(this, dest, ...args);
          if (dest === this.context.destination && !probe.master) {
            probe.master = this;
            probe.ctx = this.context;
            probe.ctx.addEventListener('statechange', () => probe.states.push(probe.ctx.state));
            const meter = probe.ctx.createAnalyser();
            meter.fftSize = 8192;
            orig.call(this, meter);
            probe.meter = meter;
            if (capture) {
              const local = probe.ctx.createMediaStreamDestination();
              orig.call(this, local);
              const rec = (probe.rec = new MediaRecorder(local.stream, {
                mimeType: 'audio/webm;codecs=opus',
                audioBitsPerSecond: 160000,
              }));
              rec.ondataavailable = (e) => probe.recording.push(e.data);
              rec.start(320);
            }
          }
          return result;
        };
        AudioBufferSourceNode.prototype.start = function (...a) {
          const b = this.buffer,
            key = this.loop ? 'rain' : b.duration < 2.35 ? 'door' : 'drops';
          const s = {
            key,
            time: this.context.currentTime,
            duration: b.duration,
            offset: a[1] || 0,
            rate: this.playbackRate.value,
          };
          if (this.loop) {
            const pcm = b.getChannelData(0);
            s.jump = Math.abs(pcm[0] - pcm[pcm.length - 1]);
            let min = 1,
              peak = 0;
            const m = Math.floor(b.sampleRate / 20);
            for (let i = 0; i < pcm.length - m; i += m) {
              let sum = 0;
              for (let j = 0; j < m; j++) {
                sum += pcm[i + j] ** 2;
                peak = Math.max(peak, Math.abs(pcm[i + j]));
              }
              min = Math.min(min, Math.sqrt(sum / m));
            }
            s.min = min;
            s.peak = peak;
          }
          probe.events.push(s);
          return start.apply(this, a);
        };
        probe.level = () => {
          const a = new Float32Array(probe.meter.fftSize);
          probe.meter.getFloatTimeDomainData(a);
          return Math.sqrt(a.reduce((m, z) => m + z * z, 0) / a.length);
        };
      },
      { capture: !!capture }
    );
    await p.goto(target, { waitUntil: 'load' });
    await p.waitForFunction(() => document.querySelector('canvas')?.width > 350);
    await p.waitForTimeout(280);
    assert.equal(await p.evaluate(() => window.probe.events.length), 0);
    const tap = () => p.mouse.click(358, 272);
    if (process.env.TOUCH_FIRST) await p.touchscreen.tap(358, 272);
    else await tap();
    await p.waitForFunction(
      () => probe.events.some((x) => x.key === 'door') && probe.events.some((x) => x.key === 'rain')
    );
    await p.waitForTimeout(680);
    await tap();
    await p.waitForFunction(() => probe.events.filter((x) => x.key === 'drops').length >= 2);
    const report = () =>
      p.evaluate(() => ({
        events: probe.events,
        states: probe.states,
        level: probe.level(),
        now: probe.ctx.currentTime,
        ui: [...document.body.children].filter((n) => n.tagName !== 'SCRIPT').map((n) => n.tagName),
      }));
    let r = await report();
    console.log('First interaction and repeated door tap', JSON.stringify(r));
    assert.deepEqual(r.ui, ['CANVAS']);
    assert(r.level > 0.002);
    assert.equal(r.events.filter((x) => x.key === 'door').length, 1);
    assert.equal(r.events.filter((x) => x.key === 'rain').length, 1);
    const rain = r.events.find((x) => x.key === 'rain');
    assert(rain.duration > 30 && rain.min > 0.009 && rain.jump < 0.27 && rain.peak < 0.96);
    const drips = r.events.filter((x) => x.key === 'drops');
    assert.notEqual(drips[0].offset, drips[1].offset);
    await p.waitForTimeout(Math.max(5500, 7250 - r.now * 1000));
    await tap();
    await p.waitForFunction(() => probe.events.filter((x) => x.key === 'door').length === 2);
    if (capture) {
      await p.waitForFunction(
        () => probe.ctx.currentTime > probe.events.find((s) => s.key === 'rain').time + 34.8,
        null,
        { timeout: 55000 }
      );
      const encoded = await p.evaluate(
        () =>
          new Promise((resolve) => {
            probe.rec.onstop = () => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result.split(',')[1]);
              reader.readAsDataURL(new Blob(probe.recording, { type: 'audio/webm' }));
            };
            probe.rec.stop();
          })
      );
      fs.writeFileSync(capture, Buffer.from(encoded, 'base64'));
    }
    await p.keyboard.press('m');
    await p.waitForFunction(() => probe.ctx.state === 'suspended');
    await p.keyboard.press('m');
    await p.waitForFunction(() => probe.ctx.state === 'running' && probe.level() > 0.002);
    const f = await report();
    console.log(
      'Reopened and unmuted',
      f.now,
      f.level,
      f.states,
      'drips',
      f.events.filter((x) => x.key === 'drops').length
    );
    assert.equal(f.events.filter((x) => x.key === 'rain').length, 1);
    assert.equal(f.events.filter((x) => x.key === 'door').length, 2);
    console.log('Network', network, 'errors', errors);
    assert.deepEqual(errors, []);
    assert(network.length <= (offline ? 0 : 1));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
