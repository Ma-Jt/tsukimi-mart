import * as T from 'three';
import { pi, tau, canvas, tex, rand, pick, range, sin, cos } from './model.js';
export const navy = '#163257',
  turq = '#00898d',
  red = '#ef414a',
  lemon = '#ffba32',
  milk = '#fff8dc';
export function rect(g, x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  if (r) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  g.fill();
}
export function oval(g, x, y, rx, ry, c, a = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, tau);
  g.fill();
}
export function poly(g, p, c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
}
export function line(g, p, c, w = 3) {
  g.beginPath();
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
export function txt(g, str, x, y, size, c, weight = 900, width = 2048, font = '') {
  g.fillStyle = c;
  g.font =
    weight +
    ' ' +
    size +
    'px ' +
    (font || 'Arial, "Hiragino Sans", "Yu Gothic", "Microsoft YaHei", sans-serif');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(str, x, y, width);
}
export function star(g, x, y, r, c) {
  const p = [];
  for (let i = 0; i < 8; i++) {
    let a = (i * pi) / 4,
      d = i % 2 ? r * 0.31 : r;
    p.push(x + cos(a) * d, y + sin(a) * d);
  }
  poly(g, p, c);
}
const cache = {};
export function art(id, w, h, fn) {
  if (!cache[id]) cache[id] = tex(canvas(w, h, fn));
  return cache[id];
}
export function label(text, bg, fg = milk, sz = 86, w = 512, h = 128) {
  return art(text + bg + fg + sz + w + h, w, h, (g, w, h) => {
    if (bg) rect(g, 0, 0, w, h, bg);
    txt(g, text, w * 0.5, h * 0.52, sz, fg, 900, w * 0.92);
  });
}
export function logo(g, x, y, d) {
  g.save();
  g.translate(x, y);
  g.scale(d / 200, d / 200);
  oval(g, 0, 0, 100, 100, navy);
  oval(g, -3, -2, 89, 89, '#ffbd2e');
  oval(g, 26, -27, 78, 78, '#206086');
  star(g, 36, -35, 21, milk);
  star(g, -1, -66, 9, milk);
  star(g, 72, 4, 9, '#ffdb55');
  poly(g, [-48, 34, -49, -35, -18, -12, 10, -14, 41, -44, 45, 34], navy);
  oval(g, -2, 25, 49, 33, navy);
  for (let dx of [-21, 16]) oval(g, dx, 15, 5, 8, '#ffdd6a');
  poly(g, [-8, 27, 3, 27, -2, 33], '#ff8e85');
  for (let k of [1, -1])
    for (let j = 0; j < 2; j++) line(g, [k * 35, 27 + j * 7, k * 62, 22 + j * 14], milk, 2);
  g.restore();
}
export function fascia(type) {
  const w = type === 'front' ? 2560 : 1824;
  return art('fas' + type, w, 256, (g, w, h) => {
    rect(g, 0, 0, w, 256, '#fff8df');
    rect(g, 0, 0, w, 45, '#00c4b4');
    rect(g, 0, 45, w, 10, '#007485');
    rect(g, 0, 201, w, 17, '#fc3631');
    rect(g, 0, 222, w, 34, '#00a99d');
    rect(g, 0, 190, w, 8, '#ff9e13');
    const x = w * 0.5;
    rect(g, x - 485, 0, 970, 256, '#fff8df');
    logo(g, x - 337, 128, 227);
    txt(g, '月見マート', x + 106, 103, 134, '#102a45', 900, 612);
    txt(g, 'T S U K I M I   M A R T', x + 111, 201, 44, '#007082', 900, 546);
    const xx = w - 164;
    rect(g, xx - 109, 69, 218, 109, '#006878', 16);
    txt(g, '24', xx - 44, 128, 87, '#fff9d0', 1000);
    txt(g, 'OPEN', xx + 52, 126, 33, '#fbfffb', 900, 90);
    for (let i = 0; i < 4; i++)
      star(g, 90 + i * 74, 128, [16, 32, 22, 12][i], ['#ffb646', '#ff6541', '#00b8b3', '#25c9b6'][i]);
  });
}
export const pylon = () =>
  art('pylon', 512, 512, (g, w, h) => {
    rect(g, 0, 0, w, h, '#fffadb');
    rect(g, 0, 0, w, 34, '#02c9b7');
    rect(g, 0, 476, w, 36, '#05bfae');
    rect(g, 0, 452, w, 17, '#ff5242');
    logo(g, 256, 198, 288);
    txt(g, '月見マート', 256, 401, 82, navy, 900, 440);
  });
export function poster(i) {
  return art('poster' + i, 320, 456, (g, w, h) => {
    const bg = ['#fb6356', '#079ea5', '#ffa830', '#c33240', '#326aa1', '#f9e6a6'][i % 6],
      fg = i === 5 ? navy : '#fff6cf';
    rect(g, 0, 0, w, h, milk);
    rect(g, 6, 6, w - 12, h - 12, bg);
    for (let k = 0; k < 29; k++) {
      let a = (k * tau) / 29;
      poly(
        g,
        [
          160,
          274,
          160 + cos(a) * 360,
          274 + sin(a) * 360,
          160 + cos(a + 0.12) * 360,
          274 + sin(a + 0.12) * 360,
        ],
        '#fff6b31a'
      );
    }
    txt(g, ['期間限定', '新 茶', 'できたて！', 'あつあつ', '夏の便り', '日替わり'][i], 160, 39, 28, fg);
    txt(
      g,
      ['いちごミルク', '抹茶アイス', 'おにぎり', 'おでん', 'ラムネ', 'コーヒー'][i],
      160,
      94,
      62,
      fg,
      900,
      283
    );
    oval(g, 162, 339, 119, 18, '#32315a38');
    g.save();
    g.translate(160, 243);
    g.rotate(-0.11);
    if (i === 0) {
      poly(g, [-62, -78, -30, -106, 51, -106, 66, -82, 66, 99, -62, 99], milk);
      rect(g, -62, -34, 128, 106, '#ffb0b4');
      rect(g, -30, -112, 82, 10, '#ffcec8');
      txt(g, 'MILK', -2, -51, 27, red);
      oval(g, 0, 13, 40, 35, red);
      poly(g, [-35, 25, 36, 22, 4, 62], red);
      for (let j = 0; j < 5; j++) oval(g, 0, -14, 8, 23, '#339055', j * 1.2);
      for (let j = 0; j < 15; j++) oval(g, range(-22, 25), range(1, 35), 2, 3, milk);
    } else if (i === 1) {
      poly(g, [-56, 6, 56, 6, 2, 116], '#d58033');
      for (let j = 0; j < 8; j++) line(g, [-47 + j * 13, 12, -24 + j * 7, 57], '#ffca60', 4);
      for (let j = 0; j < 5; j++) {
        oval(g, 0, 3 - 22 * j, 73 - 11 * j, 27, '#589049', -0.1);
        oval(g, 0, -5 - 22 * j, 73 - 11 * j, 23, '#d7f183', -0.1);
      }
      oval(g, 9, -99, 16, 32, '#d7f183', -0.5);
    } else if (i === 2) {
      g.beginPath();
      g.moveTo(-96, 35);
      g.lineTo(-33, -75);
      g.quadraticCurveTo(0, -123, 33, -75);
      g.lineTo(96, 35);
      g.quadraticCurveTo(116, 85, 72, 89);
      g.lineTo(-75, 89);
      g.quadraticCurveTo(-119, 84, -96, 35);
      g.fillStyle = '#fffdf0';
      g.fill();
      rect(g, -40, -7, 81, 99, '#193443', 4);
      oval(g, -4, -48, 19, 16, '#eb5040');
      for (let j = 0; j < 20; j++) oval(g, range(-40, 40), range(-57, -8), 1.5, 3.6, navy, rand() * 2);
    } else if (i === 3) {
      oval(g, 0, 25, 123, 39, navy);
      oval(g, 0, 22, 112, 30, '#fab849');
      for (let x of [-55, 7, 52]) {
        line(g, [x, 28, x + 12, -100], milk, 6);
        for (let j = 0; j < 3; j++)
          oval(g, x + j * 4, -48 + j * 31, 24, 24, pick(['#ffd373', '#e08237', milk]));
      }
      poly(g, [-122, 28, 122, 28, 68, 101, -68, 101], navy);
      oval(g, 0, 31, 121, 20, '#b44531');
      line(g, [-86, 66, 86, 66], lemon, 5);
    } else if (i === 4) {
      rect(g, -34, -105, 68, 84, '#6cfff3', 16);
      rect(g, -57, -44, 114, 149, '#7adef6', 29);
      rect(g, -40, -99, 80, 18, '#eff6ff', 6);
      rect(g, -56, -12, 112, 85, milk);
      txt(g, 'サイダー', 0, 29, 31, '#177db0', 900, 106);
      for (let j = 0; j < 12; j++) oval(g, pick([-1, 1]) * range(65, 110), range(-92, 77), 6, 6, '#9ffdff');
    } else {
      poly(g, [-77, -71, 77, -71, 61, 97, -61, 97], milk);
      rect(g, -88, -91, 176, 26, navy, 5);
      logo(g, 0, 12, 104);
    }
    g.restore();
    for (let k = 0; k < 7; k++) star(g, k % 2 ? 40 : 274, 147 + k * 30, rand() * 13 + 4, '#fff9be');
    rect(g, 33, 370, 254, 60, fg, 30);
    txt(
      g,
      ['新発売  198円', '一番摘み', '全品  120円', 'しみしみ', '冷えてます', '一杯  100円'][i],
      160,
      403,
      34,
      bg,
      900,
      235
    );
  });
}
export function textile() {
  return art('mat', 512, 256, (g, w, h) => {
    rect(g, 0, 0, w, h, '#182942');
    rect(g, 9, 9, w - 18, h - 18, '#09606a');
    logo(g, 104, 128, 151);
    txt(g, 'いらっしゃいませ', 339, 116, 35, '#ffc464', 900, 289);
    txt(g, 'TSUKIMI  MART', 339, 157, 24, milk);
    for (let y = 0; y < h; y += 5) rect(g, 3, y, 506, 2, '#07103066');
  });
}
export function glass() {
  return art('glass', 512, 640, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 75, h);
    grad.addColorStop(0, '#91dcea91');
    grad.addColorStop(0.46, '#aaccd736');
    grad.addColorStop(1, '#1245689c');
    rect(g, 0, 0, w, h, grad);
    for (let [x, ww] of [
      [-4, 52],
      [70, 12],
      [305, 115],
      [427, 29],
      [580, 56],
    ])
      poly(g, [x, 0, x + ww, 0, x + ww - 310, h, x - 310, h], '#eaffff36');
    for (let j = 0; j < 390; j++) {
      let x = rand() * w,
        y = rand() * h,
        r = rand() * 1.65;
      oval(g, x, y, r, r * 1.4, '#ffffffa1');
      if (rand() < 0.06) line(g, [x, y, x - 3, y + rand() * 85], '#ffffff55', 1.2);
    }
  });
}
export function tile() {
  return art('wall', 512, 512, (g, w, h) => {
    rect(g, 0, 0, w, h, '#8593aa');
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        rect(
          g,
          j * 128 + 1,
          i * 64 + 1,
          125,
          61,
          pick(['#d9d8d2', '#cbd0d1', '#e1ded8', '#d3d4d1', '#d2d3cf'])
        );
        rect(g, j * 128 + 2, i * 64 + 2, 123, 2, '#fff8e0');
      }
  });
}
export function tagStrip(i = 0) {
  return art('tag' + i, 1024, 96, (g, w, h) => {
    rect(g, 0, 0, w, h, '#f1dc9d');
    for (let j = 0; j < 10; j++) {
      let x = j * 102;
      rect(g, x, 6, 98, 84, milk);
      rect(g, x, 6, 98, 24, pick(['#ff7655', red, '#f3b62b', turq]));
      txt(g, pick(['¥198', '¥128', '¥230', '¥168']), x + 48, 62, 32, navy);
    }
  });
}
export function bottleRow(i) {
  return art('drinks' + i, 1024, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#e3ffff');
    grad.addColorStop(1, '#76eaf8');
    rect(g, 0, 0, w, h, grad);
    for (let j = 0; j < 9; j++) {
      g.save();
      g.translate(60 + j * 113, 0);
      let c = [
        '#ed3540',
        '#277dd0',
        '#8ed779',
        '#268553',
        '#ef9441',
        '#31416c',
        '#f45064',
        '#ffd94f',
        '#46c7e1',
      ][(i * 3 + j) % 9];
      let a = (i + j) % 3;
      if (a) {
        rect(g, -20, 25, 40, 48, '#f0fefc', 6);
        rect(g, -25, 12, 50, 24, c, 5);
      }
      rect(g, -42, a ? 56 : 78, 84, a ? 156 : 134, '#d9e3e0', a ? 20 : 8);
      rect(g, -42, a ? 72 : 85, 84, a ? 123 : 118, c, 4);
      rect(g, -35, 80, 9, 111, '#ffffff55', 3);
      txt(
        g,
        ['SODA', 'COFFEE', 'お茶', 'MINT', '果汁', 'BLACK', '苺', 'レモン', '水'][(i * 3 + j) % 9],
        0,
        133,
        27,
        'white',
        900,
        76
      );
      oval(g, 0, 171, 15, 8, milk);
      rect(g, -46, 218, 92, 34, '#fcffff');
      txt(g, j % 3 ? '130' : '160', 0, 236, 25, navy);
      g.restore();
    }
  });
}
export function roundLimit() {
  return art('limit', 256, 256, (g) => {
    oval(g, 128, 128, 126, 126, '#f53141');
    oval(g, 128, 128, 99, 99, '#fff5ea');
    txt(g, '30', 128, 134, 145, '#1556ac', 900, 167);
  });
}
export function stopSign() {
  return art('stop', 384, 336, (g) => {
    poly(g, [0, 0, 384, 0, 192, 336], '#ffffff');
    poly(g, [14, 9, 370, 9, 192, 315], '#ed3b38');
    txt(g, '止まれ', 192, 100, 64, 'white', 900, 228);
    txt(g, 'STOP', 192, 163, 42, 'white');
  });
}
export function parking() {
  return art('park', 256, 256, (g) => {
    rect(g, 0, 0, 256, 256, 'white', 18);
    rect(g, 10, 10, 236, 236, '#007ab2', 14);
    txt(g, 'P', 128, 138, 223, 'white');
  });
}
