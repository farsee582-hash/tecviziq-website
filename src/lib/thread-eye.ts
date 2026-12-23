import { MARK_PIECES } from "@/components/Logo";

/*
 * Draws the thread eye with WebGL2 (no libraries). See components/ThreadEye.tsx for how it is placed.
 * Every thread is a ribbon of K points stored in a texture; the graphics card does all the moving.
 */

type Options = { mode: "load" | "scroll"; lift: number; density: number; travel: boolean };
type Threads = { data: Float32Array; info: Float32Array; symbols: Float32Array; symbolRows: number; width: number; height: number; count: number };

const K = 24; // points per thread
const ROW = 40; // threads per texture row
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ───────── the threads themselves (built once, shared by every eye on the site) ───────── */

let seed = 7;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const uni = (a: number, b: number) => a + (b - a) * rnd();

const perm = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i; i--) {
    const j = (rnd() * (i + 1)) | 0;
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h: number, x: number, y: number, z: number) => {
  h &= 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return (h & 1 ? -u : u) + (h & 2 ? -v : v);
};
function noise(x: number, y: number, z: number) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  x -= X; y -= Y; z -= Z;
  const a = X & 255, b = Y & 255, c = Z & 255, u = fade(x), v = fade(y), w = fade(z);
  const A = perm[a] + b, AA = perm[A] + c, AB = perm[A + 1] + c, B = perm[a + 1] + b, BA = perm[B] + c, BB = perm[B + 1] + c;
  return mix(
    mix(mix(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), mix(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
    mix(mix(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), mix(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v),
    w,
  );
}

const MARK = { x: 418.4, y: 400.3, scale: 1.8 / 463.4 }; // the t, 1.8 units tall in the centre

/* What the centre of the eye can show. Each symbol is a few pieces, and each piece has a thread direction.
   Everything is drawn in the t's own coordinates (centre 418, 400). Service symbols are named by service slug. */
type Piece = { d: string; angle: number | ((x: number, y: number) => number) };
const bar = (x1: number, y1: number, x2: number, y2: number, w: number): Piece => {
  const angle = Math.atan2(y2 - y1, x2 - x1), dx = (-Math.sin(angle) * w) / 2, dy = (Math.cos(angle) * w) / 2;
  return { d: `M${x1 + dx} ${y1 + dy}L${x2 + dx} ${y2 + dy}L${x2 - dx} ${y2 - dy}L${x1 - dx} ${y1 - dy}Z`, angle };
};
const dotAt = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const UP = Math.PI / 2;
const SYMBOLS: Record<string, Piece[]> = {
  t: [
    { d: MARK_PIECES[0], angle: 1.42 },
    { d: MARK_PIECES[1], angle: -0.4636 },
    { d: MARK_PIECES[2], angle: (x, y) => Math.atan2(y - 446.6, x - 511.07) - UP },
  ],
  // rising arrow
  "digital-marketing": [bar(205, 560, 340, 425, 66), bar(318, 403, 430, 515, 66), bar(408, 537, 580, 300, 66), { d: "M640 205V395L460 262Z", angle: -0.94 }],
  // speech bubble
  "content-creation": [{ d: `M208 215H628V505H430L325 615V505H208Z${dotAt(318, 360, 30)}${dotAt(418, 360, 30)}${dotAt(518, 360, 30)}`, angle: 0 }],
  // mouse pointer
  "web-development": [{ d: "M280 180V580L376 494L436 632L508 600L447 466L572 458Z", angle: 0.98 }],
  // play button
  production: [{ d: "M285 190L635 400L285 610Z", angle: 0 }],
  // growing bars
  "business-intelligence": [bar(275, 605, 275, 470, 96), bar(418, 605, 418, 340, 96), bar(561, 605, 561, 200, 96)],
  // pen nib
  branding: [{ d: `M418 640L288 400L340 180H496L548 400Z${dotAt(418, 385, 36)}M411 421H425V640H411Z`, angle: UP }],
};
const NAMES = Object.keys(SYMBOLS);

/** Grows a thread inside one piece of a symbol, following that piece's direction until it meets the edge. */
function symbolThread(ctx: CanvasRenderingContext2D, pieces: { path: Path2D; angle: Piece["angle"] }[]) {
  const inside = (p: Path2D, x: number, y: number) => ctx.isPointInPath(p, x, y, "evenodd");
  for (;;) {
    const x = uni(200, 645), y = uni(168, 645);
    const piece = pieces.find((p) => inside(p.path, x, y));
    if (!piece) continue;
    const walk = (s: number) => {
      const out: [number, number][] = [];
      let px = x, py = y;
      const max = uni(8, 34);
      for (let i = 0; i < max; i++) {
        const a = typeof piece.angle === "number" ? piece.angle : piece.angle(px, py);
        px += Math.cos(a) * s;
        py += Math.sin(a) * s;
        if (!inside(piece.path, px, py)) break;
        out.push([px, py]);
      }
      return out;
    };
    const line = [...walk(-4).reverse(), [x, y] as [number, number], ...walk(4)];
    if (line.length > 4) return line;
  }
}

let shared: Promise<Threads> | null = null;
const threads = () => (shared ??= build());

async function build(): Promise<Threads> {
  const small = isSmall();
  const count = small ? 9000 : 17000;
  const width = K * ROW, height = Math.ceil(count / ROW);
  const data = new Float32Array(width * height * 4);
  const info = new Float32Array(count * 3); // thickness, when it joins (0 first … 1 last), symbol thread number or -1
  const symbolRows = Math.ceil(count / 10 / ROW);
  const symbols = new Float32Array(width * symbolRows * 4 * NAMES.length); // one layer per symbol
  const ctx = document.createElement("canvas").getContext("2d")!;
  const shapes = NAMES.map((n) => SYMBOLS[n].map(({ d, angle }) => ({ path: new Path2D(d), angle })));
  let slice = performance.now();

  for (let i = 0; i < count; i++) {
    // Work in short slices so the page stays responsive while the threads are made.
    if ((i & 63) === 0 && performance.now() - slice > 7) {
      await new Promise((r) => setTimeout(r));
      slice = performance.now();
    }
    const at = (j: number) => (((i / ROW) | 0) * width + (i % ROW) * K + j) * 4;

    // every tenth thread belongs to the symbol in the centre, and knows its place in all of them
    if (i % 10 === 0) {
      const n = i / 10, z = uni(0.1, 0.26), tone = uni(0.3, 0.68), ph = uni(0, 6.28), off = uni(-0.016, 0.016), sway = uni(0.008, 0.03);
      shapes.forEach((pieces, layer) => {
        const line = symbolThread(ctx, pieces);
        for (let j = 0; j < K; j++) {
          const f = (j / (K - 1)) * (line.length - 1), a = Math.floor(f), b = Math.min(line.length - 1, a + 1);
          const o = ((layer * symbolRows + ((n / ROW) | 0)) * width + (n % ROW) * K + j) * 4;
          const wave = Math.sin(ph + j * 0.34) * sway + off;
          symbols[o] = (mix(line[a][0], line[b][0], f - a) - MARK.x) * MARK.scale + wave;
          symbols[o + 1] = -(mix(line[a][1], line[b][1], f - a) - MARK.y) * MARK.scale + wave;
          symbols[o + 2] = z + Math.sin((j / (K - 1)) * Math.PI) * 0.05;
          symbols[o + 3] = tone;
        }
      });
      info[i * 3] = uni(1.1, 1.9);
      info[i * 3 + 1] = uni(0.72, 1);
      info[i * 3 + 2] = n;
      continue;
    }

    const kind = uni(0.1, 1);
    // the iris: [from radius, to radius, height, wave height, thickness, pattern, waviness]
    const [r0, r1, z0, amp, rad, sd, wav] =
      kind < 0.25 ? [0.05, 1.5, -0.02, 0.14, 1.0, 3, 1.5]
      : kind < 0.76 ? [0.98, 3.3, 0, 0.5, 0.9, 1, 0.8]
      : kind < 0.93 ? [0.92, 2.0, 0.1, 0.42, 1.2, 5, 1.5]
      : [1.6, 3.25, 0.22, 0.4, 1.6, 8, 1.2];
    const centre = kind < 0.25;
    const a = uni(0, 6.28318), A = r0 + (centre ? uni(0, 0.7) : uni(-0.05, 0.14)), B = r1 + uni(-0.18, 0.12);
    const ph = uni(0, 6.28), tw = uni(-0.05, 0.05) + (centre ? 0.7 : 0), zz = uni(-0.06, 0.06);
    info[i * 3 + 2] = -1;
    info[i * 3] = rad * uni(0.8, 1.2);
    // woven round like a clock hand, a little unevenly
    info[i * 3 + 1] = clamp(((a / 6.28318 + 0.25) % 1) * 0.62 + uni(0, 0.2));
    for (let j = 0; j < K; j++) {
      const t = j / (K - 1), r = mix(A, B, t), vx = Math.cos(a) * r * 1.6 + sd, vy = Math.sin(a) * r * 1.6;
      const n = noise(vx, vy, sd + 0.37), n2 = noise(vx * 2.7 + 9, vy * 2.7 + 3, sd * 2.7 + 1);
      const aa = a + tw * t + wav * (n * 0.16 + n2 * 0.07) * (0.3 + t) + 0.008 * Math.sin(ph + t * 17);
      const px = Math.cos(aa) * r, py = Math.sin(aa) * r, o = at(j);
      const c = (r - 1) / 2.35 + 0.275 * (noise(px * 1.5, py * 1.5, 3.3) * 0.75 + noise(px * 3, py * 3, 7.7) * 0.4 + noise(px * 6, py * 6, 1.1) * 0.2);
      data[o] = px;
      data[o + 1] = py;
      data[o + 2] = z0 + zz + amp * (Math.sin(t * Math.PI) * 0.42 + n * 0.34 + n2 * 0.18) - 0.5 * t ** 6;
      data[o + 3] = clamp(c * 1.16, 0.1 + 0.07 * Math.abs(n2), 0.74);
    }
  }
  return { data, info, symbols, symbolRows, width, height, count };
}

const isSmall = () => (matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700) || innerWidth < 600;

/* ───────── shaders ───────── */

/*
 * Every thread follows one path, and is always joined to an eye:
 *   from above the page → wound clockwise onto eye A → unwound from A → down the page → wound onto eye B.
 * `form` runs the first part (opening), `trip` the second (scrolling). A and B are (x, y, size).
 */
const VERTEX = `#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;
uniform sampler2D T;uniform sampler2DArray M;uniform ivec3 shape;uniform float morph;uniform mat4 V,P,G,LM;uniform vec3 eye,A,B;uniform float rad,thin,keep,bend,time,form,trip,above;uniform vec4 ptr;uniform bool shadow;
layout(location=0) in vec3 w;
out vec3 vn,vs,vp;out float vu,vc,vh,vf;out vec4 vl;
const float PI=3.14159265;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
vec4 tx(int j,bool b){j=clamp(j,0,${K - 1});
 if(w.z>=0.){
  int m=int(w.z);ivec2 q=ivec2((m%${ROW})*${K}+j,m/${ROW});if(!b)return texelFetch(M,ivec3(q,shape.x),0);
  if(morph>=1.)return texelFetch(M,ivec3(q,shape.z),0);
  // changing symbol: lift off, swirl over and settle into the next one
  float s=hash(w.z),k=smoothstep(0.,1.,clamp(morph*1.6-s*.6,0.,1.)),h=sin(k*PI),g=h*(.9+s);vec4 d=mix(texelFetch(M,ivec3(q,shape.y),0),texelFetch(M,ivec3(q,shape.z),0),k);
  d.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*d.xy*(1.+h*(.25+.5*s));d.z+=h*(.2+.3*s);return d;}
 return texelFetch(T,ivec2((gl_InstanceID%${ROW})*${K}+j,gl_InstanceID/${ROW}),0);}
// a point on an eye, x of the way (0 woven … 1 at the right-hand rim, where threads join and leave)
vec3 coil(int j,bool b,bool leaving,float x,float R){
 vec3 p=tx(j,b).xyz;float r=length(p.xy)+1e-4,a=atan(p.y,p.x);
 float sway=.012*sin(time*.9+r*3.+a*5.);p.xy+=vec2(-p.y,p.x)*sway*smoothstep(.2,1.4,r);p.z+=.02*sin(time*.7+a*3.+r*2.);
 vec2 e=p.xy-ptr.xy;float f=exp(-dot(e,e)*5.)*ptr.z;p.xy+=normalize(e+1e-4)*f*.12;p.z-=f*.2;
 if(x<=0.)return p;
 vec2 o=tx(0,b).xy;float base=mod(atan(o.y,o.x),2.*PI),turn=base+mod(a-base+PI,2.*PI)-PI;if(!leaving)turn-=2.*PI;
 float g=turn*(1.-mix(x*x,x,.35)),q=smoothstep(0.,1.,x),D=mix(r,R,smoothstep(0.,.75,x));
 return vec3(cos(g)*D,sin(g)*D,mix(p.z,(hash(float(gl_InstanceID)+.3)-.5)*.7,q)+.45*sin(x*PI));}
// where point j is now: on the page (returned), and relative to its own eye (l). f = 1 on the open run between eyes
vec3 pt(int j,out vec3 l,out float f,out float size){
 float t=float(clamp(j,0,${K - 1}))/${K - 1}.,id=float(gl_InstanceID),h=hash(id),h2=hash(id+.5),R=3.3+.75*h*h;f=0.;
 float go=clamp((trip-.61*w.y-.09*t*(.45+.55*h2))/.3,0.,1.),x;vec3 from,to;
 vec3 rim=(G*vec4(R,0.,(hash(id+.3)-.5)*.7,1.)).xyz;
 if(go<=0.){
  float u=clamp((form*1.52-w.y-.13*t*(.45+.55*h2))/.38,0.,1.);size=A.z;
  if(u>=.45){l=(G*vec4(coil(j,false,false,1.-(u-.45)/.55,R),1.)).xyz;return vec3(A.xy,0.)+l*A.z;}
  x=u/.45;to=vec3(A.xy,0.)+rim*A.z;from=to+vec3((h2-.5)*2.,above,0.);l=rim+vec3(0.,9.*(1.-x),0.);
 }else{
  if(go<.3){size=A.z;l=(G*vec4(coil(j,false,true,go/.3,R),1.)).xyz;return vec3(A.xy,0.)+l*A.z;}
  if(go>.7){size=B.z;l=(G*vec4(coil(j,true,false,(1.-go)/.3,R),1.)).xyz;return vec3(B.xy,0.)+l*B.z;}
  x=(go-.3)/.4;size=mix(A.z,B.z,x);from=vec3(A.xy,0.)+rim*A.z;to=vec3(B.xy,0.)+rim*B.z;l=rim+vec3(0.,x<.5?-18.*x:18.*(1.-x),0.);
 }
 // the open run: a loose, slowly swaying skein
 float s=smoothstep(0.,1.,x);vec3 p=vec3(mix(from.x,to.x,s),mix(from.y,to.y,x),mix(from.z,to.z,x));
 float open=sin(x*PI);f=smoothstep(0.,.25,x)*smoothstep(1.,.75,x);
 p.x+=open*open*size*(bend+.55*sin(p.y*.42+time*.35)+(h2-.5)*1.3+.22*sin(p.y*(.7+h)+h*30.+time*.5));p.z+=open*(h-.5)*.8;
 return p;}
void main(){int j=gl_VertexID/2;float u=float(gl_VertexID&1)*2.-1.,f,sz,q;vec3 l,m;
 vec3 wp=pt(j,l,f,sz),n=pt(min(j+1,${K - 1}),m,q,q)-pt(max(j-1,0),m,q,q);vec4 d=tx(j,trip>.5);
 vec3 tg=normalize(n+vec3(0.,1e-6,0.)),vd=normalize(eye-wp),sd=normalize(cross(tg,vd));float t=float(j)/${K - 1}.;
 float r=max(.0068*sz,thin)*rad*w.x*(1.15-.65*t)*(.62+.5*min(1.,float(j)/3.));
 r*=mix(1.,step(hash(float(gl_InstanceID)+.9),keep),smoothstep(.0,.7,f)); // only some threads show on the open run, so each one can be seen
 wp+=sd*u*r;l+=sd*u*r/sz;vs=sd;vn=normalize(cross(sd,tg));if(dot(vn,vd)<0.)vn=-vn;vp=wp;vu=u;vc=d.w;vh=d.z;vf=f;vl=LM*vec4(l,1.);gl_Position=shadow?vl:P*V*vec4(wp,1.);}`;

const FRAGMENT = `#version 300 es
precision highp float;precision highp sampler2DShadow;
uniform sampler2DShadow S;uniform vec3 eye,L;uniform float texel;uniform bool shadow;
uniform float soft;in vec3 vn,vs,vp;in float vu,vc,vh,vf;in vec4 vl;out vec4 o;
vec3 ramp(float x){vec3 c=mix(vec3(.95,.95,1.),vec3(.60,.63,1.),smoothstep(.09,.24,x));c=mix(c,vec3(.22,.25,.95),clamp((x-.22)/.16,0.,1.));c=mix(c,vec3(.045,.066,.62),clamp((x-.36)/.26,0.,1.));return mix(c,vec3(.012,.018,.25),clamp((x-.6)/.25,0.,1.));}
void main(){if(shadow){o=vec4(1.);return;}
 vec3 n=normalize(vs*vu+vn*sqrt(max(0.,1.-vu*vu))),v=normalize(eye-vp),a=ramp(vc);
 vec3 s=vl.xyz*.5+.5;s.z-=.0022;float sh=0.;for(int i=0;i<5;i++){vec2 k=vec2[5](vec2(0.),vec2(1.3,.5),vec2(-.5,1.3),vec2(-1.3,-.5),vec2(.5,-1.3))[i]*texel*1.6;sh+=texture(S,vec3(s.xy+k,s.z));}sh/=5.;
 sh=mix(sh,1.,.62*(1.-smoothstep(.1,.24,vc))); // shadows stay light on the pale centre
 float ao=mix(.5,1.,smoothstep(-.42,.3,vh));
 float k=max(0.,dot(n,L)),f=max(0.,dot(n,normalize(vec3(7.,-3.,4.)))),b=max(0.,dot(n,normalize(vec3(0.,-7.,3.)))),l=max(0.,dot(n,normalize(vec3(-7.,-1.,2.))));
 vec3 c=a*(vec3(1.42,1.40,1.38)*k*sh+ao*(vec3(.24,.26,.5)*f+vec3(.2,.21,.32)*b+vec3(.18,.19,.3)*l+vec3(.3,.3,.36)));
 c+=vec3(.07)*pow(max(0.,dot(n,normalize(L+v))),26.)*sh;
 c=1.-exp(-c*1.5);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.3);
 float fd=1.-vf*soft;o=vec4(c*fd,fd);}`;

/* ───────── small matrix kit ───────── */

type V3 = number[];
const sub = (a: V3, b: V3) => a.map((x, i) => x - b[i]);
const unit = (a: V3) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const cross = (a: V3, b: V3) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (e: V3, a: V3) => {
  const z = unit(sub(e, a)), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
};
const mul = (a: number[], b: number[]) => {
  const o = Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};

const CAMERA = 12; // distance from the eye
const EYE = 6.7; // eye diameter in scene units
const LIGHT = unit([-5, 6, 7]);
const LIGHT_MATRIX = mul([1 / 3.9, 0, 0, 0, 0, 1 / 3.9, 0, 0, 0, 0, -2 / 14, 0, 0, 0, -20 / 14, 1], look(LIGHT.map((x) => x * 10), [0, 0, 0]));

/** True once the opening animation has gone (or was skipped). */
const introGone = () => {
  const el = document.querySelector(".intro");
  return !el || document.documentElement.classList.contains("intro-seen") || el.hasAttribute("data-done") || getComputedStyle(el).visibility === "hidden";
};

/* ───────── one eye on the page ───────── */

export function mountEye(host: HTMLElement, { mode, lift, density, travel }: Options) {
  const section = travel ? host.closest<HTMLElement>("[data-journey]")! : host.parentElement!;
  // travelling threads have two eyes: they unwind from the first and wind onto the last
  const eyes = [...section.querySelectorAll<HTMLElement>("[data-eye]")].filter((e) => e.offsetWidth);
  if (!eyes.length) return; // no eye here, or hidden at this screen size
  const first = eyes[0], second = travel ? eyes.at(-1)! : null;
  const alone = first === second; // travelling, but the first eye is missing (a video took its place)
  const goal = travel ? section.querySelector("[data-eye-goal]") : null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const small = isSmall();
  let gl: WebGL2RenderingContext | null = null;
  let dead = false, visible = false, raf = 0, starting = false;

  const still = () => {
    if (dead) return;
    canvas.remove();
    for (const eye of eyes) {
      const img = new Image();
      img.src = "/eye.webp";
      img.alt = "";
      img.style.cssText = "display:block;max-width:none;mix-blend-mode:multiply;width:105%;margin:-2.5%";
      eye.replaceChildren(img);
    }
  };

  const begin = async () => {
    starting = true;
    const made = await threads();
    if (dead) return;
    gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
    if (!gl) return still();
    host.append(canvas);
    try {
      run(gl, made);
    } catch (e) {
      console.error(e);
      still();
    }
  };

  let play = () => {};
  const watch = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible && !starting) begin();
      if (visible) play();
    },
    { rootMargin: "250px 0px" },
  );
  watch.observe(section);
  const undo: (() => void)[] = [() => eyes.forEach((e) => e.replaceChildren())];
  const on = (t: EventTarget, name: string, fn: (e: never) => void) => {
    t.addEventListener(name, fn as EventListener, { passive: true });
    undo.push(() => t.removeEventListener(name, fn as EventListener));
  };

  function run(gl: WebGL2RenderingContext, made: Threads) {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
    gl.useProgram(program);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const names = ["V", "P", "G", "eye", "A", "B", "rad", "thin", "keep", "bend", "time", "form", "trip", "above", "ptr", "shadow", "shape", "morph", "soft"] as const;
    const U = Object.fromEntries(names.map((n) => [n, u(n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, made.width, made.height, 0, gl.RGBA, gl.FLOAT, made.data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, made.info, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA32F, made.width, made.symbolRows, NAMES.length, 0, gl.RGBA, gl.FLOAT, made.symbols);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.NEAREST);

    const SM = small ? 1024 : 2048;
    const depth = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.uniform1i(u("T"), 0);
    gl.uniform1i(u("S"), 1);
    gl.uniform1i(u("M"), 2);
    gl.uniformMatrix4fv(u("LM"), false, LIGHT_MATRIX);
    gl.uniform3fv(u("L"), LIGHT);
    gl.uniform1f(u("texel"), 1 / SM);

    let count = Math.round(made.count * density), dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2);
    let W = 1, H = 1, changed = true;
    const measure = () => {
      W = Math.max(1, host.clientWidth);
      H = Math.max(1, host.clientHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      changed = true;
      play();
    };
    /** Centre and size of an eye, inside the canvas. */
    const place = (e: HTMLElement, h: DOMRect) => {
      const a = e.getBoundingClientRect();
      return { x: a.left - h.left + a.width / 2, y: a.top - h.top + a.width / 2, s: a.width / EYE };
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(host);
    eyes.forEach((e) => sizes.observe(e));
    undo.push(() => sizes.disconnect());

    // the symbol to show and where to look can change at any time through data-shape and data-look
    const symbol = (e: HTMLElement) => Math.max(0, NAMES.indexOf(e.dataset.shape ?? "t"));
    const wanted = () => symbol(second ?? first);
    let from = wanted(), to = from, morph = 1;
    const notes = new MutationObserver(() => {
      changed = true;
      play();
    });
    notes.observe(second ?? first, { attributeFilter: ["data-shape", "data-look"] });
    undo.push(() => notes.disconnect());

    const pointer = { x: 0, y: 0, t: -1e9 };
    const gaze = { x: 0, y: 0 };
    let active = { x: 0, y: 0, s: 1 };
    let wander = [0, 0], nextLook = 0, poke = 0, burst = 0, form = 0, trip = -1, age = 0, last = 0, heavy = 0, frames = 0;
    on(window, "pointermove", (e: PointerEvent) => Object.assign(pointer, { x: e.clientX, y: e.clientY, t: performance.now() }));
    on(section, "pointerdown", (e: PointerEvent) => {
      const h = host.getBoundingClientRect();
      if (Math.hypot(e.clientX - h.left - active.x, e.clientY - h.top - active.y) < active.s * 3.3) burst = 1;
    });
    on(canvas, "webglcontextlost", () => still());

    const frame = (now: number) => {
      raf = 0;
      if (dead || !visible) return;
      const raw = now - last, dt = Math.min(0.05, raw / 1000), F = (r: number) => 1 - Math.exp(-r * dt);
      last = now;
      const h = host.getBoundingClientRect();

      // how much is wound on: `form` for the opening, `trip` for the way down the page
      const b = second ? place(second, h) : null, a = b && alone ? { x: b.x, y: -b.s * 12, s: b.s } : place(first, h);
      let way = 0;
      if (calm) form = 1;
      else if (mode === "load") {
        if (age > 0 || introGone()) age += dt;
        form = alone ? 1 : 1 - (1 - clamp(age / 3.6)) ** 2;
      } else {
        const seen = clamp((innerHeight - (h.top + a.y - a.s * 3.3)) / (innerHeight * 0.42));
        form += (seen - form) * F(5);
      }
      if (goal) {
        const top = section.getBoundingClientRect().top;
        way = clamp(-top / (goal.getBoundingClientRect().top - top + innerHeight * 0.06));
        if (calm) way = way > 0.6 ? 1 : 0;
      } else if (mode === "load" && !calm) way = clamp(-h.top / (h.height * 0.9)) * 0.9;
      trip = trip < 0 || calm ? way : trip + (way - trip) * F(9);
      if (Math.abs(way - trip) < 0.0005) trip = way;
      const onB = !!b && trip > 0.6;
      active = onB ? b : a;
      const { x: cx, y: cy } = active;
      const next = wanted();
      if (calm) [from, to, morph] = [next, next, 1];
      else if (morph < 1) morph = Math.min(1, morph + dt * (next === to ? 0.85 : 2));
      else if (next !== to) [from, to, morph] = [to, next, 0];
      burst *= Math.exp(-1.5 * dt);
      const woven = onB ? form : form * (1 - 0.42 * burst), gone = onB ? trip * (1 - 0.4 * burst) : trip;

      // look at the pointer, or glance around when it rests
      const idle = now - pointer.t > 3500, ex = pointer.x - h.left - cx, ey = pointer.y - h.top - cy;
      let gx = 0, gy = 0;
      if (!calm && idle) {
        if (now > nextLook) {
          wander = [Math.random() * 1.3 - 0.65, Math.random() * 0.9 - 0.45];
          nextLook = now + 1300 + Math.random() * 2600;
        }
        const at = (onB ? second : first)!.dataset.look?.split(",").map(Number);
        [gx, gy] = at ? [at[0] + wander[0] * 0.12, at[1] + wander[1] * 0.12] : wander;
      } else if (!calm) {
        gx = clamp(ex / (innerWidth * 0.5), -1.2, 1.2);
        gy = clamp(-ey / (innerHeight * 0.6), -1, 1);
      }
      gy = clamp(gy * (1 - Math.abs(lift) * 0.5) + lift, -1.3, 1.3);
      gaze.x += (gx - gaze.x) * F(8);
      gaze.y += (gy - gaze.y) * F(8);
      const ya = gaze.x * 0.32, pi = -gaze.y * 0.28;
      const cY = Math.cos(ya), sY = Math.sin(ya), cP = Math.cos(pi), sP = Math.sin(pi), D = 3.1;
      const G = [cY, 0, -sY, 0, sY * sP, cP, cY * sP, 0, sY * cP, -sP, cY * cP, 0, sY * cP * D, -sP * D, cY * cP * D - D, 1];
      poke += ((!calm && !idle ? 1 : 0) - poke) * F(5);

      // the camera faces the eye in use, and slides from one to the other between them
      const slide = b ? clamp((gone - 0.35) / 0.45) : 0, k = slide * slide * (3 - 2 * slide);
      const mid = b ? { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), s: mix(a.s, b.s, k) } : a, scale = mid.s;
      const spot = (e: typeof a) => [(e.x - mid.x) / scale, (mid.y - e.y) / scale, e.s / scale] as const;
      const near = 0.5, far = 40;
      const P = [(2 * scale * CAMERA) / W, 0, 0, 0, 0, (2 * scale * CAMERA) / H, 0, 0, 1 - (2 * mid.x) / W, (2 * mid.y) / H - 1, -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0];
      const V = look([0, 0, CAMERA], [0, 0, 0]);
      // threads never get thinner than about one screen pixel
      gl.uniform1f(U.thin, 0.62 / (scale * dpr));
      gl.uniform1f(U.rad, Math.min(1.5, Math.sqrt((small ? 9000 : 17000) / count)));
      gl.uniform3f(U.A, ...spot(a));
      // on its own, an eye sends its threads off the bottom of the section
      gl.uniform3f(U.B, ...spot(b ?? { ...a, y: a.y + H + a.s * 8 }));
      gl.uniform1f(U.above, (Math.max(0, a.y) + a.s * 5) / scale);
      gl.uniform1f(U.trip, gone);
      gl.uniform1f(U.keep, small ? 0.07 : 0.16);
      gl.uniform1f(U.bend, small ? 0.1 : -0.55); // computers: lean in from the edge of the screen
      gl.uniform1f(U.soft, small ? 0.5 : 0);
      gl.uniformMatrix4fv(U.V, false, V);
      gl.uniformMatrix4fv(U.P, false, P);
      gl.uniformMatrix4fv(U.G, false, G);
      gl.uniform1f(U.time, calm ? 0 : now / 1000);
      gl.uniform1f(U.form, woven);
      gl.uniform3i(U.shape, symbol(first), from, to);
      gl.uniform1f(U.morph, morph);
      gl.uniform4f(U.ptr, ex / active.s - G[12], -ey / active.s - G[13], poke, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, SM, SM);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(U.shadow, 1);
      gl.uniform3fv(U.eye, LIGHT.map((v) => v * 10));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, K * 2, count);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.uniform1i(U.shadow, 0);
      gl.uniform3f(U.eye, 0, 0, CAMERA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, K * 2, count);
      gl.disable(gl.BLEND);

      // slower machines: fewer pixels first, then fewer threads
      if (raw < 200 && ++frames && raw > 24) heavy++;
      if (frames >= 50) {
        if (heavy > 22) {
          if (dpr > 1) dpr = Math.max(1, dpr * 0.78);
          else if (count > 6000) count = Math.round(count * 0.75);
          measure();
        }
        frames = heavy = 0;
      }
      const again = !calm || changed;
      changed = false;
      if (again) play();
    };
    play = () => {
      if (!raf && !dead && visible) raf = requestAnimationFrame(frame);
    };
    measure();
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    watch.disconnect();
    undo.forEach((f) => f());
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    host.replaceChildren();
  };
}
