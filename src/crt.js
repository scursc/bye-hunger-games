// CRT presenter: shows a 2D source canvas through curved CRT glass (WebGL2).
// CRT.init(glCanvas) -> false if WebGL2 is missing (caller then shows the source canvas as-is).
// CRT.set({curve, zoom, bezel, glass, px, py, flash}) changes the tube; CRT.toSource(x, y) maps a
// mouse point to source pixels through the same curve, or null when it lands on the bezel.
window.CRT = (() => {
  let gl, cv, tex, U = {}, srcW = 1, srcH = 1, ready = false;
  const P = {curve:.06, zoom:1, bezel:0, glass:0, px:1, py:1, flash:0};
  const VS = `#version 300 es
in vec2 a; out vec2 v;
void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform sampler2D S;
uniform vec2 R;                 // output size, px
uniform float T, K, Z, B, G, PX, PY, F, L0;
in vec2 v; out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 warp(vec2 p){              // screen [-1,1] (y down) -> source [-1,1]
  p /= Z;
  return p * (1. + vec2(K, K * 1.9) * p.yx * p.yx);
}
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  float A = R.x / R.y;
  vec2 p = vec2(v.x, 1. - v.y) * 2. - 1.;
  vec2 s = warp(p);
  float d = sdBox(s * vec2(A, 1.), vec2(A, 1.), .035 + K * .4) / 2.;   // >0 outside the tube
  vec2 q = s / vec2(max(PX, 1e-4), max(PY, 1e-4));                    // power-on/off squeeze
  vec2 uv = q * .5 + .5;
  // explicit LODs: implicit derivatives are undefined inside branches (and broke on SwiftShader)
  float ca = .0016 * dot(s, s), on = step(max(abs(q.x), abs(q.y)), 1.);
  vec3 c;
  c.r = textureLod(S, (q * (1. + ca)) * .5 + .5, L0).r;
  c.g = textureLod(S, uv, L0).g;
  c.b = textureLod(S, (q * (1. - ca)) * .5 + .5, L0).b;
  vec3 bl = textureLod(S, uv, L0 + 2.5).rgb * .42 + textureLod(S, uv, L0 + 4.).rgb * .34 + textureLod(S, uv, L0 + 5.6).rgb * .30;
  float lum = dot(c, vec3(.3, .55, .15));
  float pitch = 3. * Z;                                                // scanlines live on the glass
  float sc = .5 + .5 * cos(uv.y * R.y / pitch * 6.2832);
  c *= mix(1., .58 + .42 * sc, mix(.34, .1, smoothstep(.05, .8, lum)));
  c += bl * .55;
  c *= 1. + .012 * (hash(vec2(floor(T * 24.), 3.)) - .5);             // tiny flicker
  float band = fract(uv.y * .6 - T * .07);
  float bd = (band - .5) * 9.;
  c += vec3(1., .75, .4) * .025 * exp(-bd * bd);                      // slow rolling refresh band
  c += F * vec3(1., .86, .62);
  c *= on;
  float vig = pow(clamp(16. * uv.x * uv.y * (1. - uv.x) * (1. - uv.y), 0., 1.), .22);
  c *= mix(.55, 1., vig);
  c += (hash(gl_FragCoord.xy + fract(T * 7.13) * 91.) - .5) * .035;    // grain
  c += G * .05 * smoothstep(1.3, 0., length(p - vec2(-.62, -.7))) * (1. - smoothstep(-.02, .0, d));
  // bezel: dark plastic that catches the screen's glow near the glass
  vec3 glow = textureLod(S, clamp(s * .5 + .5, .002, .998), L0 + 6.).rgb;
  vec3 bez = mix(vec3(.012, .013, .015), vec3(.085, .09, .1), B * (.55 + .45 * smoothstep(.0, .35, -p.y * .5 + .5)));
  bez *= 1. - .55 * smoothstep(.0, .06, d) * (1. - B * .6);
  float od = max(d, 0.);                                               // only outside the glass (huge values inside wiped the picture via mix)
  bez += glow * (.55 * exp(-od * 55.) + B * .12 * exp(-od * 9.));
  float inside = 1. - smoothstep(-.0015, .0015, d);
  o = vec4(mix(bez, c, inside), 1.);
}`;
  function sh(type, src){ const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function init(canvas){
    cv = canvas;
    gl = canvas.getContext("webgl2", {antialias:false, alpha:false, premultipliedAlpha:false});
    if (!gl) return false;
    try {
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      for (const k of ["S","R","T","K","Z","B","G","PX","PY","F","L0"]) U[k] = gl.getUniformLocation(pr, k);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.S, 0);
    } catch (e) { console.warn("CRT shader failed:", e); return false; }
    return ready = true;
  }
  function upload(src){
    if (!ready) return;
    srcW = src.width; srcH = src.height;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function draw(t){
    if (!ready) return;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t);
    gl.uniform1f(U.K, P.curve); gl.uniform1f(U.Z, P.zoom); gl.uniform1f(U.B, P.bezel); gl.uniform1f(U.G, P.glass);
    gl.uniform1f(U.L0, Math.max(0, Math.log2(srcH / cv.height / P.zoom))); gl.uniform1f(U.PX, P.px); gl.uniform1f(U.PY, P.py); gl.uniform1f(U.F, P.flash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Same curve as the shader, so clicks land where the eye sees them.
  function toSource(x, y){
    const r = cv.getBoundingClientRect();
    let px = ((x - r.left) / r.width) * 2 - 1, py = ((y - r.top) / r.height) * 2 - 1;
    if (!ready) return {x:(px * .5 + .5) * srcW, y:(py * .5 + .5) * srcH};
    px /= P.zoom; py /= P.zoom;
    const sx = px * (1 + P.curve * py * py), sy = py * (1 + P.curve * 1.9 * px * px);
    if (Math.abs(sx) > 1 || Math.abs(sy) > 1) return null;
    return {x:(sx * .5 + .5) * srcW, y:(sy * .5 + .5) * srcH};
  }
  return {init, upload, draw, toSource, P, set:o => Object.assign(P, o), get ok(){ return ready; }};
})();
