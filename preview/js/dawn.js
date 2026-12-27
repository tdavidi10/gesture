(function () {
  const Mazal = window.Mazal = window.Mazal || {};

  const MOMENTS = [
    {
      t: 0,
      sky: ['#143d4d', '#123a4a', '#0a2130', '#050e18', '#04090f', '#04090f'],
      shade: '#0a2230', lit: '#103241', deep: '#050f18', glow: '#1d5563',
      glowPower: 0, cloud: 0.2, sunHeight: -0.16, haze: 0.4, rough: 0.7, reach: 14,
    },
    {
      t: 0.25,
      sky: ['#7199a1', '#3f6c7d', '#183a4d', '#0d2435', '#081622', '#06111b'],
      shade: '#132b39', lit: '#3a6172', deep: '#0a1c29', glow: '#93bcbd',
      glowPower: 0.16, cloud: 0.7, sunHeight: -0.13, haze: 0.5, rough: 0.75, reach: 14,
    },
    {
      t: 0.35,
      sky: ['#a99fae', '#87809c', '#525f7c', '#2b3f58', '#192d44', '#122438'],
      shade: '#313c55', lit: '#938a9f', deep: '#122438', glow: '#c9a2a4',
      glowPower: 0.2, cloud: 0.8, sunHeight: -0.11, haze: 0.55, rough: 0.82, reach: 14,
    },
    {
      t: 0.45,
      sky: ['#d9a295', '#c98a92', '#8a6c89', '#555a7a', '#394a6a', '#2a3c5b'],
      shade: '#4f4b68', lit: '#dc9b95', deep: '#1c2f49', glow: '#eaaa8e',
      glowPower: 0.25, cloud: 0.9, sunHeight: -0.09, haze: 0.6, rough: 0.9, reach: 14,
    },
    {
      t: 0.6,
      sky: ['#f8b585', '#efa289', '#cf919b', '#9886a2', '#6c7ca0', '#587197'],
      shade: '#8a6d88', lit: '#ffb98c', deep: '#33476b', glow: '#ffb27a',
      glowPower: 0.5, cloud: 0.95, sunHeight: -0.06, haze: 0.7, rough: 0.95, reach: 14,
    },
    {
      t: 0.68,
      sky: ['#fcbd85', '#f4ac8a', '#dc9e9d', '#ab98ae', '#808db1', '#6b87ae'],
      shade: '#a27c90', lit: '#ffcc93', deep: '#40567b', glow: '#ffbf80',
      glowPower: 0.55, cloud: 0.95, sunHeight: -0.03, haze: 0.7, rough: 1, reach: 11,
    },
    {
      t: 0.85,
      sky: ['#fdc788', '#f9bb91', '#eeb2a2', '#c8b0bd', '#a0abcb', '#8ea7cd'],
      shade: '#c69da3', lit: '#ffe4b4', deep: '#59789d', glow: '#ffcf90',
      glowPower: 0.55, cloud: 0.9, sunHeight: 0.043, haze: 0.7, rough: 1, reach: 0,
    },
    {
      t: 1,
      sky: ['#ffdb9e', '#ffd6a1', '#fcd0b3', '#edd2d5', '#d4d7e8', '#c5d5ea'],
      shade: '#e0c4c9', lit: '#fff5ec', deep: '#7c98bf', glow: '#ffd9a0',
      glowPower: 0.45, cloud: 0.8, sunHeight: 0.115, haze: 0.7, rough: 0.95, reach: 0,
    },
    {
      t: 1.25,
      sky: ['#fae7c4', '#f0e2cd', '#d6dfe2', '#b2d0e3', '#90bfdf', '#7bb1d9'],
      shade: '#d8cfd4', lit: '#fffaf0', deep: '#4b86ae', glow: '#ffe4b4',
      glowPower: 0.32, cloud: 0.6, sunHeight: 0.2, haze: 0.6, rough: 0.92, reach: 0,
    },
    {
      t: 1.5,
      sky: ['#e8f1ee', '#d2e8f0', '#b0d8ec', '#8cc7e8', '#6eb6e1', '#5ba8d9'],
      shade: '#c5d8e4', lit: '#ffffff', deep: '#2b80a6', glow: '#fff3d8',
      glowPower: 0.2, cloud: 0.5, sunHeight: 0.62, haze: 0.5, rough: 0.88, reach: 0,
    },
  ];

  const TINTS = ['shade', 'lit', 'deep', 'glow'];
  const TONE_COUNT = 12;

  const DRIFTS = [
    { x: 0.05, y: 0.27, turn: 0.2 },
    { x: -0.08, y: 0.5, turn: 0.5 },
    { x: 0.14, y: 0.85, turn: 1 },
    { x: -0.18, y: 1.45, turn: 1.8 },
    { x: 0.2, y: 2.3, turn: 3 },
    { x: 0.02, y: 0.03, turn: 0.05 },
    { x: 0.004, y: 0.001, turn: 0.018 },
    { x: 0.008, y: 0.002, turn: 0.026 },
    { x: 0.014, y: 0.003, turn: 0.04 },
    { x: 0.022, y: 0.004, turn: 0.055 },
    { x: 0.1, y: -0.5, turn: 3.4 },
  ];
  const WRAP_X = 289;
  const WRAP_Y = 578;
  const TURN = Math.PI * 2;

  const VERTEX = `
attribute vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`;

  const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec4 place;
uniform vec3 tones[${TONE_COUNT}];
uniform vec3 drift[${DRIFTS.length}];

const float FOCAL = 1.25;
const float SUN = .04;

vec3 ripple(vec2 x, float turn) {
  vec2 s = vec2(x.x + .5 * x.y, x.y);
  vec2 i = floor(s);
  vec2 f = s - i;
  float side = step(f.y, f.x);
  vec2 o = vec2(side, 1. - side);
  vec2 a = x - vec2(i.x - .5 * i.y, i.y);
  vec2 b = a - vec2(o.x - .5 * o.y, o.y);
  vec2 c = a - vec2(.5, 1.);
  vec3 h = mod(vec3(i.x, i.x + o.x, i.x + 1.), 289.);
  h = mod((h * 51. + 2.) * h + vec3(i.y, i.y + o.y, i.y + 1.), 289.);
  h = mod((h * 34. + 10.) * h, 289.);
  vec3 phase = h * .07482 + turn;
  vec3 gx = cos(phase);
  vec3 gy = sin(phase);
  vec3 dx = vec3(a.x, b.x, c.x);
  vec3 dy = vec3(a.y, b.y, c.y);
  vec3 w = max(.8 - dx * dx - dy * dy, 0.);
  vec3 w2 = w * w;
  vec3 w4 = w2 * w2;
  vec3 ramp = gx * dx + gy * dy;
  vec3 fall = -8. * w2 * w * ramp;
  return 10.9 * vec3(dot(w4, gx) + dot(fall, dx), dot(w4, gy) + dot(fall, dy), dot(w4, ramp));
}

vec3 skyTone(float e) {
  float u = 5.2042 * (sqrt(clamp(e, 0., 1.4) / 1.4 + .0016) - .04);
  vec3 a = abs(u - vec3(0., 1., 2.));
  vec3 b = abs(u - vec3(3., 4., 5.));
  vec3 wa = max(1.5 - a, 0.);
  vec3 wb = max(1.5 - b, 0.);
  vec3 na = max(.5 - a, 0.);
  vec3 nb = max(.5 - b, 0.);
  wa = .5 * wa * wa - 1.5 * na * na;
  wb = .5 * wb * wb - 1.5 * nb * nb;
  vec3 c = tones[0] * wa.x + tones[1] * wa.y + tones[2] * wa.z
         + tones[3] * wb.x + tones[4] * wb.y + tones[5] * wb.z;
  c /= dot(wa + wb, vec3(1.));
  return c * c;
}

vec3 warmth(vec2 d) {
  float near = exp(-sqrt(d.x * d.x * 9. + d.y * d.y * 60. + .02));
  float wide = exp(-sqrt(d.x * d.x * 2. + d.y * d.y * 14. + .05));
  return tones[9] * tones[9] * tones[10].x * (1.2 * near + .7 * wide);
}

vec3 cloudy(vec3 sky, vec2 p, float sunX) {
  float e = p.y;
  vec2 q = vec2(p.x * 1.5, 2.2 * log(e + .07));
  vec3 n0 = ripple(q * vec2(.7, 1.) + drift[6].xy, drift[6].z);
  vec3 n1 = ripple(q * vec2(1.3, 3.1) + n0.xy * vec2(.1, .16) + drift[7].xy, drift[7].z);
  vec3 n2 = ripple(q * vec2(3., 7.4) + n0.xy * vec2(.2, .3) + drift[8].xy, drift[8].z);
  vec3 n3 = ripple(q * vec2(7., 15.) + n1.xy * vec2(.2, .3) + drift[9].xy, drift[9].z);
  vec2 bent = p + vec2(.06, .012) * n0.z;
  vec3 ax = (bent.x - vec3(-.2, .19, .0)) / vec3(.24, .2, .16);
  vec3 bx = (bent.x - vec3(.12, -.66, .68)) / vec3(.3, .28, .34);
  vec3 ay = (bent.y - vec3(.2, .13, .075)) / vec3(.034, .022, .011);
  vec3 by = (bent.y - vec3(.33, .13, .22)) / vec3(.045, .032, .042);
  vec3 ag = exp(-ax * ax - ay * ay) * vec3(1., .95, .7);
  vec3 bg = exp(-bx * bx - by * by) * vec3(.7, 1., 1.);
  float mask = min(dot(ag + bg, vec3(1.)), 1.15);
  float soft = smoothstep(.22, .55, e);
  float streak = .52 * n1.z + .32 * n2.z + mix(.12, .1, soft) * n3.z;
  float dens = streak + mask * .95 - .46 + soft * (.35 * n0.z + .3);
  float cover = smoothstep(.0, .62, dens) * tones[10].y * mix(1., .6, soft) * smoothstep(.0, .035, e);
  float rise = .75 * n1.y + .4 * n2.y;
  float close = exp(-2.2 * length(vec2((p.x - sunX) * .8, e * 1.3)));
  float under = smoothstep(-1.1, 1.3, rise);
  float thin = 1. - smoothstep(.1, .75, dens);
  float light = clamp(under * (.55 + .7 * close) + .3 * thin, 0., 1.);
  vec3 dark = tones[6] * tones[6];
  vec3 bright = tones[7] * tones[7];
  return mix(sky, mix(mix(dark, sky, soft), bright, light), cover);
}

vec2 slope;
float rough;

void wave(vec2 w, float foot, float rate, float squeeze, vec2 way, float steep, vec3 move) {
  float cell = foot * rate;
  float seen = 1. - smoothstep(.25, .8, cell);
  rough += steep * steep * (1. - seen * seen + min(1.6 * cell * cell, 1.) * seen);
  if (seen > .01) {
    vec2 along = vec2(w.x * way.y + w.y * way.x, w.y * way.y - w.x * way.x);
    vec2 g = ripple(along * vec2(squeeze, 1.) * rate + move.xy, move.z).xy * .56;
    g.x *= squeeze;
    slope += seen * steep * vec2(g.x * way.y - g.y * way.x, g.x * way.x + g.y * way.y);
  }
}

vec3 sea(vec2 p, float px, float sunX, float sunlight) {
  float dy = max(-p.y, .4 * px);
  vec2 w = vec2(p.x, FOCAL) / dy;
  float foot = FOCAL * px / (dy * dy);
  slope = vec2(0.);
  rough = .0004;
  float lanes = ripple(vec2(p.x * .9 / (dy + .06), 3.2 * log(dy + .015)) + drift[5].xy, drift[5].z).z;
  float force = tones[11].z * (1. + .3 * lanes);
  wave(w, foot, .3, .8, vec2(.17, .985), .02 * force, drift[0]);
  wave(w, foot, .95, .75, vec2(-.3, .954), .034 * force, drift[1]);
  wave(w, foot, 2.9, .75, vec2(.36, .933), .048 * force, drift[2]);
  wave(w, foot, 8.5, .8, vec2(-.22, .975), .062 * force, drift[3]);
  wave(w, foot, 24., .85, vec2(.42, .907), .07 * force, drift[4]);
  vec3 v = normalize(vec3(p.x, -dy, FOCAL));
  vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
  float c = dot(-v, n);
  vec3 r = v + 2. * c * n;
  vec2 hit = r.xy / max(r.z, .2) * FOCAL;
  hit.y = abs(hit.y);
  float lift = sqrt(hit.y * hit.y + 2.4 * FOCAL * FOCAL * rough);
  float gaze = sqrt(c * c + .6 * rough);
  float shine = .03 + .97 * pow(1. - clamp(gaze, 0., 1.), 3.8);
  vec3 col = skyTone(lift);
  vec3 light = warmth(vec2(hit.x - sunX, lift));
  col = 1. - (1. - col) * exp(-light);
  col = mix(tones[8] * tones[8], col, shine);
  float up = max(tones[11].x, SUN * .4);
  float se = sqrt(SUN * SUN * .5 + 4. * FOCAL * FOCAL * rough);
  float sx = sqrt(SUN * SUN * .5 + 4. * FOCAL * FOCAL * rough * (.7 * gaze * gaze + .35 * rough));
  vec2 miss = vec2((hit.x - sunX) / sx, (hit.y - up) / se);
  float fire = sunlight * exp(-dy * tones[11].y) * 26. * shine * SUN * SUN / (se * sx) * exp(-.5 * dot(miss, miss));
  float veiled = smoothstep(.002, .011, rough) * smoothstep(.006, .06, dy);
  if (veiled > 0. && fire > .02) {
    float spark = ripple(vec2(p.x * .055, dy * .44) / px + slope * vec2(11., 8.) + drift[10].xy, drift[10].z).z;
    fire *= exp(veiled * (2.2 * spark - .45));
  }
  col = 1. - (1. - col) * exp(-fire * vec3(1., .72, .42));
  vec3 far = 1. - (1. - skyTone(.0)) * exp(-warmth(vec2(p.x - sunX, 0.)));
  float mist = tones[10].z * exp(-dy / .012) + .22 * tones[10].z * exp(-dy / .06);
  return mix(col, far, clamp(mist, 0., 1.));
}

void main() {
  float px = 1. / size.y;
  vec2 p = vec2((gl_FragCoord.x - .5 * size.x) * px, place.x - 1. + gl_FragCoord.y * px);
  float sunX = place.y;
  float edge = clamp(p.y / px + .5, 0., 1.);
  float shown = clamp((tones[11].x + SUN) / (2. * SUN), 0., 1.);
  float sunlight = shown * (1.6 - .6 * shown);
  float herald = smoothstep(-.068, .03, tones[11].x);
  vec3 col = vec3(0.);
  if (edge > 0.) {
    float e = max(p.y, 0.);
    vec3 sky = skyTone(e);
    sky = 1. - (1. - sky) * exp(-warmth(vec2(p.x - sunX, e)));
    if (e > .004) sky = cloudy(sky, vec2(p.x, e), sunX);
    vec2 s = vec2(p.x - sunX, (p.y - tones[11].x) * (1.07 - .07 * smoothstep(.02, .12, tones[11].x)));
    float disc = 1. - smoothstep(SUN - 1.3 * px, SUN + 1.3 * px, length(s));
    float veil = mix(.7, 1., smoothstep(0., .05, e));
    vec3 body = mix(vec3(1., .85, .52), vec3(1., .93, .7), smoothstep(-SUN, SUN * .6, s.y));
    sky = mix(sky, body, disc * veil);
    col += sky * edge;
  }
  if (edge < 1.) col += sea(p, px, sunX, sunlight) * (1. - edge);
  float d = length(vec2(p.x - sunX, p.y - max(tones[11].x, SUN * shown)));
  float rim = max(d - SUN * shown, 0.);
  float core = 1. - smoothstep(0., SUN * 1.15, d);
  float bloom = .55 * exp(-rim / .010) + .75 * exp(-rim / .04) + .3 * exp(-rim / .19) + .5 * core;
  col = 1. - (1. - col) * exp(-herald * bloom * vec3(1., .74, .46));
  col = sqrt(clamp(col, 0., 1.));
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy + place.w, vec2(.06711056, .00583715))));
  col += (fract(noise + vec3(0., .33, .67)) - .5) / 255.;
  gl_FragColor = vec4(col * place.z, place.z);
}`;

  function channels(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function flatten(moment) {
    return [
      ...moment.sky.flatMap(channels),
      ...TINTS.flatMap((name) => channels(moment[name])),
      moment.glowPower, moment.cloud, moment.haze,
      moment.sunHeight, moment.reach, moment.rough,
    ];
  }

  function slopesOf(times, values) {
    const steps = times.slice(1).map((time, i) => (values[i + 1] - values[i]) / (time - times[i]));
    return values.map((value, i) => {
      if (i === 0) return steps[0];
      if (i === values.length - 1) return steps[i - 1];
      const before = steps[i - 1];
      const after = steps[i];
      return before * after <= 0 ? 0 : 2 * before * after / (before + after);
    });
  }

  function buildCurves(moments) {
    const times = moments.map((moment) => moment.t);
    const rows = moments.map(flatten);
    return rows[0].map((_, column) => {
      const values = rows.map((row) => row[column]);
      return { times, values, slopes: slopesOf(times, values) };
    });
  }

  function sample(curve, t) {
    const { times, values, slopes } = curve;
    let i = 0;
    while (i < times.length - 2 && t > times[i + 1]) i += 1;
    const span = times[i + 1] - times[i];
    const u = Math.min(1, Math.max(0, (t - times[i]) / span));
    const u2 = u * u;
    const u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * values[i] + (u3 - 2 * u2 + u) * span * slopes[i]
      + (3 * u2 - 2 * u3) * values[i + 1] + (u3 - u2) * span * slopes[i + 1];
  }

  function wrap(value, period) {
    return value - Math.floor(value / period) * period;
  }

  function fillDrift(target, time) {
    DRIFTS.forEach((drift, i) => {
      target[i * 3] = wrap(drift.x * time, WRAP_X);
      target[i * 3 + 1] = wrap(drift.y * time, WRAP_Y);
      target[i * 3 + 2] = wrap(drift.turn * time, TURN);
    });
  }

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  function link(gl) {
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'corner');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('dawn: ' + gl.getShaderInfoLog(vertex) + gl.getShaderInfoLog(fragment) + gl.getProgramInfoLog(program));
    }
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return program;
  }

  function createTriangle(gl) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    return buffer;
  }

  function create(gl) {
    const program = link(gl);
    const triangle = createTriangle(gl);
    const at = (name) => gl.getUniformLocation(program, name);
    const uniforms = { size: at('size'), place: at('place'), tones: at('tones'), drift: at('drift') };
    const attributes = gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
    const instancing = gl.getExtension('ANGLE_instanced_arrays');
    const arrays = gl.getExtension('OES_vertex_array_object');
    const curves = buildCurves(MOMENTS);
    const tones = new Float32Array(TONE_COUNT * 3);
    const drift = new Float32Array(DRIFTS.length * 3);

    function prepareState(p) {
      gl.viewport(0, 0, p.width, p.height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.SAMPLE_COVERAGE);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.colorMask(true, true, true, true);
      if (p.alpha < 1) gl.enable(gl.BLEND);
      else gl.disable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    function prepareTriangle() {
      if (arrays) arrays.bindVertexArrayOES(null);
      for (let i = 1; i < attributes; i += 1) gl.disableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (instancing) instancing.vertexAttribDivisorANGLE(0, 0);
    }

    function draw(p) {
      if (p.alpha <= 0) return;
      curves.forEach((curve, i) => { tones[i] = sample(curve, p.t); });
      fillDrift(drift, p.time);
      prepareState(p);
      prepareTriangle();
      gl.useProgram(program);
      gl.uniform2f(uniforms.size, p.width, p.height);
      gl.uniform4f(uniforms.place, p.horizon, (p.sunX - 0.5) * p.width / p.height, p.alpha, wrap(Math.floor(p.time * 60) * 5.588238, 64));
      gl.uniform3fv(uniforms.tones, tones);
      gl.uniform3fv(uniforms.drift, drift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function dispose() {
      gl.deleteProgram(program);
      gl.deleteBuffer(triangle);
    }

    return { draw, dispose };
  }

  Mazal.dawn = { create };
})();
