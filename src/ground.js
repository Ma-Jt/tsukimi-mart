import * as T from 'three';
import {
  box,
  cyl,
  rod,
  frame,
  card,
  flat,
  shadow,
  pi,
  tau,
  sin,
  cos,
  range,
  pick,
  rand,
  ink,
  dark,
  steel,
  zinc,
  silver,
  mint,
  cream,
  night,
  layer,
  shade,
} from './model.js';
import { art, txt, oval, line, poly, rect, logo, navy } from './print.js';
export const streetMap = () =>
  art('street', 2048, 2048, (g, w, h) => {
    g.translate(1024, 1024);
    g.scale(128, 128);
    rect(g, -8, -8, 16, 16, '#283253');
    // Crosswalk, shoulder lines and a hand-painted Japanese stop marking
    const chalk = '#bec6cc';
    for (let j = 0; j < 6; j++) rect(g, 1.28, 4.451 + j * 0.57, 2.39, 0.312, chalk, 0.014);
    rect(g, -7.98, 4.478, 8.536, 0.101, '#aab5c8');
    rect(g, 4.653, -7.98, 0.098, 9.811, '#aab5c8');
    rect(g, 0.387, 4.465, 0.192, 3.162, chalk);
    rect(g, 4.524, 2.08, 3.3, 0.205, chalk);
    for (let i = 0; i < 5; i++) rect(g, -7.93 + 1.881 * i, 7.542, 1.01, 0.069, '#ffb355');
    for (let i = 0; i < 5; i++) rect(g, 7.649, -7.867 + 2.03 * i, 0.073, 1.17, '#f19348');
    g.save();
    g.translate(6.155, -0.37);
    g.rotate(pi);
    g.scale(0.011, 0.0165);
    for (let i = 0; i < 3; i++) txt(g, '止まれ'[i], 0, -85 + i * 85, 82, '#e5e3d6', 900, 80);
    g.restore();
    for (let i = 0; i < 26000; i++) {
      const x = range(-8, 8),
        z = range(-8, 8);
      if (x < 4 && z < 4) continue;
      rect(
        g,
        x,
        z,
        range(0.004, 0.026),
        range(0.003, 0.019),
        pick(['#10153040', '#11173524', '#d1ddff24', '#859be22a'])
      );
    }
    for (let j = 0; j < 34; j++) {
      let x = range(-8, 7.8),
        z = range(-8, 7.8);
      if (x < 4 && z < 4) continue;
      let points = [x, z],
        a = rand() * tau;
      for (let k = 0; k < 14; k++) {
        a += range(-1, 1);
        x += cos(a) * 0.092;
        z += sin(a) * 0.092;
        points.push(x, z);
      }
      line(g, points, '#10153166', 0.011);
    }
  });
export const walkMap = () =>
  art('path', 2048, 2048, (g, w, h) => {
    g.translate(1024, 1024);
    g.scale(128, 128);
    rect(g, -8, -8, 16, 16, '#3c435c');
    for (let j = 0; j < 28; j++)
      for (let i = 0; i < 28; i++) {
        let x = -8 + i * 0.6,
          z = -8 + j * 0.6;
        rect(g, x + 0.006, z + 0.006, 0.588, 0.588, shade('#757e97', range(0.93, 1.055)), 0.012);
        rect(g, x + 0.009, z + 0.009, 0.582, 0.012, '#ffffff33');
      }
    rect(g, -8, -8, 12.34, 2.53, '#495473');
    rect(g, -8, -8, 2.5, 9.948, '#4d5471');
    rect(g, -8, 1.848, 4.944, 2.197, '#424963');
    rect(g, -7.75, 2.019, 4.485, 0.068, '#c7cbd9');
    rect(g, -7.75, 3.854, 4.485, 0.068, '#c7cbd9');
    rect(g, -3.34, 2.019, 0.073, 1.889, '#c7cbd9');
    rect(g, -7.766, 2.019, 0.072, 1.903, '#c7cbd9');
    g.save();
    g.translate(-5.646, 3);
    g.rotate(-pi / 2);
    g.scale(0.01, 0.01);
    txt(g, 'P', 0, 0, 116, '#cecfdf', 900, 125);
    g.restore();
    for (let i = 0; i < 24000; i++) {
      let x = range(-8, 5),
        z = range(-8, 5);
      rect(g, x, z, rand() * 0.022, 0.012, pick(['#cbd0ec33', '#26274222']));
    }
  });
