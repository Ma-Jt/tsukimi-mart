const noise = `
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fall(vec3 p){return 1./(1.+dot(p,p));}
float spread(vec2 v){return 1./(1.+dot(v,v));}
`;
export const modelVS = `
attribute vec3 tint;
uniform float travel;
attribute vec2 finish;
varying vec3 vP,vN,vC;
varying vec2 vF,vU;
void main(){
 vP=position+vec3(travel,0.,0.);vN=normal;vC=tint;vF=finish;vU=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`;
export const modelFS =
  `
varying vec3 vP,vN,vC;
varying vec2 vF,vU;
uniform sampler2D skin;
uniform float opacity;
` +
  noise +
  `
void main(){
 vec4 base=vec4(vC,opacity);
 #ifdef PRINTED
 base*=texture2D(skin,vU);if(base.a<.018)discard;
 #endif
 vec3 N=normalize(vN);vec3 p=vP;
 if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(cameraPosition-p);
 float moon=dot(N,vec3(-.49,.79,.34));
 float stepLight=.2+.29*smoothstep(-.51,-.48,moon)+.20*smoothstep(.05,.07,moon)+.31*smoothstep(.48,.52,moon);
 vec3 irradiance=vec3(.078,.105,.219)+vec3(.392,.454,.57)*stepLight;
 float front=fall(vec3(max(0.,abs(p.x+1.36)-3.88)*1.32,(p.y-1.64)*.48,(p.z-.75)*.78));
 float side=fall(vec3((p.x-2.55)*1.18,(p.y-1.61)*.52,max(0.,abs(p.z+1.06)-1.74)));
 float shop=(1.-smoothstep(2.67,3.64,p.y))*max(front,side);
 float store=(1.-smoothstep(3.86,4.15,abs(p.x+1.34)))*(1.-smoothstep(2.89,3.27,abs(p.z+2.28)))*(1.-smoothstep(2.61,2.91,p.y));
 irradiance+=vec3(.48,.288,.057)*shop+vec3(.41,.201,.022)*store;
 float street=fall((p-vec3(5.03,4.02,-2.399))*.73);
 float red=fall((p-vec3(2.95,2.,-2.97))*vec3(1.1,.91,1.33));
 float vend=fall((p-vec3(-4.94,1.18,1.68))*1.41);
 float blue=fall((p-vec3(-7.03,3.65,1.23))*.84);
 float lute=fall((p-vec3(-6.2,1.84,-2.8))*.82);
 float back=fall((p-vec3(-.6,2.33,-5.77))*.86);
 irradiance+=street*vec3(1.1,.61,.2)+blue*vec3(.085,.7,.84)+vend*vec3(.06,.58,.84)+red*vec3(1.1,.165,.25)+lute*vec3(1.05,.24,.07)+back*vec3(.07,.46,.53);
 irradiance*=.8+.2*smoothstep(-.15,.39,p.y);
 vec3 light=base.rgb*irradiance+vec3(.014,.012,.044);
 light+=max(0.,dot(N,normalize(vec3(.7,.38,-.7))))*vec3(.05,.105,.159);
 float rim=pow(1.-max(0.,dot(N,V)),3.);
 float sp=dot(reflect(-V,N),normalize(vec3(-.3,.8,.27)));
 float sp2=dot(reflect(-V,N),normalize(vec3(.31,.82,-.52)));
 light+=vF.y*(vec3(.41,.6,.72)*(.58*smoothstep(.934,.944,sp)+.31*smoothstep(.853,.883,sp2)+.42*rim)+vec3(.35,.17,.09)*shop*smoothstep(.1,.65,N.y));
 light+=vec3(.037,.083,.107)*rim*(.35+.65*max(0.,N.y));
 light=min(light,.72+.29*(1.-exp(-max(light-.72,0.)*3.5)));
 vec3 c=mix(light,base.rgb,vF.x);
 gl_FragColor=vec4(c,base.a);
}`;
export const groundVS = `
uniform mat4 mirrorProj;
varying vec4 mirrorCoord;
varying vec3 wp;
void main(){wp=position;mirrorCoord=mirrorProj*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const groundFS =
  `
varying vec4 mirrorCoord;
varying vec3 wp;
uniform sampler2D printed,reflection,shadow;
uniform float time,raised;
` +
  noise +
  `
