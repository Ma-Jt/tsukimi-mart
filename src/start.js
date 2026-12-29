import * as T from 'three';
import { streetSound } from './sound.js';
import { pi, tau, sin, cos, rand, range, V, bake, flares, shadeMap } from './model.js';
import { base, walkMap, streetMap, groundGeo } from './ground.js';
import { shop } from './shop.js';
import { modelVS, modelFS, groundVS, groundFS, quadVS, blurFS, finalFS } from './shaders.js';
import { details } from './details.js';
import { weather } from './weather.js';

const canvas = document.querySelector('canvas');
const sound = streetSound(canvas);
const renderer = new T.WebGLRenderer({
  canvas,
  alpha: false,
  antialias: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: false,
});
renderer.info.autoReset = false;
const city = new T.Scene(),
  fx = new T.Scene(),
  plane = new T.Group(),
  stage = new T.Group();
const camera = new T.PerspectiveCamera(18, 1, 0.58, 215),
  mirrored = new T.PerspectiveCamera();
city.add(plane, stage);
const time = { value: 0 },
  mirrorProj = { value: new T.Matrix4() };
const uni = (v) => ({ value: v });
function mat(vertexShader, fragmentShader, uniforms, opts = {}) {
  return new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...opts });
}
const leftDoor = uni(0),
  rightDoor = uni(0),
  still = uni(0);
let requestedUntil = -1,
  aperture = 0;
base();
shop();
details();
bake((o, g) => {
  const material = mat(
    modelVS,
    modelFS,
    {
      skin: uni(o.skin || null),
      opacity: uni(o.alpha),
      travel: o.mode === 'leftDoor' ? leftDoor : o.mode === 'rightDoor' ? rightDoor : still,
    },
    {
      side: T.DoubleSide,
      defines: o.skin ? { PRINTED: 1 } : {},
      transparent: o.alpha < 1,
      depthWrite: o.alpha >= 1,
      forceSinglePass: true,
    }
  );
  let mesh = new T.Mesh(g, material);
  (o.mode === 'plinth' ? stage : city).add(mesh);
});
const mirror = new T.WebGLRenderTarget(1, 1);
for (let raised of [0, 1]) {
  let geo = groundGeo(raised),
    ground = mat(groundVS, groundFS, {
      time,
      printed: uni(raised ? walkMap() : streetMap()),
      shadow: uni(shadeMap),
      raised: uni(raised),
      mirrorProj,
      reflection: uni(mirror.texture),
    });
  plane.add(new T.Mesh(geo, ground));
}
weather(fx, time);
const main = new T.WebGLRenderTarget(1, 1, {
  samples: 4,
  depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
});
const small = () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
  blurs = [small(), small(), small(), small()];
const screen = new T.Scene(),
  screenEye = new T.Camera();
const quad = new T.Mesh(new T.PlaneGeometry(2, 2), null);
quad.frustumCulled = false;
screen.add(quad);
const blur = blurs.map((_, i) =>
  mat(
    quadVS,
    blurFS,
    { img: uni((i === 0 ? main : blurs[i - 1]).texture), axis: uni(new T.Vector2()) },
    { defines: i === 0 ? { EXTRACT: 1 } : {}, depthWrite: false, depthTest: false }
  )
);
const final = mat(
  quadVS,
  finalFS,
  {
    img: uni(main.texture),
    depthMap: uni(main.depthTexture),
    glowMap: uni(blurs[1].texture),
    wideMap: uni(blurs[3].texture),
    pix: uni(new T.Vector2()),
    aspect: uni(1),
    cNear: uni(camera.near),
    cFar: uni(camera.far),
    unproject: uni(new T.Matrix4()),
    eye: uni(camera.position),
  },
  { depthWrite: false, depthTest: false }
);
const initial = () => ({ yaw: 0.494, tilt: 0.457, zoom: 1, x: 0, y: 1.55, z: 0 });
let view = initial(),
  aim = initial(),
  resizeNeeded = true,
  dirty = true,
  paused = false;
let W, H;
function resize() {
  const ratio = Math.min(
    2.2,
    Math.max(1.4, devicePixelRatio),
    Math.sqrt(3500000 / (innerWidth * innerHeight))
  );
  W = Math.max(1, Math.round(innerWidth * ratio));
  H = Math.max(1, Math.round(innerHeight * ratio));
  renderer.setSize(W, H, false);
  camera.aspect = innerWidth / innerHeight;
  main.setSize(W, H);
  mirror.setSize(Math.ceil(W * 0.6), Math.ceil(H * 0.6));
  blurs.forEach((rt, i) => {
    let k = i >= 2 ? 8 : 3;
    rt.setSize(Math.ceil(W / k), Math.ceil(H / k));
    blur[i].uniforms.axis.value.set(i % 2 ? 0 : 1.17 / rt.width, i % 2 ? 1.17 / rt.height : 0);
  });
  final.uniforms.pix.value.set(1 / W, 1 / H);
  final.uniforms.aspect.value = camera.aspect;
  resizeNeeded = false;
  dirty = true;
}

