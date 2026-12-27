(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { space, mix, clamp } = Mazal;

  const SCREEN_VERTEX = `
attribute vec2 a_corner;
void main() { gl_Position = vec4(a_corner, 0.0, 1.0); }`;

  const NIGHT_FRAGMENT = `
precision highp float;
uniform vec2 u_size;
uniform vec2 u_center;
uniform float u_scale;
uniform mat3 u_galaxy;
uniform float u_milky;
uniform float u_bright;
uniform float u_bluish;

float square(float x) {
  return x * x;
}
float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float cloud(vec3 p) {
  float sum = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += weight * noise(p);
    p = p * 2.03 + vec3(17.1, 3.7, 9.2);
    weight *= 0.5;
  }
  return sum;
}
void main() {
  float height = gl_FragCoord.y / u_size.y;
  vec2 q = (gl_FragCoord.xy - u_center) / u_scale;
  float r2 = dot(q, q);
  vec3 g = u_galaxy * (vec3(2.0 * q, 1.0 - r2) / (1.0 + r2));

  vec3 top = vec3(0.016, 0.043, 0.075);
  vec3 middle = vec3(0.035, 0.106, 0.165);
  vec3 low = vec3(0.066, 0.215, 0.280);
  vec3 sky = mix(mix(low, middle, smoothstep(0.0, 0.48, height)), top, smoothstep(0.32, 1.0, height));
  sky = mix(sky, sky * vec3(1.35, 1.25, 1.42) + vec3(0.03, 0.03, 0.07), u_bluish);

  if (u_milky > 0.001) {
    float latitude = asin(clamp(g.z, -1.0, 1.0));
    float longitude = atan(g.y, g.x);
    float bend = (cloud(g * 2.1) - 0.48) * 0.42;
    float wide = exp(-square((latitude + bend) / 0.30));
    float tight = exp(-square((latitude + bend * 0.7) / 0.115));
    float heart = 0.42 + 0.58 * exp(-square(longitude));
    float puffs = cloud(g * 6.5 + 5.0);
    float lanes = smoothstep(0.44, 0.70, cloud(g * 4.4 + 21.0)) * exp(-square((latitude + bend) / 0.10));
    float light = (wide * 0.35 + tight * 0.75) * heart * (0.25 + 1.25 * puffs * puffs * 1.9);
    light *= 1.0 - 0.72 * lanes;
    vec3 tint = mix(vec3(0.50, 0.68, 0.78), vec3(0.93, 0.82, 0.70), clamp(tight * heart * 1.15, 0.0, 1.0));
    sky += tint * light * 0.52 * u_milky;
  }

  gl_FragColor = vec4(sky * u_bright, 1.0);
}`;

  const PLACE_FRAGMENT = `
precision highp float;
uniform sampler2D u_picture;
uniform vec2 u_size;
uniform float u_grain;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec3 color = texture2D(u_picture, gl_FragCoord.xy / u_size).rgb;
  float dither = hash(gl_FragCoord.xy + u_grain) + hash(gl_FragCoord.yx + 71.7 + u_grain) - 1.0;
  gl_FragColor = vec4(color + dither / 255.0 * 1.6, 1.0);
}`;

  const STAR_VERTEX = `
precision highp float;
attribute vec3 a_direction;
attribute float a_magnitude;
attribute vec3 a_color;
uniform mat3 u_view;
uniform vec2 u_size;
uniform vec2 u_center;
uniform float u_scale;
uniform float u_ratio;
uniform float u_time;
uniform float u_limit;
uniform float u_gain;
uniform float u_twinkle;
uniform float u_front;
uniform vec2 u_origin;
uniform vec2 u_sea;
varying vec3 v_color;
varying float v_core;
varying float v_spike;
float square(float x) {
  return x * x;
}
void main() {
  vec3 c = u_view * a_direction;
  float d = 1.0 + c.z;
  if (d < 0.1) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 1.0;
    return;
  }
  vec2 place = u_center + u_scale * c.xy / d;
  gl_Position = vec4(place / u_size * 2.0 - 1.0, 0.0, 1.0);

  float seed = fract(sin(dot(a_direction, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  float flicker = sin(u_time * (1.3 + 2.6 * seed) + seed * 91.0) * sin(u_time * (0.7 + 1.9 * fract(seed * 7.3)) + seed * 17.0);
  float distance = length(place - u_origin) / u_size.y;
  float shown = 1.0 - smoothstep(u_front - 0.16, u_front, distance);
  float crest = exp(-square((distance - u_front + 0.05) / 0.06));

  float excess = u_limit - a_magnitude;
  float faint = smoothstep(-0.35, 0.9, excess) * mix(1.0, smoothstep(u_sea.x, u_sea.x + 0.14, place.y / u_size.y), u_sea.y);
  float radius = 0.66 * pow(2.512, max(excess, 0.0) * 0.215);
  float energy = u_gain * faint * shown * (1.0 + u_twinkle * 0.42 * flicker + 1.6 * crest);
  float spread = 3.0 + 4.2 * smoothstep(1.4, 3.6, radius);
  gl_PointSize = clamp(radius * spread * 2.0 * u_ratio, 2.0, 160.0);
  v_core = 1.0 / spread;
  v_spike = smoothstep(1.7, 3.2, radius);
  v_color = mix(a_color, vec3(1.0, 0.97, 0.90), 0.30) * energy * (0.40 + 0.60 * smoothstep(0.6, 1.5, radius));
}`;

  const STAR_FRAGMENT = `
precision highp float;
varying vec3 v_color;
varying float v_core;
varying float v_spike;
void main() {
  vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;
  float x = r / v_core;
  float edge = (1.0 - r) * (1.0 - r);
  float core = exp(-x * x * 1.7);
  float halo = 0.17 * exp(-x * 0.72) * edge;
  float spike = 0.30 * v_spike * edge * (exp(-p.x * 46.0 - p.y * 3.2) + exp(-p.y * 46.0 - p.x * 4.4));
  gl_FragColor = vec4(v_color * (core + halo + spike), 0.0);
}`;

  const GALAXY = (() => {
    const north = space.unit([-0.8676661, -0.1980764, 0.4559838]);
    const center = space.unit([-0.0548756, -0.8734371, -0.4838350]);
    return [...center, ...space.cross(north, center), ...north];
  })();

  const MILKY_DUST = 2600;
  const BEST_CLOUDS = 590;

  const milkyDust = () => {
    let seed = 7;
    const roll = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const bell = () => (roll() + roll() + roll() + roll() - 2) * 1.2;
    const home = space.transpose(GALAXY);
    const packed = new Float32Array(MILKY_DUST * 7);
    for (let i = 0; i < MILKY_DUST; i++) {
      const longitude = roll() < 0.4 ? bell() * 1.1 : roll() * Math.PI * 2;
      const latitude = bell() * 0.13;
      const flat = Math.cos(latitude);
      const direction = space.apply(home, [flat * Math.cos(longitude), flat * Math.sin(longitude), Math.sin(latitude)]);
      const warmth = roll();
      packed.set([...direction, 5.35 + roll() * 0.95, 0.82 + 0.18 * warmth, 0.9, 1 - 0.2 * warmth], i * 7);
    }
    return packed;
  };

  const compile = (gl, vertex, fragment) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const reasons = gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader)).join('\n');
      throw new Error(`${gl.getProgramInfoLog(program)}\n${reasons}`);
    }
    const uniforms = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(program, i);
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    const attributes = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES); i++) {
      const { name } = gl.getActiveAttrib(program, i);
      attributes[name] = gl.getAttribLocation(program, name);
    }
    return { program, uniforms, attributes };
  };

  const createSky = (canvas, options) => {
    const gl = canvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false,
      preserveDrawingBuffer: options.keep, powerPreference: 'high-performance',
    });
    const size = { width: 1, height: 1, ratio: 1 };
    const camera = { turn: space.facing([0, 0, 1], [1, 0, 0]), reach: 60, x: 0.5, y: 0.5 };
    const look = {
      bright: 1, milky: 1, bluish: 0,
      stars: 1, limit: 6, twinkle: 1, pulse: 0, front: 9, originX: 0.5, originY: 0.5,
      swayX: 0, swayY: 0,
    };
    const dawn = { alpha: 0, t: 0, horizon: 0.62, sunX: 0.5 };
    const moon = { alpha: 0, x: 0.5, y: 0.34, radius: 100, phase: 0.5, tilt: 0, halo: 1, warmth: 0.6 };

    let night;
    let place;
    let star;
    let corners;
    let sphere;
    let picture;
    let frame;
    let pictureSize = [0, 0];
    let dawnPart = null;
    let moonPart = null;
    let lost = false;

    const buffer = data => {
      const created = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, created);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return created;
    };

    const build = () => {
      night = compile(gl, SCREEN_VERTEX, NIGHT_FRAGMENT);
      place = compile(gl, SCREEN_VERTEX, PLACE_FRAGMENT);
      star = compile(gl, STAR_VERTEX, STAR_FRAGMENT);
      corners = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
      const catalog = options.catalog;
      const packed = new Float32Array((catalog.count + MILKY_DUST) * 7);
      packed.set(milkyDust(), catalog.count * 7);
      for (let i = 0; i < catalog.count; i++) {
        packed.set(catalog.dir.subarray(i * 3, i * 3 + 3), i * 7);
        packed[i * 7 + 3] = catalog.mag[i];
        packed.set(catalog.color.subarray(i * 3, i * 3 + 3), i * 7 + 4);
      }
      sphere = buffer(packed);
      picture = gl.createTexture();
      frame = gl.createFramebuffer();
      pictureSize = [0, 0];
      dawnPart = Mazal.dawn ? Mazal.dawn.create(gl) : null;
      moonPart = Mazal.moon ? Mazal.moon.create(gl) : null;
    };

    const fitPicture = (width, height) => {
      if (pictureSize[0] === width && pictureSize[1] === height) return;
      pictureSize = [width, height];
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    };

    const useCorners = attributes => {
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.enableVertexAttribArray(attributes.a_corner);
      gl.vertexAttribPointer(attributes.a_corner, 2, gl.FLOAT, false, 0, 0);
    };

    const swayed = () => {
      if (!look.swayX && !look.swayY) return camera.turn;
      const [r, u, f] = space.rows(camera.turn);
      const forward = space.plus(f, space.plus(space.scaleBy(r, look.swayX), space.scaleBy(u, look.swayY)));
      return space.facing(forward, u);
    };

    const scaleOf = (width, height) => Math.min(width, height) / 2 / space.halfTangent(camera.reach);

    const project = direction => {
      const c = space.apply(swayed(), direction);
      const d = Math.max(0.02, 1 + c[2]);
      const scale = scaleOf(size.width, size.height);
      return {
        x: camera.x * size.width + (scale * c[0]) / d,
        y: camera.y * size.height - (scale * c[1]) / d,
        depth: d,
      };
    };

    const resize = (width, height, ratio) => {
      size.width = width;
      size.height = height;
      size.ratio = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };

    const paintNight = (width, height, turn) => {
      gl.useProgram(night.program);
      useCorners(night.attributes);
      const u = night.uniforms;
      gl.uniform2f(u.u_size, width, height);
      gl.uniform2f(u.u_center, camera.x * width, (1 - camera.y) * height);
      gl.uniform1f(u.u_scale, scaleOf(width, height));
      gl.uniformMatrix3fv(u.u_galaxy, false, space.transpose(space.multiply(GALAXY, space.transpose(turn))));
      gl.uniform1f(u.u_milky, look.milky * look.stars * smoothFront());
      gl.uniform1f(u.u_bright, look.bright);
      gl.uniform1f(u.u_bluish, look.bluish);
      gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const smoothFront = () => clamp((look.front - 0.15) / 1.1, 0, 1);

    const paintStars = (seconds, turn) => {
      const width = canvas.width;
      const height = canvas.height;
      gl.useProgram(star.program);
      const u = star.uniforms;
      const a = star.attributes;
      gl.bindBuffer(gl.ARRAY_BUFFER, sphere);
      gl.enableVertexAttribArray(a.a_direction);
      gl.vertexAttribPointer(a.a_direction, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(a.a_magnitude);
      gl.vertexAttribPointer(a.a_magnitude, 1, gl.FLOAT, false, 28, 12);
      gl.enableVertexAttribArray(a.a_color);
      gl.vertexAttribPointer(a.a_color, 3, gl.FLOAT, false, 28, 16);
      gl.uniformMatrix3fv(u.u_view, false, space.transpose(turn));
      gl.uniform2f(u.u_size, width, height);
      gl.uniform2f(u.u_center, camera.x * width, (1 - camera.y) * height);
      gl.uniform1f(u.u_scale, scaleOf(width, height));
      gl.uniform1f(u.u_ratio, size.ratio);
      gl.uniform1f(u.u_time, seconds);
      gl.uniform1f(u.u_limit, look.limit);
      gl.uniform1f(u.u_gain, look.stars * (1 + 0.4 * look.pulse));
      gl.uniform1f(u.u_twinkle, look.twinkle);
      gl.uniform1f(u.u_front, look.front);
      gl.uniform2f(u.u_origin, look.originX * width, (1 - look.originY) * height);
      gl.uniform2f(u.u_sea, 1 - dawn.horizon, clamp(dawn.alpha * 3, 0, 1));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.POINTS, 0, options.catalog.count + MILKY_DUST);
      gl.disableVertexAttribArray(a.a_magnitude);
      gl.disableVertexAttribArray(a.a_color);
    };

    const render = seconds => {
      if (lost || !gl) return;
      const turn = swayed();
      const share = dawn.alpha > 0 ? options.dawnShare : options.nightShare;
      const width = Math.max(2, Math.round(size.width * share));
      const height = Math.max(2, Math.round(size.height * share));

      fitPicture(width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, width, height);
      if (dawn.alpha < 1) paintNight(width, height, turn);
      if (dawn.alpha > 0 && dawnPart) dawnPart.draw({ width, height, time: BEST_CLOUDS + seconds, ...dawn });

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(place.program);
      useCorners(place.attributes);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.uniform1i(place.uniforms.u_picture, 0);
      gl.uniform2f(place.uniforms.u_size, canvas.width, canvas.height);
      gl.uniform1f(place.uniforms.u_grain, Math.floor(seconds * 24) % 97);
      gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (look.stars > 0.002) paintStars(seconds, turn);

      if (moon.alpha > 0.002 && moonPart) {
        moonPart.draw({
          width: canvas.width, height: canvas.height,
          cx: moon.x * canvas.width, cy: moon.y * canvas.height, radius: moon.radius * size.ratio,
          phase: moon.phase, tilt: moon.tilt, alpha: moon.alpha, halo: moon.halo, warmth: moon.warmth,
          night: nightAt(moon.y),
        });
      }
    };

    const warm = () => {
      if (!gl) return;
      const small = 8;
      fitPicture(small, small);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, small, small);
      if (dawnPart) dawnPart.draw({ width: small, height: small, time: BEST_CLOUDS, t: 1, horizon: 0.6, sunX: 0.5, alpha: 1 });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (moonPart) {
        moonPart.draw({
          width: canvas.width, height: canvas.height, cx: 0, cy: 0, radius: small,
          phase: 0.5, tilt: 0, alpha: 1, halo: 1, warmth: 0.6, night: nightAt(0),
        });
      }
    };

    const nightAt = y => {
      const low = [0.066, 0.215, 0.28];
      const middle = [0.035, 0.106, 0.165];
      const top = [0.016, 0.043, 0.075];
      const height = 1 - y;
      const soft = (from, until, x) => Mazal.ease.soft(clamp((x - from) / (until - from), 0, 1));
      return low.map((value, i) => look.bright * mix(mix(value, middle[i], soft(0, 0.48, height)), top[i], soft(0.32, 1, height)));
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      build();
      lost = false;
    });

    if (gl) build();
    return { drawn: Boolean(gl), size, camera, look, dawn, moon, project, resize, render, warm };
  };

  Mazal.createSky = createSky;
})();
