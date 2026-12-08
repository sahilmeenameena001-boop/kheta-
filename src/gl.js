// Hero backdrop: a fluted column relief (the Ionic column from the logo) lit by a brass lamp that
// follows the pointer. Plain WebGL, one full-screen triangle. Pauses when off-screen.
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLamp;
uniform float uIntro;
uniform float uFlute;

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  float x=gl_FragCoord.x/uFlute;
  float col=floor(x);
  float f=fract(x);
  float c=f*2.-1.;
  // a concave flute with a flat fillet between grooves
  float fillet=smoothstep(.82,.96,abs(c));
  vec3 n=normalize(vec3(c*.95,0.,sqrt(max(1.-c*c*.9,0.))));
  n=normalize(mix(n,vec3(0.,0.,1.),fillet));
  // slight marble wobble along each flute
  n.xy+= (noise(vec2(col*3.1,uv.y*6.+uTime*.05))-.5)*.12;
  n=normalize(n);

  vec2 p=vec2(uv.x*aspect,uv.y);
  vec2 m=vec2(uLamp.x*aspect,uLamp.y);
  vec3 L=normalize(vec3(m-p,.42));
  float diff=max(dot(n,L),0.);
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float spec=pow(max(dot(n,H),0.),48.);
  float d=length(m-p);
  float fall=exp(-d*d*1.6);

  vec3 ink=vec3(.051,.086,.157);
  vec3 navy=vec3(.105,.16,.29);
  vec3 brass=vec3(.86,.70,.48);

  vec3 colr=ink+navy*diff*(.16+fall*.72);
  colr+=brass*spec*fall*.42;
  colr+=brass*fillet*.05*(.3+fall);

  // shafts fade into the dark at the top and the bottom
  float v=smoothstep(0.,.45,uv.y)*smoothstep(1.05,.55,uv.y);
  colr=mix(ink,colr,.25+.75*v);

  // intro: flutes rise from the floor one by one
  float rise=uIntro*1.6-hash(vec2(col,1.))*.5;
  colr=mix(ink,colr,smoothstep(rise,rise-.12,uv.y));

  colr+=(hash(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.025;
  gl_FragColor=vec4(colr,1.);
}`;

export function fluteLight(canvas, { reduced = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['uRes', 'uTime', 'uLamp', 'uIntro', 'uFlute'].map((k) => [k, gl.getUniformLocation(prog, k)]));

  const state = { intro: reduced ? 1 : 0, lamp: [0.72, 0.62], target: [0.72, 0.62], pointer: false };
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  const host = canvas.parentElement;
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    state.pointer = true;
  });
  host.addEventListener('pointerleave', () => (state.pointer = false));

  let visible = true,
    raf = 0;
  const t0 = performance.now();
  const frame = (now) => {
    const t = (now - t0) / 1000;
    if (!state.pointer) state.target = [0.62 + Math.sin(t * 0.23) * 0.25, 0.55 + Math.cos(t * 0.31) * 0.22];
    state.lamp[0] += (state.target[0] - state.lamp[0]) * 0.05;
    state.lamp[1] += (state.target[1] - state.lamp[1]) * 0.05;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, t);
    gl.uniform2f(u.uLamp, state.lamp[0], state.lamp[1]);
    gl.uniform1f(u.uIntro, state.intro);
    gl.uniform1f(u.uFlute, Math.max(26, Math.min(54, canvas.width / dpr / 28)) * dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible && !reduced) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(frame);
  }).observe(canvas);
  raf = requestAnimationFrame(frame);
  return state; // tween state.intro from 0 to 1 to raise the flutes
}
