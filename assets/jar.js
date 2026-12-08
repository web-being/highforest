// The High Forest 130 g jar in three dimensions, for a page to stand, turn and tip as it likes.
// Its outline is measured from the shop's photographs (tools/jars.py cuts them out): 1.57 radii high,
// the lid half a radius of that, the neck 0.86 of the body, the label from 0.72 to 1.42 radii below
// the top, and under the label a foot 0.81 of the body. tools/stills.mjs lays the drawn outline over the
// photographed one. The label is the photographed one, re-inked sharp by tools/labels.py. The light is ours:
// a softbox to the upper left, a strip light to the right, and the page's own ground for a floor.
// What cannot be known from a photograph taken from the front is left plain: the back of the label.
//
//   const draw = await jars(canvas)                       // one WebGL2 context; throws where there is none
//   draw.size(width, height, pixelRatio)                  // the canvas in CSS pixels
//   draw([{ id, x, y, h, turn, tip, roll, a, shadow }], ground)
//     id      'sunshine' | 'soothing-berry' | 'grounding-rest'
//     x, y, h centre and height on the canvas, CSS pixels
//     turn    about its own axis; tip, its top toward the eye; roll, clockwise on the page (radians)
//     a       opacity; shadow, the strength of the soft shadow under it (both 0..1)
//     ground  the colour it stands before, linear RGB: it lights the jar from below
const { PI, cos, sin, min, round } = Math

const HT = 1.573, LID = 1.073                 // in radii: the jar's height; where the lid ends above the base
const LABEL = [.856, .155]                    // the label's top and bottom above the base
const SPAN = PI                              // the label art runs the whole way round: this far either side of the front (tools/labels.py)
const EYE = 7.5                               // the eye, in radii from the axis
const TURNS = 128                             // facets round the jar
export const IDS = ['sunshine', 'soothing-berry', 'grounding-rest']
// honey as the photographs show it: seen through the whole jar, and where the way through is short (sRGB)
const HONEY = { sunshine: [[80, 42, 10], [232, 150, 34]], 'soothing-berry': [[88, 44, 12], [226, 128, 30]], 'grounding-rest': [[24, 17, 10], [108, 58, 16]] }
const FILL = [.93, .79, .006]                  // the honey: its radius in the body and in the neck, and how thick the glass is under it

const lin = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
const arc = (cx, cy, r, a, b, n = 10, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [cx + r * cos(t), cy + ry * sin(t)] })
// the outline, from the axis outward and down: [material, points as (radius, height above the base)]. 0 lid, 1 glass, 2 label
const PARTS = [
  [0, [[0, HT - .012], [.80, HT - .012], [.85, HT], [.962, HT], ...arc(.962, HT - .04, .04, 90, 0), [1.002, LID + .034], ...arc(1, LID + .017, .017, 80, -90, 6), [.86, LID]]],
  [1, [[.9, LID + .02], [.9, 1.029], [.884, 1.013], [.858, 1.005], [.858, .949], ...arc(.86, .859, .14, 91, 0, 12, .09), [1, .827]]],
  [2, [[1.003, LABEL[0]], [1.003, LABEL[1]]]],
  [1, [[1, .177], [1, .16], ...arc(.975, .16, .025, 0, -90, 5), [.86, .128], [.838, .114], [.835, .1], [.814, .09], [.81, .03], ...arc(.785, .03, .025, 0, -90, 5), [.72, .005], [.7, .018], [0, .018]]],
]

const mesh = () => {
  const v = [], ix = []
  for (const [m, pts] of PARTS) {
    const base = v.length / 7
    pts.forEach(([r, y], i) => {
      const [r0, y0] = pts[i ? i - 1 : 0], [r1, y1] = pts[min(i + 1, pts.length - 1)]
      const k = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y0 - y1) / k, ny = (r1 - r0) / k     // outward of the way the outline runs
      for (let j = 0; j <= TURNS; j++) {
        const a = j / TURNS * 2 * PI
        v.push(r * sin(a), y, r * cos(a), nr * sin(a), ny, nr * cos(a), m)
      }
    })
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < TURNS; j++) {
      const a = base + i * (TURNS + 1) + j, b = a + TURNS + 1
      ix.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  return [new Float32Array(v), new Uint16Array(ix)]
}

