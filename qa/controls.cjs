require('node:fs').mkdirSync('验证', { recursive: true });
const fs = require('node:fs'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const file = pathToFileURL(path.resolve(process.argv[2] || 'docs/index.html')).href;
const diff = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  try {
    const context = await b.newContext({
      viewport: { width: 1320, height: 920 },
      hasTouch: true,
      offline: true,
      deviceScaleFactor: 1,
    });
    const p = await context.newPage();
    const warnings = [],
      external = [];
    p.on('pageerror', (e) => warnings.push(e.message));
    p.on('console', (e) => {
      if (e.type() === 'error' || e.text().includes('INVALID_')) warnings.push(e.text().slice(0, 360));
    });
    p.on('request', (r) => {
      if (/^https?:/i.test(r.url())) external.push(r.url());
    });
    await p.goto(file);
    const wait = (ms) => p.waitForTimeout(ms);
    const snap = async (key, delay = 750, region = null) => {
      await wait(delay);
      const png = await p.screenshot({ path: '验证/' + key + '.png' });
      return await p.evaluate(
        async ({ data, region }) => {
          const out = document.createElement('canvas'),
            img = new Image();
          img.src = 'data:image/png;base64,' + data;
          await img.decode();
          out.width = 154;
          out.height = 106;
          let ctx = out.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, ...(region || [0, 0, img.width, img.height]), 0, 0, out.width, out.height);
          let pixels = ctx.getImageData(0, 0, out.width, out.height).data;
          return Array.from(
            { length: pixels.length / 4 },
            (_, i) => (pixels[i * 4] + pixels[i * 4 + 1] + pixels[i * 4 + 2]) / 3
          );
        },
        { data: png.toString('base64'), region }
      );
    };
    const check = async () => {
      const result = await p.evaluate(() => {
        const c = document.querySelector('canvas'),
          gl = c.getContext('webgl2');
        return {
          UI: [...document.body.children].map((n) => n.tagName).filter((n) => n !== 'SCRIPT'),
          width: c.width,
          height: c.height,
          gl: gl.getError(),
        };
      });
      assert.deepEqual(result.UI, ['CANVAS']);
      assert.equal(result.gl, 0);
      assert.ok(result.width > 0);
      return result;
    };
    await wait(650);
    console.log('Offline rendering', await check());
    const first = await snap('01_街角', 160);
    assert(Math.max(...first) - Math.min(...first) > 184);
    const region = [554, 409, 77, 85];
    let closed = await snap('02_门面', 325, region);
    await p.mouse.click(596, 454);
    let opened = await snap('03_自动门开启', 1150, region);
    let ready = await snap('04_自动门关闭', 3920, region);
    console.log('door open/returned', diff(closed, opened), diff(closed, ready));
    assert(diff(closed, opened) > 14 && diff(closed, ready) < 7);
    const drag = async (x, y, u, v, button = 'left') => {
      await p.mouse.move(x, y);
      await p.mouse.down({ button });
      await p.mouse.move(u, v, { steps: 5 });
      await p.mouse.up({ button });
    };
    await drag(866, 425, 476, 442);
    const back = await snap('05_店后');
    assert(diff(first, back) > 14);
    await drag(892, 445, 568, 385);
    const alley = await snap('06_侧巷');
    assert(diff(back, alley) > 12);
    await p.mouse.dblclick(673, 319);
    let reset = await snap('07_复位');
    console.log('reset', diff(reset, first));
    assert(diff(reset, first) < 5);
    await p.mouse.move(433, 426);
    await p.mouse.wheel(0, -623);
    const near = await snap('08_雨伞下');
    assert(diff(first, near) > 18);
    await drag(565, 410, 312, 508, 'right');
    let moved = await snap('09_平移');
    assert(diff(moved, near) > 18);
    await p.mouse.dblclick(565, 330);
    await wait(650);
    await p.setViewportSize({ width: 390, height: 844 });
    const phone = await snap('10_竖屏');
    const cdp = await context.newCDPSession(p);
    const touch = (type, points) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: points.map(([x, y], id) => ({ x, y, id: id + 1 })),
      });
    await touch('touchStart', [
      [125, 455],
      [219, 455],
    ]);
    for (let r of [62, 86, 107, 123, 154])
      await touch('touchMove', [
        [172 - r, 455],
        [172 + r, 455],
      ]);
    await touch('touchEnd', []);
    const pinch = await snap('11_双指缩放');
    console.log('pinch', diff(phone, pinch));
    assert(diff(phone, pinch) > 12);
    await touch('touchStart', [[253, 418]]);
    await touch('touchMove', [[227, 432]]);
    await touch('touchMove', [[91, 512]]);
    await touch('touchEnd', []);
    const finger = await snap('12_单指旋转');
    assert(diff(finger, pinch) > 12);
    console.log('touch rendering', await check());
    console.log('errors', warnings, 'external requests', external);
    assert.deepEqual(warnings, []);
    assert.deepEqual(external, []);
    console.log('Verified offline controls, automatic door, framing, mobile gestures and no UI.');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
