import {
  pi,
  tau,
  sin,
  cos,
  box,
  cyl,
  ring,
  ball,
  rod,
  pipe,
  tri,
  frame,
  card,
  flat,
  shadow,
  glow,
  rand,
  range,
  pick,
  shade,
  layer,
  night,
  dark,
  ink,
  steel,
  zinc,
  silver,
  cream,
  coral,
  mint,
  gold,
} from './model.js';
import {
  poster,
  label,
  navy,
  turq,
  red,
  milk,
  art,
  txt,
  rect,
  logo,
  oval,
  roundLimit,
  stopSign,
  poly,
  line,
} from './print.js';
const foliage = ['#207563', '#387d53', '#51a971', '#37aa87', '#5eac5c', '#2c9770', '#7dc574', '#467c51'];
function leaf(x, y, z, angle, len, c, dy = 0.69, w = 0.32, f = 0.12) {
  const dx = cos(angle),
    dz = sin(angle),
    r = len * w;
  const a = [x, y, z],
    b = [x + dx * len, y + dy * len, z + dz * len];
  const mid = [x + 0.484 * len * dx, y + len * (0.44 * dy + 0.23), z + 0.484 * len * dz];
  const point = (s) => [
    x + 0.42 * len * dx + s * r * dz,
    y + (0.44 * dy + 0.14) * len,
    z + 0.42 * len * dz - s * r * dx,
  ];
  const l = point(-1),
    rt = point(1),
    c2 = shade(c, 0.796);
  tri(a, l, mid, c, f);
  tri(l, b, mid, c, f);
  tri(b, rt, mid, c2, f);
  tri(mid, rt, a, c2, f);
}
function shrub(x, y, z, r, flowers = true) {
  ball(x, y + r * 0.307, z, r * 0.808, r * 0.587, r * 0.807, '#154844', 0.13, 0.03, 8);
  for (let i = 0; i < 67; i++) {
    let a = rand() * tau,
      b = rand(),
      w = r * (0.33 + 0.427 * b);
    let c = pick(foliage);
    leaf(
      x + w * cos(a),
      y + (0.667 - 0.46 * b + rand() * 0.23) * r,
      z + w * sin(a),
      a + range(-0.87, 0.87),
      r * range(0.32, 0.693),
      c,
      range(-0.45, 0.68),
      range(0.234, 0.462),
      0.158
    );
  }
  if (!flowers) return;
  const colors = ['#b086ed', '#9c96ff', '#809aff', '#70b6ff', '#c797e7', '#757be4', '#91c6fb'];
  for (let i = 0; i < 5; i++) {
    let a = i * 2.4,
      d = r * (i === 0 ? 0 : range(0.39, 0.75)),
      xx = x + d * cos(a),
      yy = y + r * range(0.847, 1.125) - d * 0.41,
      zz = z + d * sin(a),
      size = r * range(0.24, 0.353),
      co = pick(colors);
    ball(xx, yy, zz, size, size * 0.879, size, shade(co, 0.66), 0.216, 0.08, 8);
    for (let j = 0; j < 23; j++) {
      let b = j * 2.4,
        t = range(-0.32, 1),
        k = Math.sqrt(1 - t * t),
        u = xx + size * 0.895 * k * cos(b),
        v = yy + t * size * 0.825,
        w = zz + size * 0.904 * k * sin(b),
        c = shade(co, range(0.88, 1.28));
      ball(u, v, w, 0.254 * size, 0.237 * size, 0.267 * size, c, 0.36, 0.05, 5);
    }
  }
}
function tree(x, z, r, h) {
  shadow(x, z, r * 1.8, r * 1.5, 0.79);
  const brown = '#524350';
  rod([x, 0.03, z], [x - 0.084, h * 0.435, z + 0.024], 0.141, brown, 0.07, 0.21, 0.087);
  rod([x - 0.084, h * 0.405, z + 0.024], [x + 0.09, h * 0.923, z - 0.036], 0.1, brown, 0.08, 0.17, 0.036);
  for (let i = 0; i < 16; i++) {
    let a = i * 2.4,
      dist = r * range(0.31, 0.772),
      xx = x + cos(a) * dist,
      zz = z + sin(a) * dist,
      yy = h * range(0.671, 1.01) - dist * 0.31 + range(0, 0.253);
    let rr = range(0.417, 0.593) * r;
    const C = pick(['#117d76', '#157265', '#327f63', '#338e62', '#236957', '#308154', '#21715d']);
    let elbow = [x + (xx - x) * 0.71, yy - 0.44, z + (zz - z) * 0.71];
    rod([x, h * (0.31 + i * 0.013), z], elbow, 0.062, brown, 0.06, 0.13, 0.03, 7);
    rod(elbow, [xx, yy, zz], 0.032, brown, 0.06, 0.03, 0.012, 6);
    ball(xx, yy, zz, rr, 0.817 * rr, rr, C, 0.08, 0.09, 9);
    for (let j = 0; j < 94; j++) {
      let b = j * 2.4,
        up = range(-0.78, 1),
        dd = Math.sqrt(1 - up * up) * rr;
      let s = range(0.81, 1.1),
        u = xx + dd * cos(b) * s,
        v = yy + up * rr * 0.782 * s,
        w = zz + dd * sin(b) * s;
      const color = shade(
        pick([C, C, '#3f9f72', '#70b868', '#37a779', '#329c78', '#43885e']),
        0.84 + 0.246 * up + rand() * 0.12
      );
      leaf(
        u,
        v,
        w,
        b + range(-0.94, 0.94),
        range(0.113, 0.356) * rr * 1.7,
        color,
        up * 0.83 + range(-0.365, 0.356),
        range(0.27, 0.52),
        0.112
      );
    }
  }
}
function pot(x, z, r, col, flower = true) {
  shadow(x, z, r * 1.99, r * 1.96, 0.71);
  cyl(x, r * 0.51, z, r * 0.732, r * 1.02, col, 0.11, 0.15, r * 0.998, 12);
  cyl(x, r * 0.916, z, r * 1.046, r * 0.223, shade(col, 1.18), 0.15, 0.24, undefined, 12);
  cyl(x, r * 1.038, z, r * 0.876, 0.016, '#3a2e42');
  shrub(x, 1.08 * r, z, r * 1.29, flower);
}
function beds() {
  for (let [x, z, w, d] of [
    [-7.261, -1.543, 1.24, 2.2],
    [1.864, -7.085, 3.705, 1.321],
    [-6.789, -6.806, 1.596, 1.693],
  ]) {
    shadow(x, z, w * 0.92, d * 0.96);
    box(x, 0.162, z, w, 0.324, d, '#596777', 0.02, 0.37, 0.059);
    box(x, 0.32, z, w + 0.08, 0.101, d + 0.08, '#969793', 0.08, 0.35, 0.028);
    box(x, 0.372, z, w - 0.157, 0.012, d - 0.157, '#332437', 0.019);
    let n = w < d ? Math.ceil(d / 0.62) : Math.ceil(w / 0.62);
    for (let i = 0; i < n; i++)
      shrub(
        x + (w > d ? (i - (n - 1) / 2) * 0.625 : 0),
        0.366,
        z + (w <= d ? (i - (n - 1) / 2) * 0.566 : 0),
        range(0.38, 0.524),
        i % 3 !== 1
      );
  }
  tree(-6.932, -1.749, 0.723, 3.853);
  tree(1.649, -6.812, 0.775, 4.057);
  tree(-6.612, -6.608, 0.867, 3.431);
  pot(-5.586, 1.563, 0.253, '#b3573d');
  pot(-7.61, 0.928, 0.224, '#af7050', false);
  pot(-7.381, 0.422, 0.315, '#346594');
  pot(3.006, -4.396, 0.267, '#b36746');
  pot(3.109, -3.614, 0.291, '#688270');
  pot(3.721, 2.484, 0.224, '#ae6957', false);
  pot(0.169, -5.73, 0.261, '#935354');
  pot(-5.468, -5.866, 0.299, '#51667c', false);
}
function alleyWall(x, z, a, len, n) {
  frame(x, 0, z, a, () => {
    shadow(0, 0, len * 0.63, 0.613, 0.81);
    box(0, 0.58, 0, len, 1.159, 0.15, iron, 0.05, 0.17);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < n; i++) {
        let px = -len / 2 + ((i + 0.5) * len) / n,
          y = 0.119 + 0.232 * j;
        const c = pick(['#858897', '#a6a9ad', '#89939c', '#9ba2ad']);
        box(px, y, 0, len / n - 0.011, 0.221, 0.181, c, 0.04, 0.18);
        if (j === 4)
          for (let k of [-1, 0, 1]) box(px + k * 0.089, y, 0, 0.057, 0.097, 0.188, '#23304a', 0.013);
      }
    box(0, 1.177, 0, len + 0.023, 0.073, 0.24, zinc, 0.02, 0.34, 0.014);
    for (let j = 0; j <= n; j += 3)
      box(-len / 2 + (j * len) / n, 1.533, 0, 0.056, 0.716, 0.061, iron, 0.08, 0.62);
    for (let j = 0; j < 4; j++) box(0, 1.279 + j * 0.161, 0, len, 0.123, 0.04, '#50546b', 0.06, 0.32, 0.007);
    for (let i = 0; i < 9; i++) {
      let x = range(-len / 2 + 0.16, len / 2 - 0.16),
        n = range(5, 15);
      for (let j = 0; j < n; j++) {
        x += range(-0.031, 0.031);
        for (let s of [-1, 1])
          leaf(x, 1.876 - j * 0.081, 0.112, s > 0 ? 0.34 : 2.741, 0.094, pick(foliage), -0.71, 0.461);
      }
    }
  });
}
const iron = '#414858';
function alley() {
  alleyWall(-7.843, -3.855, pi / 2, 7.824, 15);
  alleyWall(-1.988, -7.841, 0, 11.637, 24);
  frame(-5.334, 0, -2.615, -pi / 2, () => {
    card(-1.376, 1.237, 0.013, 0.66, 0.946, poster(1), 0.71);
    card(-0.665, 1.248, 0.012, 0.66, 0.946, poster(4), 0.71);
    box(0.718, 1.527, 0.052, 1.416, 0.967, 0.097, iron, 0.04, 0.41);
    box(0.715, 1.538, 0.109, 1.278, 0.835, 0.048, '#ffd088', 0.81);
    for (let j = 0; j < 6; j++) box(0.152 + 0.228 * j, 1.53, 0.145, 0.025, 0.861, 0.02, iron, 0.04, 0.48);
    box(0.71, 1.021, 0.172, 1.553, 0.071, 0.34, steel, 0.11, 0.52);
    box(0, 2.528, 0.111, 3.94, 0.104, 0.099, '#6b3d3b', 0.08, 0.24);
    for (let j = 0; j < 3; j++) {
      let x = -1.373 + j * 1.023;
      box(x, 2.494, 0.34, 0.046, 0.05, 0.72, iron, 0.09, 0.51);
      cyl(x, 2.349, 0.645, 0.023, 0.284, night);
      frame(x, 2.024, 0.645, 0, () => {
        ball(0, 0, 0, 0.196, 0.305, 0.2, '#ff4a26', 0.891, 0.32, 16);
        for (let i = -4; i <= 4; i++) {
          let y = i * 0.053;
          ring(0, y, 0, 0.198 * Math.sqrt(1 - (y * y) / 0.092), 0.006, '#d0342e', 0.56, 0.38, 1, 20);
        }
        for (let s of [-1, 1]) cyl(0, 0.274 * s, 0, 0.118, 0.069, night, 0.16, 0.37);
        card(0, 0.001, 0.2, 0.207, 0.249, label(['月', '見', '祭'][j], null, '#fff0a5', 97, 128, 128), 0.99);
        glow(0, -0.014, 0.233, 1.717, '#ff5214', 0.49, 2.024);
      });
    }
    shadow(0.087, 0.523, 1.881, 0.537, 0.82);
    for (let j = 0; j < 5; j++)
      box(0.062, 0.441, 0.274 + 0.12 * j, 2.78, 0.073, 0.103, '#9c604a', 0.19, 0.22, 0.012);
    for (let x of [-1.023, 1.074]) box(x, 0.216, 0.514, 0.104, 0.432, 0.609, iron, 0.033, 0.32);
  });
  pot(-5.925, -4.579, 0.327, '#bf7457');
  pot(-6.618, -4.998, 0.266, '#835556', false);
}
function umbrella() {
  const R = 0.741,
    n = 12,
    c1 = '#fd6056',
    c2 = '#c92a39';
  rod([0, 0.33, 0], [0, 1.949, 0], 0.022, night, 0.07, 0.52);
  pipe(
    [
      [0, 0.402, 0],
      [0, 0.281, 0],
      [0.039, 0.214, 0],
      [0.119, 0.208, 0],
      [0.156, 0.279, 0],
    ],
    0.021,
    '#5e3c38',
    0.11,
    0.42
  );
  const point = (a, r, h) => [cos(a) * r, h, sin(a) * r];
  for (let i = 0; i < n; i++) {
    let a = (i * tau) / n,
      b = a + tau / n,
      c = (a + b) / 2,
      top = [0, 1.912, 0],
      p = point(a, R * 0.54, 1.822),
      q = point(b, R * 0.54, 1.822),
      end = point(a, R, 1.533),
      end2 = point(b, R, 1.533),
      mid = point(c, R * 0.962, 1.588);
    tri(top, p, q, c1, 0.51, 0.33);
    tri(p, mid, q, c1, 0.48, 0.29);
    tri(p, end, mid, c2, 0.49, 0.22);
    tri(q, mid, end2, c2, 0.46, 0.22);
    rod(top, p, 0.007, cream, 0.44, 0.39);
    rod(p, end, 0.009, c2, 0.35, 0.42);
    rod([0, 1.451, 0], p, 0.009, zinc, 0.18, 0.44);
    ball(...end, 0.019, 0.019, 0.019, cream, 0.51);
  }
  ball(0, 1.937, 0, 0.035, 0.057, 0.035, ink, 0.09, 0.43);
}
function cat() {
  const fur = '#ffbc61',
    white = '#ffe7ba',
    stripe = '#c78045';
  ball(-0.016, 0.175, 0, 0.263, 0.172, 0.17, fur, 0.41, 0.06, 18);
  ball(0.142, 0.195, 0.044, 0.141, 0.154, 0.134, white, 0.44, 0.06, 14);
  for (let x of [0.055, 0.188]) ball(x, 0.059, 0.132, 0.054, 0.038, 0.093, white, 0.47);
  pipe(
    [
      [-0.211, 0.14, -0.081],
      [-0.333, 0.143, -0.044],
      [-0.325, 0.061, 0.134],
      [-0.233, 0.057, 0.202],
      [-0.078, 0.064, 0.207],
    ],
    0.041,
    fur,
    0.46,
    0.17
  );
  frame(0.195, 0.351, 0.042, 0.373, () => {
    ball(0, 0, 0, 0.161, 0.137, 0.137, fur, 0.48, 0.16, 18);
    for (let s of [-1, 1]) {
      let x = s * 0.106;
      rod([x, 0.069, 0], [s * 0.131, 0.204, -0.023], 0.061, fur, 0.49, 0.14, 0.004, 6);
      tri([x - 0.039, 0.092, 0.043], [x + 0.031, 0.09, 0.046], [s * 0.126, 0.17, 0.021], '#ed8e83', 0.59);
      ball(s * 0.043, -0.054, 0.108, 0.065, 0.057, 0.042, white, 0.6, 0.05, 10);
      pipe(
        [
          [s * 0.037, 0.002, 0.136],
          [s * 0.067, -0.009, 0.129],
          [s * 0.09, 0.003, 0.114],
        ],
        0.008,
        ink,
        0.09,
        0.02
      );
    }
    ball(0, -0.041, 0.153, 0.016, 0.011, 0.011, '#96494b', 0.61);
    for (let j = -1; j < 2; j++) ball(0.042 * j, 0.091, 0.099, 0.013, 0.042, 0.012, stripe, 0.36);
    ring(0, -0.121, 0, 0.107, 0.014, red, 0.53, 0.29, 1);
    ball(0, -0.139, 0.115, 0.021, 0.022, 0.021, gold, 0.67, 0.36);
  });
}
function nook() {
  frame(-6.178, 0, 0.837, 0.112, () => {
    shadow(0, 0, 1.128, 0.863, 0.75);
    for (let x of [-0.349, 0.349]) box(x, 0.187, 0, 0.083, 0.374, 0.541, iron, 0.07, 0.48, 0.009);
    for (let z of [-0.214, -0.064, 0.087, 0.238])
      box(0, 0.364, z, 1.096, 0.084, 0.127, '#bc7d4e', 0.22, 0.27, 0.017);
    frame(-0.046, 0.405, 0.102, 0.156, cat);
    frame(-0.077, 0.031, -0.218, 0, umbrella, -0.062, -0.112);
  });
}
export function garden() {
  alley();
  beds();
  nook();
}