const VERT = `#version 300 es
layout(location = 0) in vec3 at; layout(location = 1) in vec3 out_; layout(location = 2) in float of;
uniform mat3 pose;
uniform vec4 place;               // centre on the canvas, pixels to a radius, the eye's distance
uniform vec2 view;
out vec3 pm, nm, pv; out float mat;
void main() {
  vec3 p = pose * (at - vec3(0., ${HT / 2}, 0.));
  float w = place.w - p.z;
  vec2 px = place.xy + vec2(p.x, -p.y) * place.w / w * place.z;
  gl_Position = vec4((px / view * 2. - 1.) * vec2(w, -w), -p.z / 3. * w, w);
  pm = at; nm = out_; pv = vec3(p.xy, p.z - place.w); mat = of;
}`

const FRAG = `#version 300 es
precision highp float;
in vec3 pm, nm, pv; in float mat;
uniform mat3 pose;
uniform sampler2D art;
uniform vec3 plain, deep, glow, ground;
uniform float alpha;
out vec4 o;
const vec3 KEY = normalize(vec3(-.55, .55, .63)), FILL = normalize(vec3(.8, .15, .58)), FAR = normalize(vec3(.78, -.25, .3));
const vec3 GOLD = vec3(.56, .56, .2);

float band(float x, float a, float b, float s) { return smoothstep(a - s, a + s, x) * (1. - smoothstep(b - s, b + s, x)); }
// the room, seen in direction d by a surface that blurs it over s radians
vec3 studio(vec3 d, float s) {
  float az = atan(d.x, d.z), el = asin(clamp(d.y, -1., 1.));
  vec3 c = mix(ground * .6 + .012, vec3(.085, .09, .1), smoothstep(-.3 - s, .12 + s, el));   // the ground below, a dim room above
  c += vec3(5.4, 5.2, 4.9) * band(az, -1.42, -.5, .06 + s) * band(el, -.02, 1.02, .08 + s);     // a softbox, upper left
  c += vec3(4.4, 4.6, 4.9) * band(az, .8, 1., .02 + s) * band(el, -.45, 1.15, .1 + s);          // a strip light, right
  c += vec3(.9) * smoothstep(1. - s, 1.4, el);                                                  // a panel overhead
  c += vec3(1.3, 1.2, 1.05) * band(abs(az), 2.45, 3.2, .16 + s) * band(el, -.1, .75, .2 + s);   // light from behind
  return c;
}
float grain(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(fract(sin(i * 127.1) * 43758.5453), fract(sin((i + 1.) * 127.1) * 43758.5453), f) - .5; }

void main() {
  vec3 Nm = normalize(nm), N = normalize(pose * Nm), V = normalize(-pv), R = reflect(-V, N), c;
  float mu = max(dot(N, V), 0.), fres = pow(1. - mu, 5.), ang = atan(pm.x, pm.z);
  bool top = Nm.y > .7;
  float run = top ? length(pm.xz) * 110. : ang * 70., fine = clamp(1. - fwidth(run) * .7, 0., 1.);
  vec3 ink = texture(art, vec2(ang / ${(2 * SPAN).toFixed(5)} + .5, (${LABEL[0]} - pm.y) / ${(LABEL[0] - LABEL[1]).toFixed(3)})).rgb;

  if (mat < .5) {
    // the lid: lacquered tin, brushed round. The grain smears a light across itself, so a softbox becomes a streak
    vec3 across = pose * (top ? normalize(vec3(pm.x, 0., pm.z) + 1e-4) : vec3(0., 1., 0.));
    vec3 n = normalize(N + cross(across, N) * (grain(run) + .5 * grain(run * 3.7)) * .07 * fine), sum = vec3(0.);
    for (int i = -3; i <= 3; i++) sum += studio(reflect(-V, normalize(n + across * float(i) * .14)), .11);
    c = (sum / 7. * .42 + studio(R, .65) * .42 + .035) * mix(GOLD, vec3(1.), fres * .5);
  } else if (mat < 1.5) {
    // glass over honey. Honey lets light through by the length of the way: gold where it is short, deep where it is the whole jar
    vec3 d = normalize(pv) * pose;                                                  // the sight line, in the jar's own space
    float rh = pm.y > ${(LID - .1).toFixed(3)} ? ${FILL[1]} : ${FILL[0]}, A = dot(d.xz, d.xz), B = dot(pm.xz, d.xz), D = B * B - A * (dot(pm.xz, pm.xz) - rh * rh), way = 0., ends = 0.;
    if (D > 0.) {
      float q = sqrt(D), ya = (${FILL[2]} - pm.y) / (d.y + 1e-6), yb = (${LID} - pm.y) / (d.y + 1e-6), wall = (q - B) / A, cap = max(ya, yb);
      way = max(min(wall, cap) - max(max((-q - B) / A, 0.), min(ya, yb)), 0.);
      ends = smoothstep(0., .25, wall - cap);                                       // the sight line leaves by the bottom or the top, not by the far wall
    }
    float full = 1. - exp(-way * 3.), under = smoothstep(${(LID - .13).toFixed(3)}, ${LID}, pm.y);   // how much honey; the lid's shade on the neck
    float seat = min(smoothstep(0., .025, pm.y - ${LABEL[0]}) + smoothstep(0., .025, ${LABEL[1]} - pm.y), 1.);   // and the label's on the glass beside it
    vec3 in_ = refract(-V, N, .68), out_ = 2. * dot(-V, in_) * in_ + V;             // a round jar is a lens: the sight line leaves it bent twice
    vec3 behind = mix(studio(out_, .3), d.y < 0. ? ground * .6 + .012 : vec3(.02), ends);   // the room behind; or what the jar stands on; or the lid from inside
    c = behind * pow(glow, vec3(way * 1.15)) * mix(.45, .24, full);                 // seen through glass and honey
    c += deep * (.25 + .75 * full) * (.5 + 1.1 * max(dot(N, KEY), 0.));                           // the honey's own colour, lit
    c += glow * full * .5 * pow(max(dot(N, FAR), 0.), 3.);                          // the key's light, gathered on the far side
    c *= (1. - .75 * under) * (.45 + .55 * seat);
    float f = .04 + .96 * fres;
    c = c * (1. - f) + studio(R, .012) * f * .7 * (1. - .5 * under);
  } else {
    // the label: printed paper with a little sheen
    ink = mix(ink, plain, smoothstep(${(SPAN - .05).toFixed(4)}, ${SPAN.toFixed(4)}, abs(ang)));
    vec3 light = vec3(.36) + vec3(1., .98, .95) * .74 * smoothstep(-.35, 1., dot(N, KEY)) + .2 * smoothstep(-.2, 1., dot(N, FILL)) + ground * .5 * (.5 - .5 * N.y);
    c = ink * light + studio(R, .16) * (.04 + .25 * fres);
  }
  c = min(c, .8) + .2 * (1. - exp(-max(c - .8, 0.) / .2));                         // highlights roll off into white
  o = vec4(pow(c, vec3(1. / 2.2)), 1.) * alpha;
}`