export function groundGeo(raised) {
  let pts = raised
    ? [
        [-8, -8],
        [4.25, -8],
        [4.25, 2.86],
        [3.05, 4.06],
        [-8, 4.06],
      ]
    : [
        [-8, -8],
        [8, -8],
        [8, 8],
        [-8, 8],
      ];
  let g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      pts.flatMap(([x, z]) => [x, raised ? 0 : -0.126, z]),
      3
    )
  );
  g.setIndex(raised ? [0, 2, 1, 0, 3, 2, 0, 4, 3] : [0, 2, 1, 0, 3, 2]);
  return g;
}
function covers() {
  const cover = art('manhole', 512, 512, (g) => {
    oval(g, 256, 256, 256, 256, '#202337');
    oval(g, 256, 256, 243, 243, '#7f8b99');
    oval(g, 256, 256, 238, 238, '#2b364d');
    for (let j = 0; j < 6; j++) {
      let r = 74 + j * 29;
      for (let i = 0; i < 8 + 6 * j; i++) {
        let a = (i * tau) / (8 + 6 * j) + j * 0.25;
        g.save();
        g.translate(256 + cos(a) * r, 256 + sin(a) * r);
        g.rotate(a + 0.36);
        rect(g, -10, -13, 21, 29, '#778499', 5);
        rect(g, -9, -12, 19, 23, '#454e68', 4);
        g.restore();
      }
    }
    oval(g, 256, 256, 57, 57, '#9099a7');
    oval(g, 256, 256, 52, 52, '#242738');
    for (let i = 0; i < 5; i++) {
      let a = (i * tau) / 5;
      oval(g, 256 + cos(a) * 24, 256 + sin(a) * 24, 18, 10, '#83899b', a);
    }
  });
  for (let [x, z, r] of [
    [-2.81, 6.69, 0.81],
    [6.795, -4.69, 0.69],
    [-6.23, -0.936, 0.543],
    [1.469, -6.354, 0.57],
  ]) {
    let h = z > 4 || x > 4 ? -0.123 : 0.003;
    flat(x, h, z, r, r, cover, 0.34);
    cyl(x, h - 0.004, z, r * 0.498, 0.005, night, 0.01, 0.73, undefined, 40);
  }
}
function drain(x, z, rot) {
  frame(x, -0.116, z, rot, () => {
    box(0, 0, 0, 0.695, 0.017, 0.244, ink, 0.01, 0.47);
    for (let i = 0; i < 14; i++) box(-0.323 + i * 0.05, 0.011, 0, 0.021, 0.019, 0.226, steel, 0.04, 0.63);
    for (let s of [-1, 1]) box(0, 0.009, s * 0.111, 0.712, 0.02, 0.026, zinc, 0.03, 0.5);
    box(0, 0.009, 0, 0.711, 0.01, 0.019, steel, 0, 0.5);
  });
}
function curb(x, z, rot, n, len) {
  frame(x, 0, z, rot, () => {
    box(0, -0.067, -0.062, len, 0.113, 0.125, night, 0.04, 0.31);
    box(0, -0.125, 0.133, len, 0.016, 0.251, dark, 0.03, 0.33);
    for (let i = 0; i < n; i++) {
      let xx = ((i + 0.5) * len) / n - len * 0.5;
      box(
        xx,
        -0.053,
        -0.067,
        len / n - 0.013,
        0.148,
        0.147,
        i % 2 ? '#a1aabe' : '#8996ae',
        0.022,
        0.38,
        0.014
      );
      box(xx, -0.117, 0.132, 0.011, 0.008, 0.262, ink);
    }
  });
}
function tactile(x, z, ang, n, yellow = '#e3a947') {
  frame(x, 0.006, z, ang, () => {
    for (let i = 0; i < n; i++) {
      let xx = i * 0.31;
      box(xx, 0, 0, 0.304, 0.016, 0.303, yellow, 0.11, 0.27, 0.007);
      if (i === 0 || i === n - 1) {
        for (let m = -1; m <= 1; m++)
          for (let j = -1; j <= 1; j++)
            cyl(xx + m * 0.081, 0.014, j * 0.081, 0.023, 0.018, '#ffd169', 0.11, 0.3, undefined, 7);
      } else
        for (let j = -1; j <= 1; j++)
          box(xx, 0.013, j * 0.077, 0.224, 0.021, 0.028, '#ffd16b', 0.15, 0.25, 0.009);
    }
  });
}
export function base() {
  layer('plinth', () => {
    box(0, -0.351, 0, 15.999, 0.447, 15.999, '#27304b', 0.02, 0.29, 0.065);
    box(0, -0.607, 0, 15.876, 0.124, 15.876, '#111329', 0.04, 0.44, 0.055);
    box(0, -0.547, 0, 15.96, 0.037, 15.96, '#7a859e', 0.13, 0.52, 0.012);
    box(0, -0.737, 0, 15.721, 0.149, 15.721, '#17182f', 0.03, 0.59, 0.069);
    box(0, -0.207, 0, 16, 0.027, 16, '#596580', 0.06, 0.39, 0.013);
    box(-7.978, -0.061, -1.97, 0.044, 0.126, 12.06, dark);
    box(-1.875, -0.062, -7.98, 12.25, 0.126, 0.04, dark);
    for (let i = 0; i < 4; i++)
      frame(0, 0, 0, (i * pi) / 2, () => {
        for (let s of [-1, 1])
          for (let j of [0, 1]) {
            let x = s * (7.64 - j * 0.29);
            rod([x, -0.376, 7.994], [x, -0.376, 8], 0.041, steel, 0.03, 0.55);
          }
      });
  });
  curb(-2.475, 4.058, 0, 15, 11.05);
  curb(4.245, -2.57, pi / 2, 15, 10.86);
  curb(3.65, 3.46, pi / 4, 3, 1.697);
  for (let x of [-6.497, -2.532, 0.678]) drain(x, 4.185, 0);
  for (let z of [-6.415, -2.168, 1.617]) drain(4.378, z, pi / 2);
  drain(3.74, 3.549, pi / 4);
  tactile(-2.604, 3.184, 0, 17);
  tactile(2.666, 3.184, pi / 2, 5);
  tactile(2.356, 3.184, 0, 1);
  tactile(2.976, 1.944, 0, 4);
  for (let j = 0; j < 2; j++) tactile(1.728, 3.495 + j * 0.31, 0, 5);
  for (let j = 0; j < 2; j++) {
    box(-3.699, 0.06, 2.443 + j * 1.063, 0.174, 0.12, 0.551, zinc, 0.03, 0.13, 0.031);
    box(-3.795, 0.078, 2.443 + j * 1.063, 0.03, 0.042, 0.29, goldColor, 0.35);
  }
  covers();
}
const goldColor = '#fdaf4e';