// Limit the projected envelope of the plinth, both cable poles and rooftop features.
const corners = [
  [-7.28, 6.71, -4.26],
  [-7.28, 6.71, -2.67],
  [3.81, 7.02, -6.46],
  [3.81, 7.02, -4.89],
  [-7.895, 4.76, 1.46],
  [5.41, 4.67, 0.31],
  [-4.61, 5.48, -4.15],
];
for (let x of [-8, 8]) for (let z of [-8, 8]) for (let y of [-0.82, 0]) corners.push([x, y, z]);
for (let x of [-5.7, 3]) for (let z of [-5.41, 1.61]) corners.push([x, 3.71, z]);
function framing(a, b) {
  const ax = V(cos(a), 0, -sin(a)),
    az = V(sin(a) * cos(b), sin(b), cos(a) * cos(b)),
    ay = az.clone().cross(ax);
  const coords = corners.map((c) => {
    let p = V(...c);
    p.y -= 1.55;
    return [p.dot(ax), p.dot(ay), p.dot(az)];
  });
  const tan = 0.1521 * Math.max(1, 1.48 / camera.aspect);
  let fit = Math.max(15.65, 23.87 / camera.aspect),
    dx,
    dy;
  for (let j = 0; j < 4; j++) {
    const distance = (0.5 * fit) / tan,
      xs = [],
      ys = [];
    for (let [u, v, w] of coords) {
      let k = distance / (distance - w);
      xs.push(u * k);
      ys.push(v * k);
    }
    const l = Math.min(...xs),
      r = Math.max(...xs),
      t = Math.max(...ys),
      bt = Math.min(...ys);
    fit = Math.max(15.42, 23.34 / camera.aspect, (r - l) / (0.9 * camera.aspect), (t - bt) / 0.898);
    dx = (l + r) * 0.5;
    dy = (t + bt) * 0.5;
  }
  return { fit, tan, dx, dy };
}
function update() {
  const { yaw: a, tilt: b, zoom, x, y, z } = view;
  const center = V(x, y, z);
  const { fit, tan, dx, dy } = framing(a, b);
  camera.fov = (Math.atan(tan) * 360) / pi;
  const distance = (fit * 0.5) / tan / zoom;
  camera.position.copy(center).addScaledVector(V(sin(a) * cos(b), sin(b), cos(a) * cos(b)), distance);
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8] = (2 * dx) / (fit * camera.aspect);
  camera.projectionMatrix.elements[9] = (2 * dy) / fit;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  final.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
  mirrored.copy(camera);
  mirrored.position.y = -camera.position.y - 0.1;
  mirrored.up.set(0, -1, 0);
  mirrored.lookAt(x, -y - 0.1, z);
  mirrored.updateMatrixWorld();
  mirrorProj.value.multiplyMatrices(mirrored.projectionMatrix, mirrored.matrixWorldInverse);
  plane.visible = stage.visible = false;
  renderer.setClearColor(0x233967);
  renderer.setRenderTarget(mirror);
  renderer.render(city, mirrored);
  plane.visible = stage.visible = true;
  dirty = false;
}
function draw() {
  renderer.info.reset();
  if (resizeNeeded) resize();
  if (dirty) update();
  renderer.setRenderTarget(main);
  renderer.setClearColor(0);
  renderer.render(city, camera);
  renderer.autoClear = false;
  renderer.render(fx, camera);
  for (let i = 0; i < 4; i++) {
    renderer.setRenderTarget(blurs[i]);
    quad.material = blur[i];
    renderer.render(screen, screenEye);
  }
  renderer.setRenderTarget(null);
  quad.material = final;
  renderer.render(screen, screenEye);
  renderer.autoClear = true;
}
const clamp = T.MathUtils.clamp;
const fingers = new Map();
let lastTap = -1000,
  start = null;