// Two layers of expanding crowns in independent, staggered rain cells.
vec3 drops(vec2 uv,float t){
 vec2 cell=floor(uv);vec2 local=fract(uv)-.5;
 float a=hash(cell),b=hash(cell.yx+64.8);
 float phase=fract(t*(.64+.54*b)+a*7.);
 local-=.52*(vec2(a,b)-.5);float d=length(local);
 float r=d-.22*phase;
 float edge=max(.009,fwidth(d)*.58);
 float crest=1.-smoothstep(0.,edge,abs(r));
 float echo=1.-smoothstep(0.,edge,abs(r+.052));
 float amp=(1.-phase)*smoothstep(0.,.09,phase)*smoothstep(.1,.3,a);
 return vec3(local*(crest-echo)*4.,crest+.48*echo)*amp;
}
void main(){
 vec2 p=wp.xz;vec2 uv=p*vec2(.0625,-.0625)+.5;
 vec3 pigment=texture2D(printed,uv).rgb;
 float ao=texture2D(shadow,uv).r;
 float layer=noise(p*vec2(1.48,2.47))*.55+noise(p*vec2(3.43,5.94))*.245+noise(p*vec2(9.,22.))*.13+noise(p*vec2(26.,54.))*.075;
 float pool=smoothstep(.51,.542,layer);float boundary=1.-smoothstep(.004,.021,abs(layer-.522));
 float grain=noise(p*127.);
 float flick=noise(p*vec2(18.,81.)+vec2(.3,time*.92));
 vec3 ring=drops(p*1.58,time*1.78)+drops(p.yx*1.14+3.1,time*1.27).yxz;
 float cover=step(p.x,3.)*step(-5.69,p.x)*step(p.y,1.57)*step(-5.44,p.y);
 ring*=1.-cover;
 vec2 m=mirrorCoord.xy/mirrorCoord.w*.5+.5;
 vec2 along=normalize(cameraPosition.xz-p+vec2(.0001));vec2 broad=vec2(along.y,-along.x);
 vec2 s=vec2(dot(p,broad),dot(p,along));
 float water=noise(vec2(p.x*4.5+p.y*2.2,p.y*49.)+vec2(0.,time*.62));
 vec2 wave=vec2(flick-.5,(water-.5)*2.2+(layer-.5)*.52);
 float blur=mix(.0078,.0021,pool)*(1.-raised*.33);
 m+=(wave+ring.xy*1.37)*(blur*1.21)+vec2(0.,.006*(grain-.5));
 vec2 off=vec2(blur*.29,blur);
 vec3 refl=texture2D(reflection,m).rgb*.32;
 refl+=.19*(texture2D(reflection,m+off).rgb+texture2D(reflection,m-off).rgb);
 refl+=.15*(texture2D(reflection,m+off*2.65).rgb+texture2D(reflection,m-off*2.65).rgb);
 float lum=max(max(refl.r,refl.b),refl.g);
 float edge=1.-smoothstep(.455,.5,max(abs(m.x-.5),abs(m.y-.5)));
 refl=mix(vec3(.12,.168,.34),refl,edge);
 vec3 sky=vec3(.16,.35,.62)*(.22+.52*layer);
 float front=spread(vec2(max(0.,abs(p.x+1.47)-3.71)*.86,(p.y-.99)*.46));
 float side=spread(vec2((p.x-2.44)*.59,max(0.,abs(p.y+1.29)-1.82)*.96));
 float white=spread((p-vec2(-4.78,1.57))*vec2(1.08,.66));
 float teal=spread((p-vec2(-7.1,1.39))*.58);
 float red=spread((p-vec2(2.96,-2.95))*vec2(.65,.87));
 float street=spread((p-vec2(5.3,-2.399))*.46);
 float booth=spread((p-vec2(-6.1,-2.8))*.69);
 float rear=spread((p-vec2(-.6,-5.68))*.52);
 vec3 spill=vec3(1.02,.53,.167)*front+vec3(.83,.38,.166)*side+vec3(.04,.72,1.06)*white+vec3(.025,.46,.64)*teal+vec3(.92,.146,.26)*red+vec3(.96,.53,.148)*street+vec3(.89,.24,.07)*booth+vec3(.06,.37,.56)*rear;
 float lines=smoothstep(.55,.73,pigment.g)*(1.-raised);
 vec3 base=pigment*(vec3(.272,.336,.567)+spill*(.79-raised*.27))+sky*.32+spill*.075+vec3(.01,.006,.024);
 base+=lines*vec3(.145,.159,.21);
 float fres=1.-normalize(cameraPosition-wp).y;
 float wet=(.255+fres*.36+.24*pool+grain*.04)*(1.-.43*raised)*(1.-.23*lines);
 vec3 shine=refl*(.48+lum*.89)*(1.+(grain-.5)*.31+(flick-.5)*.54);
 vec3 col=base*(1.-wet*.51)+wet*shine*(1.-base*.71);
 col+=spill*pool*.075+boundary*vec3(.038,.048,.072);
 col+=vec3(grain-.5)*.031;
 float mask=noise(p*vec2(1.07,1.473))*.67+noise(p*vec2(2.102,4.737))*.187+noise(p*vec2(8.31,19.34))*.088+noise(p*vec2(23.,31.))*.046;
 float inundated=smoothstep(.538,.56,mask);
 float lip=(1.-smoothstep(.002,.017,abs(mask-.552)))*smoothstep(.25,.73,flick);
 float shineRoad=(1.-raised)*(1.-.807*lines);
 vec3 cloud=vec3(.035,.082,.138)*(.61+layer*.43);
 col+=shineRoad*(inundated*(cloud+wet*shine*.195)+lip*vec3(.111,.18,.218));
 col*=mix(.107,1.,ao);
 col=min(col,.67+.31*(1.-exp(-max(col-.67,0.)*3.3)));
 col+=vec3(.53,.77,1.)*ring.z*(.24+.19*lum+.06*pool);
 gl_FragColor=vec4(col,1.);
}`;
export const quadVS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const blurFS = `
varying vec2 vUv;uniform sampler2D img;uniform vec2 axis;
vec3 sampleAt(vec2 uv){vec3 c=texture2D(img,uv).rgb;
 #ifdef EXTRACT
 float l=dot(c,vec3(.29,.54,.17));float v=max(c.r,max(c.g,c.b));
 return c*(.7*smoothstep(.62,.94,l)+.33*smoothstep(.91,1.,v))*c;
 #else
 return c;
 #endif
}
void main(){
 vec3 col=.227027*sampleAt(vUv);
 col+=.316216*(sampleAt(vUv+axis*1.384615)+sampleAt(vUv-axis*1.384615));
 col+=.07027*(sampleAt(vUv+axis*3.23077)+sampleAt(vUv-axis*3.23077));
 gl_FragColor=vec4(col,1.);
}`;
export const finalFS =
  `
