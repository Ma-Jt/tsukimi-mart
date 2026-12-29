const fs = require('node:fs'),
  dep = require('node:path').resolve(require.resolve('three'), '../../..'),
  esbuild = require('esbuild');
const result = esbuild.buildSync({
  entryPoints: ['src/start.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  write: false,
  nodePaths: [dep],
  loader: { '.mp3': 'base64' },
  legalComments: 'inline',
  charset: 'utf8',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#171e3e">
<link rel="icon" href="data:,"><title>月見マート · 雨夜便利店</title><style>*{margin:0;padding:0}html,body,canvas{width:100%;height:100%;overflow:hidden;touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}body{background:#171e3e}canvas{display:block;cursor:grab}canvas:active{cursor:grabbing}</style></head><body><canvas aria-label="月见便利店的雨夜街角三维模型"></canvas>
<!-- Three.js
${fs.readFileSync(dep + '/three/LICENSE', 'utf-8')} -->
<script>${js}</script></body></html>`;
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/index.html', html);
console.log('Standalone', Buffer.byteLength(html));