function touchInfo() {
  let [a, b] = fingers.values();
  return b
    ? { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, d: Math.max(2, Math.hypot(a.x - b.x, a.y - b.y)) }
    : a;
}
function pan(dx, dy) {
  const scale = framing(aim.yaw, aim.tilt).fit / innerHeight / aim.zoom;
  const a = aim.yaw,
    b = aim.tilt;
  aim.x = clamp(aim.x - scale * (cos(a) * dx + sin(a) * sin(b) * dy), -7, 7);
  aim.z = clamp(aim.z + scale * (sin(a) * dx - cos(a) * sin(b) * dy), -7, 7);
  aim.y = clamp(aim.y + scale * dy * cos(b), 0.35, 5.81);
}
function visit(x, y) {
  if (camera.position.z < 2.05) return;
  let v = V((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
    .unproject(camera)
    .sub(camera.position)
    .normalize();
  if (v.z > -0.09) return;
  const p = camera.position.clone().addScaledVector(v, (0.861 - camera.position.z) / v.z);
  const canopyHeight = p.y + (v.y / v.z) * 0.768;
  if (Math.abs(p.x + 1.57) < 1.04 && p.y > 0.045 && p.y < 2.41 && canopyHeight < 2.685)
    requestedUntil = time.value + 3.63;
}
function reset() {
  requestedUntil = -1;
  aim = initial();
  aim.yaw += tau * Math.round((view.yaw - aim.yaw) / tau);
}
function zoomBy(k, x, y) {
  const from = aim.zoom,
    to = clamp(from * k, 0.68, 4.05);
  if (x !== undefined && y !== undefined && to !== from) {
    const portion =
      Math.max(0, 1 / Math.max(1, Math.min(from, to)) - 1 / Math.max(1, Math.max(from, to))) *
      from *
      Math.sign(to - from);
    if (portion > 0) {
      const len = Math.max(0.001, Math.hypot(x - innerWidth * 0.5, y - innerHeight * 0.5)),
        q = Math.min(1, (0.532 * Math.min(innerWidth, innerHeight)) / len);
      pan((innerWidth * 0.5 - x) * portion * q, (innerHeight * 0.5 - y) * portion * q);
    } else if (from > 1) {
      const ratio = (1 - 1 / Math.max(to, 1)) / (1 - 1 / from);
      for (let a of ['x', 'y', 'z']) aim[a] = initial()[a] + (aim[a] - initial()[a]) * ratio;
    }
  }
  aim.zoom = to;
}
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  let p = { x: e.clientX, y: e.clientY, button: e.button };
  fingers.set(e.pointerId, p);
  start = fingers.size === 1 ? { ...p, t: performance.now() } : null;
});
canvas.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  const prev = touchInfo();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: fingers.get(e.pointerId).button });
  let p = touchInfo(),
    dx = p.x - prev.x,
    dy = p.y - prev.y;
  if (start && Math.hypot(start.x - p.x, start.y - p.y) > 5) start = null;
  if (fingers.size > 1) {
    zoomBy(p.d / prev.d, p.x, p.y);
    pan(dx, dy);
  } else if (p.button !== 0 || e.shiftKey || e.ctrlKey) pan(dx, dy);
  else {
    aim.yaw -= dx * 0.0068;
    aim.tilt = clamp(aim.tilt + dy * 0.0053, 0.085, 1.535);
  }
});
function release(e) {
  if (!fingers.has(e.pointerId)) return;
  if (start && e.type === 'pointerup' && start.button === 0 && performance.now() - start.t < 386) {
    let t = performance.now();
    if (e.pointerType === 'touch' && t - lastTap < 336) reset();
    else visit(e.clientX, e.clientY);
    lastTap = t;
  }
  fingers.delete(e.pointerId);
  start = null;
}
for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(e, release);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('dblclick', reset);
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoomBy(
      Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.067 : e.ctrlKey ? 0.0096 : 0.00162)),
      e.clientX,
      e.clientY
    );
  },
  { passive: false }
);
let gestureZoom;
canvas.addEventListener(
  'gesturestart',
  (e) => {
    e.preventDefault();
    gestureZoom = aim.zoom;
  },
  { passive: false }
);
canvas.addEventListener(
  'gesturechange',
  (e) => {
    e.preventDefault();
    if (fingers.size < 2) aim.zoom = clamp(gestureZoom * e.scale, 0.68, 4.05);
  },
  { passive: false }
);
window.addEventListener('resize', () => (resizeNeeded = true));
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  paused = true;
});
canvas.addEventListener('webglcontextrestored', () => {
  resizeNeeded = true;
  paused = false;
});
let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden || paused) return;
  let dt = Math.min(0.08, (now - last) * 0.001);
  last = now;
  time.value += dt;
  const k = 1 - Math.exp(-20 * dt);
  for (const p in view) {
    let d = aim[p] - view[p];
    if (d) {
      view[p] = Math.abs(d) < 0.00008 ? aim[p] : view[p] + k * d;
      dirty = true;
    }
  }
  let next = clamp(aperture + (time.value < requestedUntil ? dt / 0.76 : -dt / 1.03), 0, 1);
  if (aperture === 0 && next > 0) sound.door(view);
  sound.tick(view);
  if (aperture !== next) {
    aperture = next;
    rightDoor.value = aperture * aperture * (3 - 2 * aperture) * 0.896;
    leftDoor.value = -rightDoor.value;
    dirty = true;
  }
  draw();
}
requestAnimationFrame(loop);
