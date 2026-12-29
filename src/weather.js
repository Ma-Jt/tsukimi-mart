import * as T from 'three';
import { flares, rand, range, pi, tau, glow, sin, cos } from './model.js';
function sprites(arr, cols = 4) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(arr), cols));
  g.instanceCount = arr.length / cols;
  return g;
}
function attr(geo, name, arr, n) {
  geo.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(arr), n));
}
export function weather(fx, time) {
  function draw(geo, vs, fs, order) {
    const material = new T.ShaderMaterial({
      uniforms: { time },
      vertexShader: 'uniform float time; attribute vec4 seed; varying vec3 vCol; varying vec2 vUv;\n' + vs,
      fragmentShader: 'uniform float time; varying vec3 vCol; varying vec2 vUv;\n' + fs,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      side: T.DoubleSide,
      forceSinglePass: true,
    });
    const mesh = new T.Mesh(geo, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    fx.add(mesh);
  }
  // Lens glow for small practical light sources. The streetlamp also lights up the rain below.
  for (let i = 0; i < 4; i++)
    glow(-4.56 + i * 2.11, 2.807, 1.703, 4.64, i % 2 ? '#ffbf86' : '#fcdeac', 0.091, 2.79);
  for (let i = 0; i < 3; i++) glow(3.127, 3.289, 0.588 - i * 2.42, 3.42, '#62f6ff', 0.111, 2.64);
  glow(-7.06, 3.91, 1.056, 3.93, '#65fff8', 0.19, 3.06);
  glow(3.134, 1.869, -3.161, 2.31, '#ff3b5c', 0.37, 3.83);
  const l = [],
    c = [],
    sz = [];
  for (let [p, w, co, a, h] of flares) {
    l.push(p.x, p.y, p.z, a);
    c.push(...co);
    sz.push(w, h);
  }
  const halos = sprites(l);
  attr(halos, 'tint', c, 3);
  attr(halos, 'size', sz, 2);
  draw(
    halos,
    `
 attribute vec3 tint;attribute vec2 size;
 void main(){
 vec4 mv=viewMatrix*vec4(seed.xyz,1.);
 vUv=position.xy-vec2(0.,.5);mv.xy+=vUv*size;
 mv.z+=.073;vCol=tint*seed.w;
 gl_Position=projectionMatrix*mv;
 }`,
    `
 void main(){float d=length(vUv)*2.;
 float a=exp(-d*d*6.7)*.39+exp(-d*d*30.)*.57+exp(-d*d*148.)*.34;
 gl_FragColor=vec4(vCol*a,1.);}`,
    1
  );
  draw(
    sprites([5.048, 4.269, -2.399, 0]),
    `
 void main(){
 vec3 off=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
 vUv=position.xy;float h=vUv.y;
 vec3 p=seed.xyz+off*(vUv.x*(.61+h*3.53))-vec3(0,h*4.386,0);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 vCol=vec3(.228,.129,.047)*smoothstep(0.,.47,length((cameraPosition-seed.xyz).xz)/distance(cameraPosition,seed.xyz));
 }`,
    `void main(){
 float a=(1.-smoothstep(.09,.53,abs(vUv.x)))*(1.-smoothstep(.04,1.,vUv.y));
 gl_FragColor=vec4(vCol*a*(1.-.68*vUv.y),1.);}`,
    2
  );
  let drops = [];
  for (let i = 0; i < 2096; i++) drops.push(range(-7.993, 7.992), range(-7.989, 7.989), rand(), rand());
  for (let j = 0; j < 71; j++) drops.push(range(-5.694, 3.018), 1.641, rand(), 1.001 + rand());
  for (let j = 0; j < 33; j++) drops.push(3.082, range(-5.48, 1.579), rand(), 1.001 + rand());
  draw(
    sprites(drops),
    `
 void main(){
 float k=fract(seed.w);float rim=step(1.,seed.w);
 float top=mix(7.4,2.694,rim);
 float q=fract(seed.z+time*mix(.81+k*.55,1.06+.46*k,rim));
 float h=(1.-q)*top;
 float len=mix(.087,.473,k*k)*mix(1.,.55,rim);
 float f=position.y;vUv=position.xy;
 float y=h+f*len;
 vec2 slant=vec2(-.198,.01)*(1.-rim*.92);
 vec2 p=seed.xy-slant*y;
 float road=step(4.25,p.x)+step(4.06,p.y);
 y-=.116*min(1.,road);
 float visible=smoothstep(0.,.224,h)*(1.-smoothstep(top*.693,top,h));
 if(max(abs(p.x),abs(p.y))>7.995)visible=0.;
 float roof=step(-5.704,p.x)*step(p.x,3.058)*step(-5.466,p.y)*step(p.y,1.611);
 visible*=1.-roof*(1.-smoothstep(3.243,3.372,y));
 if(distance(p,vec2(-5.991,.642))<.703&&h<1.75)visible=0.;
 vec3 coord=vec3(p.x,y,p.y);
 float lit=max(0.,1.-length(coord-vec3(5.02,3.21,-2.399))*.41);
 float store=max(0.,1.-abs(p.y-1.73)*.68)*step(abs(p.x+1.3),4.77);
 vec3 tint=mix(vec3(.52,.733,.99),vec3(1.,.754,.451),lit+.285*store);
 vCol=tint*visible*(.228+.211*k+.44*lit+.178*store+.13*rim);
 vec4 v=viewMatrix*vec4(coord,1.);
 v.x+=position.x*(.008+.008*k);
 gl_Position=projectionMatrix*v;
 }`,
    `
 void main(){
 float a=(.51+.49*sin(vUv.y*3.14159))*(1.-.68*vUv.y)*(1.-smoothstep(.214,.57,abs(vUv.x)));
 gl_FragColor=vec4(vCol*a,1.);}`,
    3
  );
  let splashes = [];
  for (let j = 0; j < 806; j++) {
    let x = range(-7.85, 7.85),
      z = range(-7.86, 7.86);
    if (j < 61) {
      x = range(-5.659, 2.994);
      z = 1.643;
    }
    let s = rand();
    for (let i = 0; i < 3; i++) splashes.push(x, z, s, i + rand() * 0.84);
  }
  draw(
    sprites(splashes),
    `
 void main(){
 float t=fract(seed.z*71.+time*(.7+seed.z));
 float a=seed.w*2.38;float k=fract(seed.w);float y=-.118*max(step(4.25,seed.x),step(4.06,seed.y));
 if(seed.x>-5.63&&seed.x<2.99&&seed.y<1.494&&seed.y>-5.401)y=3.284;
 vec3 p=vec3(seed.x,y+.005,seed.y);
 float q=t*4.413;if(q>1.)q=0.;
 p.xz+=vec2(cos(a),sin(a))*q*(.033+k*.095);
 p.y+=q*(1.-q)*(.068+.231*k);
 vUv=position.xy;
 vec4 v=viewMatrix*vec4(p,1.);v.xy+=vec2(position.x,position.y-.5)*vec2(.014,.033)*(.83+.83*k);
 gl_Position=projectionMatrix*v;
 vCol=vec3(.55,.8,.98)*(.91-.6*q)*step(.001,q);
 }`,
    `void main(){gl_FragColor=vec4(vCol*(1.-smoothstep(.21,.56,length(vUv-vec2(0.,.5)))),1.);}`,
    4
  );
}