varying vec2 vUv;uniform sampler2D img,depthMap,glowMap,wideMap;
uniform vec2 pix;uniform float aspect,cNear,cFar;
uniform mat4 unproject;uniform vec3 eye;
` +
  noise +
  `
float depth(vec2 offset){
 float d=texture2D(depthMap,vUv+offset*pix).x;
 return cNear*cFar/(cFar-d*(cFar-cNear));
}
void main(){
 vec2 uv=vUv-.5;vec2 screen=uv*vec2(aspect,1.);
 vec3 c=texture2D(img,vUv).rgb;
 float d=depth(vec2(0.));
 vec3 bg=mix(vec3(.035,.048,.122),vec3(.155,.238,.427),exp(-dot(screen,screen)*2.78));
 bg+=vec3(.049,.024,.078)*smoothstep(.18,.68,-uv.y);
 vec4 w=unproject*vec4(uv*2.,1.,1.);vec3 dir=normalize(w.xyz/w.w-eye);
 vec3 hit=eye+dir*((-1.49-eye.y)/min(-.0001,dir.y));
 vec2 dist=max(abs(hit.xz)-6.8,vec2(0.));
 float shad=exp(-dot(dist,dist)*.184)*smoothstep(.018,.22,-dir.y);
 bg*=1.-.77*shad;
 float farD=step(cFar*.98,d);
 vec3 beauty=mix(c,bg+c,farD);
 float rad=.79;
 float a=depth(vec2(rad,0.)),b=depth(vec2(-rad,0.)),e=depth(vec2(0.,rad)),f=depth(vec2(0.,-rad));
 float seam=max(abs(a+b-2.*d),abs(e+f-2.*d));
 float edge=smoothstep(.0024,.016,seam/d);
 float occl=0.;
 for(int i=0;i<7;i++){
 float an=float(i)*2.399;float r=2.7+float(i)*1.35;vec2 shift=vec2(cos(an),sin(an))*r;
 float dd=(d-depth(shift))/d;
 occl+=smoothstep(.001,.007,dd)*(1.-smoothstep(.01,.072,dd));}
 float ink=mix(.596,.252,smoothstep(.45,.96,max(c.r,c.g)));
 beauty=mix(beauty,vec3(.026,.036,.096),edge*ink*(1.-farD));
 beauty*=1.-.042*occl;
 vec3 bloom=texture2D(glowMap,vUv).rgb*.19+texture2D(wideMap,vUv).rgb*.239;
 beauty+=bloom*vec3(1.07,.92,.83)*(1.-.88*beauty);
 vec3 tone=beauty;
 beauty=mix(vec3(dot(tone,vec3(.22,.69,.09))),tone,1.16);
 beauty=beauty*1.018+vec3(.008,.003,.012);
 beauty+=vec3((hash(gl_FragCoord.xy)-.5)*.011);
 gl_FragColor=vec4(beauty,1.);
}`;
