// The geometry is batched in world space. The texture coordinates point to hand-lettered shop graphics.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const pi = Math.PI,
  tau = 2 * pi,
  V = (...v) => new T.Vector3(...v),
  sin = Math.sin,
  cos = Math.cos;
let seed = 736102;
export const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export const pick = (a) => a[Math.floor(rand() * a.length)],
  range = (a, b) => a + (b - a) * rand();
const colors = new Map();
export function rgb(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c).convertLinearToSRGB().toArray());
  return colors.get(c);
}
export function shade(c, s) {
  return (
    '#' +
    rgb(c)
      .map((n) =>
        Math.max(0, Math.min(255, Math.round(n * 255 * s)))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
export function canvas(w, h, fn) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  let g = c.getContext('2d');
  fn?.(g, w, h);
  return c;
}
export function tex(c) {
  let t = new T.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
let transform = new T.Matrix4(),
  mode = 'city';
export function layer(name, fn) {
  let was = mode;
  mode = name;
  fn();
  mode = was;
}
export function frame(x, y, z, a, fn, rx = 0, rz = 0, s = 1) {
  const was = transform;
  transform = was
    .clone()
    .multiply(
      new T.Matrix4().compose(
        V(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, a, rz, 'YXZ')),
        V(s, s, s)
      )
    );
  fn();
  transform = was;
}
export const world = (x, y, z) => V(x, y, z).applyMatrix4(transform);
const boxCache = new Map(),
  cache = (key, fn) => {
    if (!boxCache.has(key)) boxCache.set(key, fn());
    return boxCache.get(key);
  };
const cube = new T.BoxGeometry(1, 1, 1),
  plane = new T.PlaneGeometry(1, 1),
  up = V(0, 1, 0);
const Q = new T.Quaternion(),
  M = new T.Matrix4(),
  N = new T.Matrix3(),
  tmp = V(),
  scl = V(),
  emptyQ = new T.Quaternion();
export const batches = new Map();
function getGroup(skin, alpha) {
  let id = mode + '_' + (skin ? skin.uuid : '') + '_' + alpha;
  if (!batches.has(id)) batches.set(id, { mode, skin, alpha, p: [], n: [], c: [], u: [], ix: [], st: [] });
  return batches.get(id);
}
function put(g, x, y, z, w, h, d, c, light = 0, k = 0, rot = emptyQ, skin = null, alpha = 1, uvScale = null) {
  const dst = getGroup(skin, alpha),
    offs = dst.p.length / 3,
    col = rgb(c);
  M.compose(tmp.set(x, y, z), rot, scl.set(w, h, d)).premultiply(transform);
  N.getNormalMatrix(M);
  const { position: p, normal: n, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    tmp.fromBufferAttribute(p, i).applyMatrix4(M);
    dst.p.push(tmp.x, tmp.y, tmp.z);
    tmp.fromBufferAttribute(n, i).applyMatrix3(N).normalize();
    dst.n.push(tmp.x, tmp.y, tmp.z);
    dst.c.push(col[0], col[1], col[2]);
    dst.st.push(light, k);
    if (skin) dst.u.push(uv.getX(i) * (uvScale?.[0] || 1), uv.getY(i) * (uvScale?.[1] || 1));
  }
  if (g.index) {
    for (const i of g.index.array) dst.ix.push(i + offs);
  } else {
    for (let i = 0; i < p.count; i++) dst.ix.push(i + offs);
  }
}
export function box(x, y, z, w, h, d, c, l = 0, k = 0, r = 0) {
  if (r) {
    const g = cache([w, h, d, r].join(':'), () => new RoundedBoxGeometry(w, h, d, 1, r));
    put(g, x, y, z, 1, 1, 1, c, l, k);
  } else put(cube, x, y, z, w, h, d, c, l, k);
}
export function cyl(x, y, z, r, h, c, l = 0, k = 0, rt = r, seg = 16) {
  let ratio = rt / r;
  put(
    cache('c' + seg + ',' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, seg)),
    x,
    y,
    z,
    r,
    h,
    r,
    c,
    l,
    k
  );
}
export function rod(a, b, r, c, l = 0, k = 0, rt = r, seg = 9) {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    len = dir.length();
  if (len < 0.00001) return;
  const ratio = rt / r;
  put(
    cache('c' + seg + ',' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, seg)),
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    r,
    len,
    r,
    c,
    l,
    k,
    Q.setFromUnitVectors(up, dir.normalize())
  );
}
export function ball(x, y, z, rx, ry, rz, c, l = 0, k = 0, n = 10) {
  put(
    cache('b' + n, () => new T.SphereGeometry(1, n, Math.max(4, (n / 2) | 0))),
    x,
    y,
    z,
    rx,
    ry,
    rz,
    c,
    l,
    k
  );
}
export function ring(x, y, z, r, t, c, l = 0, k = 0, side = 0, seg = 32) {
  put(
    cache('r' + r + ',' + t + ',' + seg, () => new T.TorusGeometry(r, t, 6, seg)),
    x,
    y,
    z,
    1,
    1,
    1,
    c,
    l,
    k,
    Q.setFromEuler(new T.Euler(side == 1 ? pi / 2 : 0, side == 2 ? pi / 2 : 0, 0))
  );
}
export function pipe(points, r, c, l = 0, k = 0, n = 0, sides = 7) {
  let path = new T.CatmullRomCurve3(points.map((a) => V(...a)));
  put(
    new T.TubeGeometry(path, n || Math.max(12, points.length * 3), r, sides, false),
    0,
    0,
    0,
    1,
    1,
    1,
    c,
    l,
    k
  );
}
export function tri(a, b, c, col, l = 0, k = 0) {
  const dst = getGroup(null, 1),
    i = dst.p.length / 3,
    cs = rgb(col),
    aa = world(...a),
    bb = world(...b),
    cc = world(...c),
    n = cc.clone().sub(bb).cross(aa.clone().sub(bb)).normalize();
  for (const v of [aa, bb, cc]) {
    dst.p.push(v.x, v.y, v.z);
    dst.n.push(n.x, n.y, n.z);
    dst.c.push(...cs);
    dst.st.push(l, k);
  }
  dst.ix.push(i, i + 1, i + 2);
}
export function card(
  x,
  y,
  z,
  w,
  h,
  skin,
  l = 1,
  angle = 0,
  rx = 0,
  alpha = 1,
  tint = '#ffffff',
  uvScale = null,
  rz = 0
) {
  put(
    plane,
    x,
    y,
    z,
    w,
    h,
    1,
    tint,
    l,
    0,
    Q.setFromEuler(new T.Euler(rx, angle, rz, 'YXZ')),
    skin,
    alpha,
    uvScale
  );
}
export function flat(x, y, z, w, h, skin, l = 1, angle = 0, alpha = 1, tint = '#ffffff') {
  card(x, y, z, w, h, skin, l, angle, -pi / 2, alpha, tint);
}
export function bake(add) {
  for (const o of batches.values()) {
    let g = new T.BufferGeometry();
    for (const [name, data, n] of [
      ['position', o.p, 3],
      ['normal', o.n, 3],
      ['tint', o.c, 3],
      ['uv', o.u, 2],
      ['finish', o.st, 2],
    ])
      if (data.length) g.setAttribute(name, new T.Float32BufferAttribute(data, n));
    g.setIndex(o.ix);
    add(o, g);
    o.p = o.c = o.u = o.n = o.ix = o.st = null;
  }
  batches.clear();
  boxCache.clear();
}
const shadeCanvas = canvas(1536, 1536),
  ctx = shadeCanvas.getContext('2d');
ctx.fillStyle = 'white';
ctx.fillRect(0, 0, 1536, 1536);
export function shadow(x, z, rx, rz, a = 0.65, rot = 0) {
  const p = world(x, 0, z),
    m = transform.elements;
  ctx.save();
  ctx.translate(768 + p.x * 96, 768 + p.z * 96);
  ctx.rotate(Math.atan2(m[2], m[0]) + rot);
  ctx.scale(rx * 96, rz * 96);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, 'rgba(0,0,0,' + a + ')');
  grad.addColorStop(0.44, 'rgba(0,0,0,' + a * 0.62 + ')');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
export const shadeMap = tex(shadeCanvas);
export const flares = [];
export function glow(x, y, z, size, c, amount = 0.5, h = size) {
  flares.push([world(x, y, z), size, rgb(c), amount, h]);
}
export const night = '#20233b',
  ink = '#11172b',
  dark = '#333952',
  steel = '#8293a9',
  zinc = '#bbc5ce',
  silver = '#dce8e8',
  cream = '#fff0ce',
  coral = '#ff5044',
  mint = '#32daca',
  gold = '#ffb443';