const SHADE = [`#version 300 es
layout(location = 0) in vec2 at;
uniform vec4 box; uniform vec2 view;
out vec2 v;
void main() { v = at; gl_Position = vec4(((box.xy + at * box.zw) / view * 2. - 1.) * vec2(1., -1.), 0., 1.); }`, `#version 300 es
precision mediump float;
in vec2 v; uniform float dark; out vec4 o;
void main() { float d = clamp(1. - length(v), 0., 1.); o = vec4(0., 0., 0., dark * d * d * (3. - 2. * d)); }`]

const picture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('No picture at ' + url)); im.src = url })

export default async function jars(cv) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, depth: true })
  if (!gl) throw Error('No WebGL2 here.')
  const arts = await Promise.all(IDS.map(id => picture(new URL(`./jars/label/${id}.webp`, import.meta.url))))

  const program = (vs, fs) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s))
    }
    gl.linkProgram(p)
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name) }
    return { p, u }
  }
  let glass, shade, body, flat, count, kit
  const build = () => {
    glass = program(VERT, FRAG); shade = program(...SHADE)
    const [v, ix] = mesh()
    count = ix.length
    body = gl.createVertexArray(); gl.bindVertexArray(body)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW)
    ;[3, 3, 1].reduce((off, n, i) => (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, off), off + 4 * n), 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW)
    flat = gl.createVertexArray(); gl.bindVertexArray(flat)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const most = gl.getParameter(gl.MAX_TEXTURE_SIZE), sharp = gl.getExtension('EXT_texture_filter_anisotropic'), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    kit = Object.fromEntries(IDS.map((id, i) => {
      let im = arts[i]
      pen.canvas.width = pen.canvas.height = 1
      pen.drawImage(im, im.width - 2, im.height / 2, 1, 1, 0, 0, 1, 1)
      const plain = lin([...pen.getImageData(0, 0, 1, 1).data.slice(0, 3)])     // past the art the label is its plain colour, as at the art's own end
      if (im.width > most) { const c = document.createElement('canvas'); c.width = most; c.height = round(im.height * most / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im = c }
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, im)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, min(16, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      return [id, { t, plain, deep: lin(HONEY[id][0]), glow: lin(HONEY[id][1]) }]
    }))
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LESS)
  }
  build()
  cv.addEventListener('webglcontextlost', e => e.preventDefault())
  cv.addEventListener('webglcontextrestored', build)

  let W = 1, H = 1
  const draw = (list, ground = [0, 0, 0]) => {
    if (gl.isContextLost()) return
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    for (const { id, x, y, h, turn = 0, tip = 0, roll = 0, a = 1, shadow = 0 } of list) {
      if (!(a > 0) || !(h > 0)) continue
      const s = h / HT * (EYE - 1) / EYE      // pixels to a radius at the axis: upright, the jar is h high on the page
      if (shadow > 0) {
        gl.disable(gl.DEPTH_TEST); gl.useProgram(shade.p); gl.bindVertexArray(flat)
        gl.uniform2f(shade.u.view, W, H); gl.uniform4f(shade.u.box, x, y + h * .6, s * 1.25, h * .12); gl.uniform1f(shade.u.dark, .55 * shadow * a)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      const j = kit[id], u = glass.u
      const ct = cos(turn), st = sin(turn), cp = cos(tip), sp = sin(tip), cr = cos(roll), sr = sin(roll)
      // roll · tip · turn, by columns
      const m = [cr * ct + sr * sp * st, cr * sp * st - sr * ct, -cp * st, sr * cp, cr * cp, sp, cr * st - sr * sp * ct, -sr * st - cr * sp * ct, cp * ct]
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(glass.p); gl.bindVertexArray(body)
      gl.uniformMatrix3fv(u.pose, false, m); gl.uniform4f(u.place, x, y, s, EYE); gl.uniform2f(u.view, W, H)
      gl.uniform3fv(u.plain, j.plain); gl.uniform3fv(u.deep, j.deep); gl.uniform3fv(u.glow, j.glow); gl.uniform3fv(u.ground, ground); gl.uniform1f(u.alpha, a)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, j.t); gl.uniform1i(u.art, 0)
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0)
    }
  }
  draw.size = (w, h, ratio = devicePixelRatio) => { W = w; H = h; cv.width = round(w * ratio); cv.height = round(h * ratio) }
  return draw
}
