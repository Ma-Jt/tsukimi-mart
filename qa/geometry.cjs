const esbuild = require('esbuild'),
  { chromium } = require('playwright-core');
const code = esbuild.buildSync({
  stdin: {
    contents: `
import {base} from './src/ground.js';
import {shop} from './src/shop.js';
import {garden} from './src/garden.js';
import {utility} from './src/utility.js';
import {street} from './src/street.js';
import {front} from './src/front.js';
import {batches} from './src/model.js';
for(const fn of [base,shop,front,street,utility,garden]){
 fn();let total=0,out=[],bounds=[10,10,10,-10,-10,-10],tr=0;
 for(let o of batches.values()){
 tr+=o.ix.length/3;
 for(let i=0;i<o.p.length;i+=3){let p=o.p.slice(i,i+3);total++;
 for(let k=0;k<3;k++){bounds[k]=Math.min(bounds[k],p[k]);bounds[k+3]=Math.max(bounds[k+3],p[k])}
 if(Math.max(Math.abs(p[0]),Math.abs(p[2]))>8.00001)out.push(p);
 }}
 console.log(fn.name,total,tr,bounds.map(x=>+x.toFixed(3)).join(', '),out.length,JSON.stringify(out.slice(0,3)));
 if(out.length||!bounds.every(Number.isFinite))throw Error(fn.name+" outside square base");
 batches.clear()
}`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
  nodePaths: [require('node:path').resolve(require.resolve('three'), '../../..')],
}).outputFiles[0].text;
(async () => {
  let b = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    let p = await b.newPage();
    p.on('console', (e) => console.log(e.text()));
    await p.evaluate(code);
  } finally {
    await b.close();
  }
})();
