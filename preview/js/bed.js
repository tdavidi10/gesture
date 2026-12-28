(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WIDTH = 440;
  const HEIGHT = 352;
  const PIVOT = { x: 220, y: 138 };
  const HOLLOW = { x: 220, y: 80 };
  const LEFT_TIP = { x: 72, y: 118 };
  const LEFT_GRIP = { x: 62, y: 114 };
  const RIGHT_GRIP = { x: 378, y: 114 };
  const FALL = { x: 46, y: 352 };
  const WOOL_ANCHOR = { x: 220, y: 205 };
  const THREAD_ANCHOR = { x: 127, y: 228 };
  const THREAD_JOINT = { x: 1, y: 58 };
  const QUILT_ANCHOR = { x: 220, y: 212 };
  const ROLL_ANCHOR = { x: 220, y: 176 };
  const ROLL_FACE = { x: 190, y: 164 };
  const ROLL_END = { x: 284, y: 178 };
  const PILLOW_SPOT = { x: 290, y: 147, turn: 13 };
  const LIMBS = ['crown', 'right', 'rightFoot', 'leftFoot', 'left'];
  const LIMB_ANGLES = [-90, -18, 54, 126, 198];
  const LIMB_BREATH = [1.2, -1.8, 0.6, -0.6, 1.8];
  const INNER_ANGLE = 36;
  const EDGE_SHIFT = { x: 1.3, y: 1.9 };

  const HER = {
    name: 'her', core: 36, elbow: 36, joint: 19, reach: 13, tip: 12, flare: 5, neck: 5,
    skin: '#fbd0b4', edge: '#c9806c', flush: '#f2a088', glow: '#fff4e4', halo: '#ffd9b8',
    softness: 0.3, stiffness: 620, damping: 21, drag: 0.034,
  };
  const HIM = {
    name: 'him', core: 31, elbow: 40, joint: 14.5, reach: 19, tip: 9, flare: 7, neck: 9,
    skin: '#eceadc', edge: '#7f969c', flush: '#c6d5d5', glow: '#fffdf5', halo: '#f4f3e2', lid: '#fbf9f0',
    softness: 0.4, stiffness: 760, damping: 19, drag: 0.034,
  };

  const SLEEP = {
    boat: { lift: 0 },
    wool: { x: 0, y: 0, slide: 0, wide: 1, tall: 1, turn: 0 },
    her: {
      x: 258, y: 170, turn: -11, wide: 1, tall: 1,
      crown: [8, 26, 1], right: [4, 10, 1], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [-4, -8, 1],
      faceX: -3, faceY: 0, faceTurn: 0, faceWide: 1, faceTall: 1, smile: 0.8, yawn: 0,
    },
    him: {
      x: 174, y: 166, turn: 9, wide: 1, tall: 1, free: 0, alpha: 1, tremble: 0, teeter: 0, gripRight: 0, gripLeft: 0,
      crown: [-4, -12, 1], right: [6, 8, 1], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [-6, -14, 1],
      faceX: 2, faceY: -1, faceTurn: 0, faceWide: 1, faceTall: 1,
      leftEye: 0, rightEye: 0, lookX: 0, lookY: 0, lid: 0, brow: 0, worry: 0, smile: 0.8, gasp: 0, wobble: 0,
    },
    foot: { x: 176, y: 207, turn: 214, out: 0 },
    trail: { x: 0, y: 0, long: 0, shine: 0, glow: 0 },
    quilt: { x: 0, y: -4, slide: 0, wide: 1, tall: 1, turn: 0, alpha: 0 },
    roll: { x: 184, y: 175, turn: 12, wide: 1, tall: 1, alpha: 0, hold: 0 },
    yarn: { alpha: 0, long: 0, glow: 0 },
  };

  const NUDGED = {
    wool: { x: 10, slide: -2, wide: 0.94 },
    her: {
      x: 236, y: 171, turn: -30,
      crown: [6, 20, 1], right: [14, 24, 1], left: [29, -6, 2.45],
      faceX: -8, faceY: 3, faceWide: 0.94, smile: 0.8,
    },
    him: {
      x: 122, y: 146, turn: -13, wide: 0.9, tall: 1.05,
      crown: [-10, -26, 1], right: [-8, 30, 0.9], left: [-22, -24, 1],
      faceX: -4, faceY: -2, leftEye: 1, lookX: 0.7, lookY: 0.5, brow: 0.7, smile: 0, wobble: 0.9,
    },
  };

  const SPRAWLED = {
    wool: { x: 0, y: -10, wide: 0.62, tall: 0.68, turn: 8 },
    her: {
      x: 222, y: 158, turn: 8, wide: 1.06, tall: 1.02,
      crown: [0, 6, 1.45], right: [2, -4, 2.35], rightFoot: [-4, -4, 2.15], leftFoot: [2, 4, 2.15], left: [2, 4, 2.35],
      faceX: 0, faceY: 0, smile: 1.1,
    },
    him: {
      x: 69, y: 84, turn: -9, wide: 0.98, tall: 1.02, teeter: 1,
      crown: [4, 14, 1.05], right: [-12, -14, 1.12], rightFoot: [4, 10, 1], leftFoot: [-8, -12, 1], left: [10, 12, 1.12],
      faceX: 1, faceY: -2, leftEye: 1.1, rightEye: 1.1, lookX: 0.1, lookY: 0.1, brow: 1, worry: 1, smile: 0, wobble: 1,
    },
  };

  const FOOTED = {
    wool: { x: 0, y: -8, wide: 0.66, tall: 0.76, turn: 10 },
    her: {
      x: 226, y: 160, turn: 12, wide: 1.05, tall: 1.01,
      crown: [0, 8, 1.35], right: [0, -8, 2.2], rightFoot: [-6, -6, 2], leftFoot: [0, 0, 1], left: [18, -10, 1.7],
      faceX: 1, faceY: 0, smile: 1.1,
    },
    foot: { x: 176, y: 207, turn: 226, out: 1 },
    him: {
      x: 60, y: 86, turn: -22, wide: 0.95, tall: 1.03,
      crown: [4, 12, 1.05], right: [0, -12, 1.15], rightFoot: [6, 12, 1], leftFoot: [-6, -8, 1], left: [10, 14, 1.1],
      faceX: 1, faceY: 0, leftEye: 1.15, rightEye: 1.15, lookX: 0.6, lookY: 1, brow: 1.2, worry: 1, smile: 0, gasp: 0.7,
    },
  };

  const HANGING = {
    wool: FOOTED.wool,
    her: FOOTED.her,
    foot: { x: 176, y: 207, turn: 220, out: 0.9 },
    him: {
      x: 43, y: 213, turn: -40, wide: 0.96, tall: 1.05, gripRight: 1,
      crown: [-2, -12, 1], right: [-15, 112, 1.15], rightFoot: [22, 14, 1.05], leftFoot: [0, -6, 1.05], left: [-22, -14, 0.95],
      faceX: 1, faceY: 0, faceTurn: 24, leftEye: 1.2, rightEye: 1.2, lookX: 0, lookY: 0, brow: 1.2, worry: 1, smile: 0, wobble: 1,
    },
  };

  const FALLING = {
    wool: FOOTED.wool,
    her: FOOTED.her,
    him: {
      x: 47, y: 300, turn: -52, wide: 0.76, tall: 0.8, free: 1,
      crown: [2, 6, 1.2], right: [-8, -6, 1.15], rightFoot: [-4, -4, 1.05], leftFoot: [4, 4, 1.05], left: [8, 6, 1.15],
      faceX: 0, faceY: 2, faceTurn: 36, leftEye: 1.2, rightEye: 1.2, lookX: 0, lookY: 0.5, brow: 1.4, worry: 1, smile: 0, gasp: 1,
    },
    trail: { x: 47, y: 296, long: 1, shine: 0.9, glow: 0.8 },
  };

  const ALONE = {
    wool: FOOTED.wool,
    her: {
      x: 222, y: 160, turn: 6, wide: 1.06, tall: 1.01,
      crown: [0, 8, 1.4], right: [4, 6, 2.2], rightFoot: [-6, -6, 2.05], leftFoot: [2, 4, 2.05], left: [4, 2, 2.4],
      faceX: 0, faceY: 0, faceTurn: 4, smile: 1.42,
    },
    him: { alpha: 0 },
  };

  const CLIMBING = {
    wool: FOOTED.wool,
    her: ALONE.her,
    him: {
      x: 380, y: 112, turn: 4, wide: 0.98, tall: 1,
      crown: [-16, -40, 0.95], right: [16, 40, 1], rightFoot: [6, 16, 1], leftFoot: [0, 24, 1], left: [-14, -50, 1.1],
      faceX: -4, faceY: 0, leftEye: 1, rightEye: 1, lookX: -0.9, lookY: 0.5, lid: 1, brow: 0.2, worry: 0.5, smile: 1.2,
    },
  };

  const REACHING = {
    him: {
      x: 397, y: 214, turn: 40, wide: 0.96, tall: 1.05, gripLeft: 1,
      crown: [2, 12, 1], right: [22, 14, 0.95], rightFoot: [0, 6, 1.05], leftFoot: [-22, -14, 1.05], left: [15, -112, 1.15],
      faceX: -1, faceY: 0, faceTurn: -24,
    },
  };

  const TOGETHER = {
    her: {
      x: 193, y: 170, turn: 15, wide: 1, tall: 1,
      crown: [-8, -22, 1], right: [-27, 30, 2.12], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [0, -10, 1],
      faceX: 5, faceY: 2, faceWide: 0.97, smile: 1.3,
    },
    him: {
      x: 268, y: 173, turn: -11, wide: 1, tall: 0.98,
      crown: [12, 30, 1], right: [6, 16, 1], rightFoot: [8, 10, 0.7], leftFoot: [0, 0, 0.8], left: [0, 0, 1],
      faceX: -2, faceY: 0, leftEye: 0, rightEye: 0, smile: 1.25,
    },
  };

  const GIFTED = {
    wool: { x: -38, wide: 0.72, turn: 8 },
    quilt: { x: 50, y: -18, wide: 0.64, tall: 0.98, turn: -9, alpha: 1 },
    her: { ...TOGETHER.her, x: 178, turn: 9, right: [0, 10, 1] },
    him: { ...TOGETHER.him, x: 272, y: 170, smile: 1.7 },
  };

  const SHARED = {
    wool: SLEEP.wool,
    quilt: { x: -2, y: 8, wide: 1.02, tall: 0.95, turn: 0, alpha: 1 },
    her: TOGETHER.her,
    him: { ...TOGETHER.him, smile: 1.6 },
  };

  const HALVED = {
    wool: { x: -30, wide: 0.78, turn: 6 },
    quilt: { x: -36, y: 6, wide: 0.8, tall: 0.97, turn: 6, alpha: 1 },
    her: {
      x: 170, y: 168, turn: -12, wide: 1, tall: 1,
      crown: [6, 14, 1], right: [12, 26, 1], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [-2, -10, 1],
      faceX: -5, faceY: 2, faceWide: 0.97, smile: 1.1,
    },
    him: {
      x: 285, y: 164, turn: 3, wide: 1, tall: 1,
      crown: [4, 14, 1], right: [2, 8, 1], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [4, 10, 1],
      faceX: -2, faceY: -1, leftEye: 1, rightEye: 0, lookX: 0, lookY: 0.05, brow: 0.6, smile: 0.7,
    },
  };

  const CORNERED = {
    wool: { x: -58, wide: 0.56, tall: 0.94, turn: 11 },
    quilt: { x: -62, y: 4, wide: 0.66, tall: 0.98, turn: 11, alpha: 1 },
    her: {
      x: 158, y: 164, turn: -24, wide: 1, tall: 1,
      crown: [8, 18, 1], right: [18, 30, 0.95], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [-4, -12, 1],
      faceX: -6, faceY: 3, faceWide: 0.95, smile: 1.2,
    },
    him: {
      x: 304, y: 154, turn: 11, wide: 0.98, tall: 1.02, tremble: 0.8,
      crown: [2, 10, 1], right: [6, 12, 1], rightFoot: [2, 4, 1], leftFoot: [2, 6, 1], left: [-64, -20, 1.12],
      faceX: -1, faceY: -1, leftEye: 1.12, rightEye: 1.12, lookX: 0, lookY: 0.05, brow: 1.1, worry: 0.9, smile: 0, wobble: 1,
    },
  };

  const ROLLED = {
    wool: { x: -46, y: -6, wide: 0.3, tall: 0.5, turn: 12 },
    quilt: { ...CORNERED.quilt, wide: 0.4, alpha: 0 },
    roll: { x: 184, y: 175, turn: 12, wide: 1, tall: 1, alpha: 1, hold: 1 },
    yarn: { alpha: 1, long: 1, glow: 0 },
    her: {
      x: 158, y: 158, turn: -17, wide: 1, tall: 1,
      crown: [4, 10, 1.12], right: [0, 0, 0.3], rightFoot: [0, 0, 0.3], leftFoot: [0, 0, 0.3], left: [0, 0, 0.3],
      faceX: 0, faceY: 0, faceWide: 1, smile: 1.45,
    },
    him: {
      x: 322, y: 143, turn: 13, wide: 0.98, tall: 1.02, tremble: 0.8,
      crown: [0, 6, 1], right: [18, -26, 0.98], rightFoot: [-2, 4, 1], leftFoot: [4, 6, 1], left: [-34, 26, 0.98],
      faceX: -1, faceY: -2, leftEye: 1.1, rightEye: 1.1, lookX: 0, lookY: 0.05, brow: 0.9, worry: 1, smile: 0.7, wobble: 0,
    },
  };

  const WARMED = {
    wool: ROLLED.wool,
    quilt: ROLLED.quilt,
    roll: ROLLED.roll,
    yarn: { alpha: 1, long: 1, glow: 1 },
    her: { ...ROLLED.her, smile: 1.6 },
    him: {
      x: 298, y: 159, turn: -19, wide: 1, tall: 1, tremble: 0,
      crown: [-8, -18, 1], right: [14, -20, 0.96], rightFoot: [2, 6, 1], leftFoot: [4, 8, 0.9], left: [-30, 20, 0.96],
      faceX: -3, faceY: -1, leftEye: 0, rightEye: 0, lookX: 0, lookY: 0, brow: 0, worry: 0, smile: 1.5, wobble: 0,
    },
  };

  function toRadians(degrees) {
    return degrees * Math.PI / 180;
  }

  function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }

  function short(value) {
    return Math.round(value * 1000) / 1000;
  }

  function flatten(tree, path, out) {
    for (const [key, value] of Object.entries(tree)) {
      const name = path ? `${path}.${key}` : key;
      if (typeof value === 'number') out[name] = value;
      else flatten(value, name, out);
    }
    return out;
  }

  function multiply(m, n) {
    return [
      m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
      m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
    ];
  }

  function placed(x, y, degrees, wide, tall) {
    const cos = Math.cos(toRadians(degrees));
    const sin = Math.sin(toRadians(degrees));
    return [cos * wide, sin * wide, -sin * tall, cos * tall, x, y];
  }

  function shifted(x, y) {
    return [1, 0, 0, 1, x, y];
  }

  function turnedAround(point, degrees) {
    return multiply(placed(point.x, point.y, degrees, 1, 1), shifted(-point.x, -point.y));
  }

  function applyMatrix(m, point) {
    return { x: m[0] * point.x + m[2] * point.y + m[4], y: m[1] * point.x + m[3] * point.y + m[5] };
  }

  function invertedPoint(m, point) {
    const size = m[0] * m[3] - m[1] * m[2];
    const x = point.x - m[4];
    const y = point.y - m[5];
    return { x: (m[3] * x - m[2] * y) / size, y: (m[0] * y - m[1] * x) / size };
  }

  function write(node, name, value) {
    const text = String(value);
    if (node.getAttribute(name) !== text) node.setAttribute(name, text);
  }

  function setMatrix(node, m) {
    write(node, 'transform', `matrix(${m.map(short).join(' ')})`);
  }

  function setOpacity(node, value) {
    write(node, 'opacity', short(clamp(value, 0, 1)));
  }

  function setLayerMatrix(node, m) {
    const [a, b, c, d] = m.map(short);
    node.style.transform = `translate(${short(m[4] / WIDTH * 100)}%,${short(m[5] / HEIGHT * 100)}%) matrix(${a},${b},${c},${d},0,0)`;
  }

  function draw(parent, tag, attributes) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.appendChild(node);
    return node;
  }

  function gradient(parent, tag, attributes, stops) {
    const node = draw(parent, tag, { gradientUnits: 'userSpaceOnUse', ...attributes });
    for (const [offset, color, opacity] of stops) draw(node, 'stop', opacity === undefined ? { offset, 'stop-color': color } : { offset, 'stop-color': color, 'stop-opacity': opacity });
    return `url(#${attributes.id})`;
  }

  function linear(parent, id, from, to, stops) {
    return gradient(parent, 'linearGradient', { id, x1: from, x2: to, y1: 0, y2: 0 }, stops);
  }

  function radial(parent, id, circle, stops) {
    return gradient(parent, 'radialGradient', { id, ...circle }, stops);
  }

  function speckleTile() {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    const image = context.createImageData(size, size);
    let seed = 7;
    for (let i = 0; i < size * size; i += 1) {
      seed = (seed * 16807) % 2147483647;
      const grain = seed / 2147483647;
      const light = grain > 0.5;
      image.data[i * 4] = light ? 255 : 96;
      image.data[i * 4 + 1] = light ? 250 : 62;
      image.data[i * 4 + 2] = light ? 236 : 40;
      image.data[i * 4 + 3] = Math.pow(Math.abs(grain - 0.5) * 2, 3) * 120;
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  function pictureOf(markup) {
    const svg = `<svg xmlns="${SVG_NS}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${markup}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  const MOON_PATH = 'M63 126A9 9 0 0 1 80.4 122.8A146 146 0 0 0 359.6 122.8A9 9 0 0 1 377 126A157.5 157.5 0 1 1 63 126Z';
  const CRATER_PATH = 'M96 214A10 6.4 52 1 0 113 228A10 6.4 52 1 0 96 214ZM138 254A5.4 3.4 28 1 0 147 259A5.4 3.4 28 1 0 138 254ZM205 281A15 5.6 2 1 0 235 282A15 5.6 2 1 0 205 281ZM306 255A8.6 5 -34 1 0 320 245A8.6 5 -34 1 0 306 255ZM346 205A6 3.6 -62 1 0 352 194A6 3.6 -62 1 0 346 205Z';

  function moonPicture() {
    return pictureOf(`<linearGradient id="m" gradientUnits="userSpaceOnUse" x1="168" y1="118" x2="262" y2="306"><stop stop-color="#fffaec"/><stop offset=".5" stop-color="#fcecc8"/><stop offset="1" stop-color="#d9b48b"/></linearGradient>
<pattern id="g" width="64" height="64" patternUnits="userSpaceOnUse"><image href="${speckleTile()}" width="64" height="64"/></pattern>
<filter id="n" x="-.2" y="-.4" width="1.4" height="1.8"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="w" x="-.2" y="-.4" width="1.4" height="1.8"><feGaussianBlur stdDeviation="21"/></filter>
<path d="${MOON_PATH}" fill="#ffe3b2" opacity=".52" filter="url(#w)"/>
<path d="${MOON_PATH}" fill="#ffeecb" opacity=".24" filter="url(#n)"/>
<path d="${MOON_PATH}" fill="url(#m)"/>
<path d="${CRATER_PATH}" fill="#fffaea" opacity=".42" transform="translate(1.2 1.6)"/>
<path d="${CRATER_PATH}" fill="#99683a" opacity=".27"/>
<path d="M78.6 124.6A147.6 147.6 0 0 0 361.4 124.6" fill="none" stroke="#fffef6" stroke-width="3" stroke-linecap="round" opacity=".85"/>
<path d="${MOON_PATH}" fill="url(#g)" opacity=".34"/>`);
  }

  const WOOL_PATH = 'M105 184C122 184 140 187 160 191C181 195 198 206 218 206C238 206 252 194 273 191C296 188 318 185 335 184C341 192 340 204 333 212C322 224 309 233 294 240C272 250 246 254 220 254C194 254 168 250 146 240C131 233 118 224 107 212C100 204 99 192 105 184Z';
  const CUFF_PATH = 'M106 187C122 187 140 190 160 194C181 198 198 209 218 209C238 209 252 197 273 194C296 191 318 188 334 187';

  function woolPicture() {
    return pictureOf(`<linearGradient id="y" gradientUnits="userSpaceOnUse" x1="200" y1="185" x2="232" y2="262"><stop stop-color="#f0473f"/><stop offset="1" stop-color="#b5232b"/></linearGradient>
<radialGradient id="b"><stop stop-color="#ff9a88" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a88" stop-opacity="0"/></radialGradient>
<pattern id="k" width="8" height="7" patternUnits="userSpaceOnUse"><path d="M.6 .8L4 4.6L7.4 .8M.6 7.8L4 11.6L7.4 7.8" fill="none" stroke="#ff8a78" stroke-opacity=".5" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0V7M8 0V7" stroke="#7d141d" stroke-opacity=".3"/></pattern>
<path d="${WOOL_PATH}" fill="#7a4632" opacity=".36" transform="translate(1.5 4.5)"/>
<path d="${WOOL_PATH}" fill="url(#y)"/>
<ellipse cx="166" cy="216" rx="44" ry="21" fill="url(#b)"/><ellipse cx="272" cy="216" rx="46" ry="22" fill="url(#b)"/>
<path d="M215 212C211 226 211 238 216 249M130 198C128 210 132 220 140 230M310 197C313 208 309 219 301 230" fill="none" stroke="#7d141d" stroke-opacity=".24" stroke-width="5" stroke-linecap="round"/>
<path d="${WOOL_PATH}" fill="url(#k)"/>
<path d="${CUFF_PATH}" fill="none" stroke="#f9604f" stroke-width="9.5" stroke-linecap="round"/>
<path d="${CUFF_PATH}" fill="none" stroke="#a81f29" stroke-opacity=".5" stroke-width="7.5" stroke-dasharray="1.2 2.9"/>`);
  }

  const QUILT_PATH = 'M90 178C108 166 138 172 160 180C182 188 199 197 219 197C239 197 256 187 278 181C302 173 332 166 350 178C361 191 357 209 346 217C343 231 327 239 315 239C307 251 290 257 277 255C263 266 240 268 220 263C200 268 177 266 163 255C150 257 133 251 125 239C113 239 97 231 94 217C83 209 79 191 90 178Z';
  const QUILT_CUFF_PATH = 'M92 181C110 170 138 176 160 184C182 192 199 201 219 201C239 201 256 191 278 185C302 177 330 170 348 181';
  const HEART_PATH = 'M0 3.6C-5.4 0 -4.4 -4.4 -1.9 -4.4C-.7 -4.4 0 -3.4 0 -2.6C0 -3.4 .7 -4.4 1.9 -4.4C4.4 -4.4 5.4 0 0 3.6Z';
  const LILAC = '<stop stop-color="#d3c2f2"/><stop offset=".55" stop-color="#ad97da"/><stop offset="1" stop-color="#8069b4"/>';

  function quilting(id) {
    return `<pattern id="${id}" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="translate(6 4)"><path d="M0 0L34 34M34 0L0 34" stroke="#6a539f" stroke-opacity=".42" stroke-width="1.6"/><path d="M1.6 0L34 32.4M0 1.6L32.4 34M35.6 0L1.6 34" stroke="#f1e8ff" stroke-opacity=".34" stroke-width="1.1"/><path d="${HEART_PATH}" transform="translate(17 5) scale(.95)" fill="#fff1d9"/><path d="${HEART_PATH}" transform="translate(0 22) scale(.95)" fill="#fff1d9"/><path d="${HEART_PATH}" transform="translate(34 22) scale(.95)" fill="#fff1d9"/></pattern>`;
  }

  function quiltPicture() {
    return pictureOf(`<linearGradient id="q" gradientUnits="userSpaceOnUse" x1="196" y1="172" x2="236" y2="268">${LILAC}</linearGradient>
<radialGradient id="p"><stop stop-color="#fbf5ff" stop-opacity=".55"/><stop offset="1" stop-color="#fbf5ff" stop-opacity="0"/></radialGradient>${quilting('h')}
<path d="${QUILT_PATH}" fill="#5b3a4a" opacity=".36" transform="translate(1.5 5)"/>
<path d="${QUILT_PATH}" fill="url(#q)"/>
<path d="${QUILT_PATH}" fill="url(#h)"/>
<ellipse cx="150" cy="208" rx="50" ry="22" fill="url(#p)"/><ellipse cx="286" cy="208" rx="52" ry="22" fill="url(#p)"/>
<path d="M163 255C160 247 161 240 165 233M277 255C281 247 280 240 276 232M125 239C124 231 127 225 132 220M315 239C317 231 314 225 309 219M220 263C218 252 219 242 221 233" fill="none" stroke="#5a4490" stroke-opacity=".32" stroke-width="4" stroke-linecap="round"/>
<path d="${QUILT_CUFF_PATH}" fill="none" stroke="#7a62ad" stroke-opacity=".5" stroke-width="16" stroke-linecap="round" transform="translate(0 2.4)"/>
<path d="${QUILT_CUFF_PATH}" fill="none" stroke="#fff4e0" stroke-width="13" stroke-linecap="round"/>
<path d="${QUILT_CUFF_PATH}" fill="none" stroke="#d9b9a8" stroke-opacity=".75" stroke-width="1.3" stroke-dasharray="4 4" transform="translate(0 3.4)"/>`);
  }

  function spiral(turns, start) {
    const steps = 60;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const angle = start + i / steps * turns * Math.PI * 2;
      const far = 25 - i / steps * 23;
      return `${i ? 'L' : 'M'}${short(ROLL_END.x + Math.cos(angle) * far * 0.66)} ${short(ROLL_END.y + Math.sin(angle) * far)}`;
    }).join('');
  }

  const ROLL_PATH = 'M140 178C136 146 162 123 198 121C234 119 266 128 285 148C301 160 303 192 288 206C270 224 238 229 208 227C172 225 143 209 140 178Z';
  const ROLL_HOLE = 'M157 164A33 27.5 0 1 0 223 164A33 27.5 0 1 0 157 164Z';

  function rollPicture() {
    return pictureOf(`<linearGradient id="r" gradientUnits="userSpaceOnUse" x1="196" y1="120" x2="226" y2="230">${LILAC}</linearGradient>
<radialGradient id="s"><stop stop-color="#fbf5ff" stop-opacity=".5"/><stop offset="1" stop-color="#fbf5ff" stop-opacity="0"/></radialGradient>
<clipPath id="c"><path d="${ROLL_PATH}"/></clipPath>${quilting('t')}
<path d="${ROLL_PATH}${ROLL_HOLE}" fill-rule="evenodd" fill="#5b3a4a" opacity=".34" transform="translate(1.5 5)"/>
<path d="${ROLL_PATH}${ROLL_HOLE}" fill-rule="evenodd" fill="url(#r)"/>
<path d="${ROLL_PATH}${ROLL_HOLE}" fill-rule="evenodd" fill="url(#t)"/>
<g clip-path="url(#c)" fill="none" stroke-linecap="round"><path d="M229 120C243 148 240 196 214 229M255 126C269 152 266 192 246 224" stroke="#4d3a82" stroke-opacity=".3" stroke-width="9"/><path d="M225 119C239 148 236 196 210 229M251 125C265 152 262 192 242 224" stroke="#efe5ff" stroke-opacity=".75" stroke-width="2.6"/><path d="M150 206C172 224 214 230 250 224" stroke="#4d3a82" stroke-opacity=".2" stroke-width="12"/></g>
<ellipse cx="206" cy="205" rx="44" ry="13" fill="url(#s)"/>
<ellipse cx="${ROLL_END.x}" cy="${ROLL_END.y}" rx="19" ry="28.5" fill="#6f58a5"/><ellipse cx="${ROLL_END.x + 0.6}" cy="${ROLL_END.y}" rx="17" ry="26.4" fill="#cdbbef"/>
<path d="${spiral(2.6, 0.6)}" fill="none" stroke="#7b63b0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${spiral(2.6, 3.5)}" fill="none" stroke="#e2383b" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${ROLL_HOLE}" fill="none" stroke="#7a62ad" stroke-opacity=".55" stroke-width="11" transform="translate(.6 2)"/><path d="${ROLL_HOLE}" fill="none" stroke="#fff4e0" stroke-width="9"/><path d="${ROLL_HOLE}" fill="none" stroke="#d9b9a8" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="4 4"/>`);
  }

  const PILLOW_PATH = 'M-37 -26C-45 -33 -37 -40 -29 -34C-11 -38 11 -38 29 -34C37 -40 45 -33 37 -26C42 -9 42 9 37 26C45 33 37 40 29 34C11 38 -11 38 -29 34C-37 40 -45 33 -37 26C-42 9 -42 -9 -37 -26Z';

  function drawPillow(parent, id) {
    const linen = radial(parent, `${id}linen`, { cx: 0, cy: 0, r: 52, fx: -14, fy: -18 }, [[0.1, '#bfd2d6'], [1, '#6b8c98']]);
    const pillow = draw(parent, 'g', { transform: `translate(${PILLOW_SPOT.x} ${PILLOW_SPOT.y}) rotate(${PILLOW_SPOT.turn})` });
    draw(pillow, 'path', { d: PILLOW_PATH, fill: '#456674', transform: 'translate(1.6 1.6)' });
    draw(pillow, 'path', { d: PILLOW_PATH, fill: linen });
    draw(pillow, 'path', {
      d: 'M-24 -33C-28 -11 -28 11 -24 33M-8.5 -35.4C-10 -12 -10 12 -8.5 35.4M8.5 -35.4C10 -12 10 12 8.5 35.4M24 -33C28 -11 28 11 24 33',
      fill: 'none', stroke: '#e6efec', 'stroke-opacity': 0.42, 'stroke-width': 1.6,
    });
  }

  function upperLimbPath(build) {
    const lean = Math.acos((build.joint - build.tip) / build.reach);
    const cos = Math.cos(toRadians(INNER_ANGLE));
    const sin = Math.sin(toRadians(INNER_ANGLE));
    const baseX = short(build.core * cos);
    const baseY = short(build.core * sin);
    const endX = short(build.elbow + build.joint * Math.cos(lean));
    const endY = short(build.joint * Math.sin(lean));
    const flareX = short(baseX + build.flare * sin);
    const flareY = short(baseY - build.flare * cos);
    const neckX = short(endX - build.neck * Math.sin(lean));
    const neckY = short(endY + build.neck * Math.cos(lean));
    return `M${baseX} ${baseY}C${flareX} ${flareY} ${neckX} ${neckY} ${endX} ${endY}`
      + `A${build.joint} ${build.joint} 0 0 0 ${endX} ${-endY}`
      + `C${neckX} ${-neckY} ${flareX} ${-flareY} ${baseX} ${-baseY}L0 0Z`;
  }

  function limbTipPath(build) {
    const lean = Math.acos((build.joint - build.tip) / build.reach);
    const backX = short(build.joint * Math.cos(lean));
    const backY = short(build.joint * Math.sin(lean));
    const frontX = short(build.reach + build.tip * Math.cos(lean));
    const frontY = short(build.tip * Math.sin(lean));
    return `M${backX} ${-backY}L${frontX} ${-frontY}A${build.tip} ${build.tip} 0 0 1 ${frontX} ${frontY}`
      + `L${backX} ${backY}A${build.joint} ${build.joint} 0 1 1 ${backX} ${-backY}Z`;
  }

  function drawStar(parent, id, build) {
    const flush = linear(parent, `${id}${build.name}-tip`, 5, build.reach + build.tip, [[0, build.skin], [1, build.flush]]);
    const glow = radial(parent, `${id}${build.name}-glow`, { cx: 0, cy: 0, r: build.core, fx: build.core * -0.28, fy: build.core * -0.34 }, [[0.12, build.glow], [1, build.skin]]);
    const upper = upperLimbPath(build);
    const tip = limbTipPath(build);
    const root = draw(parent, 'g', {});
    const halo = draw(root, 'circle', {
      r: 86,
      fill: radial(parent, `${id}${build.name}-halo`, { cx: 0, cy: 0, r: 86 }, [[0.34, build.halo, 0.26], [0.64, build.halo, 0.09], [1, build.halo, 0]]),
    });
    const passes = [{ fill: build.edge }, { fill: build.skin }].map((paint, pass) => {
      const group = draw(root, 'g', paint);
      const uppers = LIMBS.map(() => draw(group, 'path', { d: upper }));
      const tips = LIMBS.map(() => draw(group, 'path', pass ? { d: tip, fill: flush } : { d: tip }));
      draw(group, 'circle', pass ? { r: build.core, fill: glow } : { r: build.core });
      return { group, uppers, tips };
    });
    const face = draw(passes[1].group, 'g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return { root, halo, passes, face, build };
  }

  const LEG_PATH = 'M0 -12.4L1 -9.8V10.2L0 12.4Z';
  const TOE_PATH = 'M0 -9.8C6 -9.8 10 -11.8 14 -11.6A11.8 11.8 0 0 1 14 12C10 12.2 6 10.2 0 10.2Z';

  function drawFoot(parent, id) {
    const foot = draw(parent, 'g', {});
    const pairs = [[HER.edge, HER.edge], [HER.skin, `url(#${id}her-tip)`]].map(([legPaint, toePaint]) => ({
      leg: draw(foot, 'path', { d: LEG_PATH, fill: legPaint }),
      toe: draw(foot, 'path', { d: TOE_PATH, fill: toePaint }),
    }));
    return { foot, pairs };
  }

  function drawHerFace(face) {
    const ink = { stroke: '#6b3236', 'stroke-width': 2.1 };
    draw(face, 'path', { d: 'M-29.5 8.6A7.6 5 0 1 0 -14.3 8.6A7.6 5 0 1 0 -29.5 8.6ZM14.3 8.6A7.6 5 0 1 0 29.5 8.6A7.6 5 0 1 0 14.3 8.6Z', fill: '#ee7f6b', opacity: 0.36 });
    draw(face, 'path', { d: 'M-19.5 0Q-14 6.4 -8.5 0M8.5 0Q14 6.4 19.5 0', ...ink });
    draw(face, 'path', { d: 'M-18.6 1.6L-21.6 3.4M-16.4 3.1L-18 5.9M18.6 1.6L21.6 3.4M16.4 3.1L18 5.9', stroke: ink.stroke, 'stroke-width': 1.35 });
    const smile = draw(face, 'path', { d: 'M-4.4 0Q0 4 4.4 0', ...ink });
    const yawn = draw(face, 'g', {});
    draw(yawn, 'ellipse', { rx: 5.4, ry: 6.4, fill: '#7c3338' });
    draw(yawn, 'ellipse', { cy: 3.4, rx: 3.4, ry: 2.4, fill: '#e58474' });
    return { face, smile, yawn };
  }

  function drawEye(face, x) {
    const open = draw(face, 'g', {});
    draw(open, 'ellipse', { rx: 6.5, ry: 7.7, fill: '#fffefa', stroke: '#4c636b', 'stroke-width': 1 });
    const pupil = draw(open, 'path', { d: 'M0 -3.7A3.7 3.7 0 1 1 0 3.7A3.7 3.7 0 1 1 0 -3.7ZM-1.2 -2.5A1.2 1.2 0 1 0 -1.2 -0.1A1.2 1.2 0 1 0 -1.2 -2.5Z', fill: '#1d3039', 'fill-rule': 'evenodd' });
    const closed = draw(face, 'path', { d: 'M-5 -1Q0 3.8 5 -1', stroke: '#2f444d', 'stroke-width': 2, transform: `translate(${x} -1.6)` });
    return { x, open, pupil, closed };
  }

  function drawHisFace(face) {
    const ink = { stroke: '#2f444d', 'stroke-width': 2 };
    draw(face, 'path', { d: 'M-25.5 7.4A6 4 0 1 0 -13.5 7.4A6 4 0 1 0 -25.5 7.4ZM13.5 7.4A6 4 0 1 0 25.5 7.4A6 4 0 1 0 13.5 7.4Z', fill: '#e58f7c', opacity: 0.26 });
    const eyes = [drawEye(face, -12.6), drawEye(face, 12.6)];
    const lids = draw(face, 'path', { d: 'M-19.8 8.4A7.2 8.4 0 0 1 -5.4 8.4ZM5.4 8.4A7.2 8.4 0 0 1 19.8 8.4Z', fill: HIM.lid, stroke: ink.stroke, 'stroke-width': 1.7 });
    const brows = [-1, 1].map(() => draw(face, 'path', { d: 'M-4 0.6Q0 -1.2 4 0.6', stroke: ink.stroke, 'stroke-width': 1.8 }));
    const smile = draw(face, 'path', { d: 'M-4.6 0Q0 4 4.6 0', ...ink });
    const wobble = draw(face, 'path', { d: 'M-5.4 12.6Q-3.6 10 -1.8 12Q0 14 1.8 12Q3.6 10 5.4 12.6', ...ink });
    const gasp = draw(face, 'ellipse', { rx: 3.2, ry: 4.2, fill: '#33474f' });
    return { face, eyes, lids, brows, smile, wobble, gasp };
  }

  function drawLining(parent) {
    return draw(parent, 'path', { d: 'M124 192C148 180 186 175 219 177C252 175 292 180 316 192L298 230H140Z', fill: '#8a1b26' });
  }

  function drawThread(parent) {
    const upper = draw(parent, 'g', { fill: 'none', stroke: '#f0413c', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    draw(upper, 'path', { d: 'M0 -6C-9 17 7 37 1 58' });
    const lower = draw(upper, 'path', { d: 'M0 0C-5 17.5 -21 26 -17 43C-13 56 2 54 -2 44' });
    return { upper, lower };
  }

  function drawYarn(parent) {
    const paint = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1.2' };
    const group = draw(parent, 'g', {});
    const glow = draw(group, 'g', {});
    const strands = [
      draw(glow, 'path', { ...paint, stroke: '#ff6a55', 'stroke-width': 15, 'stroke-opacity': 0.16 }),
      draw(glow, 'path', { ...paint, stroke: '#ff8a6c', 'stroke-width': 8, 'stroke-opacity': 0.3 }),
      draw(group, 'path', { ...paint, stroke: '#8f1822', 'stroke-width': 3.6, 'stroke-opacity': 0.55, transform: 'translate(.8 1.6)' }),
      draw(group, 'path', { ...paint, stroke: '#f0413c', 'stroke-width': 3 }),
    ];
    return { group, glow, strands };
  }

  function createLimbs(name) {
    return LIMBS.map((limb) => ({
      keys: [`${name}.${limb}.0`, `${name}.${limb}.1`, `${name}.${limb}.2`],
      swing: { value: 0, speed: 0 },
      bend: { value: 0, speed: 0 },
      long: 1,
      grip: 0,
    }));
  }

  function restLimbs(limbs, state) {
    for (const limb of limbs) {
      limb.swing = { value: state[limb.keys[0]], speed: 0 };
      limb.bend = { value: state[limb.keys[1]], speed: 0 };
    }
  }

  function stepSpring(spring, target, stiffness, damping, seconds) {
    const steps = Math.max(1, Math.ceil(seconds * 120));
    const slice = seconds / steps;
    for (let i = 0; i < steps; i += 1) {
      spring.speed += ((target - spring.value) * stiffness - spring.speed * damping) * slice;
      spring.value += spring.speed * slice;
    }
  }

  function limbLag(angle, speed, drag) {
    const radians = toRadians(angle);
    const push = speed.y * Math.cos(radians) - speed.x * Math.sin(radians);
    return clamp(-push * drag - speed.turn * 0.05, -17, 17);
  }

  function stepLimbs(build, limbs, state, speed, breath, seconds) {
    const turn = state[`${build.name}.turn`];
    const drag = state[`${build.name}.free`] ? build.drag * 0.4 : build.drag;
    limbs.forEach((limb, i) => {
      const lag = limbLag(LIMB_ANGLES[i] + turn, speed, drag);
      const sway = breath * LIMB_BREATH[i];
      stepSpring(limb.swing, state[limb.keys[0]] + lag + sway, build.stiffness, build.damping, seconds);
      stepSpring(limb.bend, state[limb.keys[1]] + lag * 1.5 + sway * 1.6, build.stiffness * 0.6, build.damping * 0.72, seconds);
      limb.long = state[limb.keys[2]];
      limb.grip = 0;
    });
  }

  function reachFor(build, matrix, point) {
    const spot = invertedPoint(matrix, point);
    const base = build.core * Math.cos(toRadians(INNER_ANGLE));
    const hand = build.reach + build.tip;
    return {
      angle: Math.atan2(spot.y, spot.x) * 180 / Math.PI,
      long: (Math.hypot(spot.x, spot.y) - base + hand) / (build.elbow - base + hand),
    };
  }

  function holdOn(build, limb, angle, matrix, point, strength) {
    if (!strength) return;
    const reach = reachFor(build, matrix, point);
    const swing = ((reach.angle - angle + 540) % 360) - 180;
    limb.swing.value += (swing - limb.swing.value) * strength;
    limb.swing.speed *= 1 - strength;
    limb.long += (reach.long - limb.long) * strength;
    limb.grip = strength;
  }

  function stretchOf(build, limb) {
    const base = build.core * Math.cos(toRadians(INNER_ANGLE));
    const more = limb.long - 1;
    const loose = 1 - limb.grip;
    const tip = 1 + more * build.softness * loose;
    const elbow = base + (build.elbow - base + build.reach + build.tip) * limb.long - (build.reach + build.tip) * tip;
    const upper = 1 + more * (0.9 + 0.1 * limb.grip);
    return { base, elbow, tip, upper, slim: 1 / (1 + Math.max(0, more) * 0.16 * loose), thin: 1 - 0.2 * limb.grip };
  }

  function upperMatrix(angle, stretch) {
    const cos = Math.cos(toRadians(angle));
    const sin = Math.sin(toRadians(angle));
    const slip = stretch.base * (1 - stretch.upper);
    return [cos * stretch.upper, sin * stretch.upper, -sin * stretch.thin, cos * stretch.thin, cos * slip, sin * slip];
  }

  function tipMatrix(angle, bend, stretch) {
    const x = Math.cos(toRadians(angle)) * stretch.elbow;
    const y = Math.sin(toRadians(angle)) * stretch.elbow;
    return placed(x, y, angle + bend, stretch.tip, stretch.slim);
  }

  function poseLimbs(star, limbs) {
    limbs.forEach((limb, i) => {
      const angle = LIMB_ANGLES[i] + limb.swing.value;
      const stretch = stretchOf(star.build, limb);
      const upper = upperMatrix(angle, stretch);
      const tip = tipMatrix(angle, limb.bend.value, stretch);
      for (const pass of star.passes) {
        setMatrix(pass.uppers[i], upper);
        setMatrix(pass.tips[i], tip);
      }
    });
  }

  function poseBody(star, matrix) {
    setMatrix(star.halo, shifted(matrix[4], matrix[5]));
    setMatrix(star.passes[0].group, multiply(shifted(EDGE_SHIFT.x, EDGE_SHIFT.y), matrix));
    setMatrix(star.passes[1].group, matrix);
  }

  function poseFoot(parts, state) {
    const long = 8 + state['foot.out'] * 67;
    const hip = placed(state['foot.x'], state['foot.y'], state['foot.turn'], 1, 1);
    [shifted(EDGE_SHIFT.x, EDGE_SHIFT.y), shifted(0, 0)].forEach((shift, i) => {
      const base = multiply(shift, hip);
      setMatrix(parts.pairs[i].leg, multiply(base, [long, 0, 0, 1, 0, 0]));
      setMatrix(parts.pairs[i].toe, multiply(base, shifted(long - 2, 0)));
    });
    setOpacity(parts.foot, state['foot.out'] * 12);
  }

  function poseHerFace(parts, state) {
    const yawn = Math.max(0.01, state['her.yawn']);
    setMatrix(parts.face, placed(state['her.faceX'], state['her.faceY'], state['her.faceTurn'], state['her.faceWide'], state['her.faceTall']));
    setMatrix(parts.smile, placed(0, 11.4, 0, state['her.smile'], state['her.smile']));
    setOpacity(parts.smile, 1 - yawn * 3);
    setMatrix(parts.yawn, placed(0, 14, 0, yawn, yawn));
    setOpacity(parts.yawn, yawn * 4 - 0.05);
  }

  function poseEye(eye, openness, lookX, lookY) {
    setMatrix(eye.open, placed(eye.x, -3 + (1 - Math.min(openness, 1)) * 3, 0, 1, Math.max(0.02, openness)));
    setOpacity(eye.open, openness * 5);
    setMatrix(eye.pupil, placed(lookX * 2.3, lookY * 3, 0, 1, 1));
    setOpacity(eye.closed, 1 - openness * 5);
  }

  function poseBrows(parts, state) {
    const rise = -14.4 - state['him.brow'] * 3.4;
    const show = 0.35 + 0.65 * Math.max(state['him.leftEye'], state['him.rightEye']);
    parts.brows.forEach((brow, i) => {
      const side = i ? 1 : -1;
      setMatrix(brow, placed(12.6 * side, rise, 16 * side * state['him.worry'], 1, 1));
      setOpacity(brow, show);
    });
  }

  function poseMouth(node, y, size) {
    const scale = Math.max(0.01, size);
    setMatrix(node, placed(0, y, 0, scale, scale));
    setOpacity(node, size * 3);
  }

  function poseLids(lids, lid, openness) {
    const open = Math.min(openness, 1);
    setMatrix(lids, placed(0, -11.4 * open, 0, 1, Math.max(0.01, lid * open)));
    setOpacity(lids, lid * open * 5);
  }

  function poseHisFace(parts, state, blink) {
    setMatrix(parts.face, placed(state['him.faceX'], state['him.faceY'], state['him.faceTurn'], state['him.faceWide'], state['him.faceTall']));
    poseEye(parts.eyes[0], state['him.leftEye'] * blink, state['him.lookX'], state['him.lookY']);
    poseEye(parts.eyes[1], state['him.rightEye'] * blink, state['him.lookX'], state['him.lookY']);
    poseLids(parts.lids, state['him.lid'], state['him.leftEye'] * blink);
    poseBrows(parts, state);
    poseMouth(parts.smile, 10, state['him.smile']);
    poseMouth(parts.gasp, 12.6, state['him.gasp']);
    setOpacity(parts.wobble, state['him.wobble']);
  }

  function poseTrail(streak, glow, state) {
    const spot = `translate(${short(state['trail.x'] / WIDTH * 100)}cqw,${short(state['trail.y'] / WIDTH * 100)}cqw)`;
    streak.style.transform = `${spot} scaleY(${short(state['trail.long'])})`;
    streak.style.opacity = short(state['trail.shine']);
    glow.style.transform = `${spot} scale(${short(0.45 + 0.55 * state['trail.glow'])})`;
    glow.style.opacity = short(state['trail.glow']);
  }

  function woolMatrix(state, breath) {
    const slide = turnedAround(HOLLOW, state['wool.slide']);
    const drape = placed(WOOL_ANCHOR.x + state['wool.x'], WOOL_ANCHOR.y + state['wool.y'] - breath * 0.7, state['wool.turn'], state['wool.wide'], state['wool.tall'] * (1 + breath * 0.014));
    return multiply(multiply(slide, drape), shifted(-WOOL_ANCHOR.x, -WOOL_ANCHOR.y));
  }

  function quiltMatrix(state, breath, tug) {
    const swell = 1 + breath * 0.016;
    const drape = placed(QUILT_ANCHOR.x + state['quilt.x'] + tug, QUILT_ANCHOR.y + state['quilt.y'] - breath * 0.8, state['quilt.turn'], state['quilt.wide'], state['quilt.tall'] * swell);
    return multiply(drape, shifted(-QUILT_ANCHOR.x, -QUILT_ANCHOR.y));
  }

  function rollMatrix(state, breath) {
    const swell = breath * 0.016;
    const spot = placed(state['roll.x'], state['roll.y'] - breath * 0.6, state['roll.turn'], state['roll.wide'] * (1 + swell * 0.5), state['roll.tall'] * (1 + swell));
    return multiply(spot, shifted(-ROLL_ANCHOR.x, -ROLL_ANCHOR.y));
  }

  function herMatrix(state, breath) {
    const hold = state['roll.hold'];
    if (hold <= 0) return starMatrix(state, 'her', breath);
    const face = applyMatrix(rollMatrix(state, breath), ROLL_FACE);
    return placed(state['her.x'] + (face.x - state['her.x']) * hold, state['her.y'] + (face.y - state['her.y']) * hold,
      state['her.turn'] + state['roll.turn'] * hold, state['her.wide'], state['her.tall']);
  }

  function poseQuilt(quilt, roll, state, breath, tug) {
    setLayerMatrix(quilt, quiltMatrix(state, breath, tug));
    setLayerMatrix(roll, rollMatrix(state, breath));
    quilt.style.opacity = short(state['quilt.alpha']);
    roll.style.opacity = short(state['roll.alpha']);
  }

  function yarnPath(from, body, sway) {
    const on = (x, y) => {
      const spot = applyMatrix(body, { x, y });
      return `${short(spot.x)} ${short(spot.y)}`;
    };
    const end = applyMatrix(body, { x: 45, y: 17 });
    const hang = (x, y) => `${short(end.x + x + sway * y * 0.012)} ${short(end.y + y)}`;
    return `M${short(from.x)} ${short(from.y)}C${short(from.x + 13)} ${short(from.y + 15)} ${on(-56, 28)} ${on(-41, 19)}`
      + `C${on(-26, 10)} ${on(-17, 27)} ${on(0, 25)}C${on(17, 23)} ${on(26, 12)} ${on(45, 17)}`
      + `C${hang(12, 5)} ${hang(8, 22)} ${hang(5, 33)}C${hang(2, 45)} ${hang(15, 48)} ${hang(14, 38)}`;
  }

  function poseYarn(yarn, thread, state, body, breath, sway) {
    setOpacity(thread.upper, 1 - Math.max(state['yarn.alpha'], state['roll.alpha']));
    setOpacity(yarn.group, state['yarn.alpha'] * Math.min(1, state['yarn.long'] * 20));
    if (state['yarn.alpha'] <= 0) return;
    const path = yarnPath(applyMatrix(rollMatrix(state, breath), ROLL_END), body, sway);
    const hidden = short(1.1 * (1 - state['yarn.long']));
    setOpacity(yarn.glow, state['yarn.glow'] * (0.8 + 0.2 * breath));
    for (const strand of yarn.strands) {
      write(strand, 'd', path);
      write(strand, 'stroke-dashoffset', hidden);
    }
  }

  function poseWool(wool, lining, thread, state, sway, breath) {
    const matrix = woolMatrix(state, breath);
    const anchor = applyMatrix(matrix, THREAD_ANCHOR);
    setLayerMatrix(wool, matrix);
    setMatrix(lining, matrix);
    setMatrix(thread.upper, placed(anchor.x, anchor.y, sway.upper.value, 1, 1));
    setMatrix(thread.lower, placed(THREAD_JOINT.x, THREAD_JOINT.y, sway.lower.value, 1, 1));
  }

  function starMatrix(state, name, breath) {
    const swell = breath * 0.017;
    return placed(state[`${name}.x`], state[`${name}.y`] - breath * 0.9, state[`${name}.turn`],
      state[`${name}.wide`] * (1 - swell * 0.45), state[`${name}.tall`] * (1 + swell));
  }

  const EASES = {
    soft: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    out: (p) => 1 - Math.pow(1 - p, 3),
    drop: (p) => p * p,
    back: (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2),
    line: (p) => p,
  };

  function at(start, lasting, ease, goals) {
    return { start, lasting, ease, goals: flatten(goals, '', {}), from: null };
  }

  function touched(wide, tall) {
    return at(0, 90, 'out', { her: { wide, tall } });
  }

  function firstPush() {
    const { her } = NUDGED;
    return [
      touched(1.06, 0.93),
      at(90, 350, 'soft', { her: { x: 267, y: 166, turn: -3, tall: 1.06, wide: 0.98, left: [-14, 6, 1], smile: 0.4, yawn: 0.36 } }),
      at(440, 240, 'soft', { her: { y: 171, tall: 0.97, wide: 1.02, yawn: 0, smile: 0.8 } }),
      at(500, 340, 'out', { her: { crown: [30, 28, 1], left: [56, 14, 2] } }),
      at(580, 480, 'soft', { her: { x: her.x, y: her.y, turn: her.turn, tall: 1, wide: 1, right: her.right, faceX: her.faceX, faceY: her.faceY, faceWide: her.faceWide } }),
      at(660, 600, 'soft', { wool: NUDGED.wool }),
      at(840, 200, 'drop', { her: { crown: her.crown, left: her.left } }),
      at(1020, 110, 'out', { him: { x: 114, y: 150, turn: -19, wide: 0.78, tall: 1.16, smile: 0, wobble: 0.9, crown: [16, 34, 1.05], right: [-8, 30, 0.9], left: [-34, -40, 1.05], faceX: -4 } }),
      at(1130, 420, 'back', { him: { x: 122, y: 146, turn: -13, wide: 0.9, tall: 1.05, crown: [-10, -26, 1], left: [-22, -24, 1], faceY: -2 } }),
      at(1720, 180, 'back', { him: { leftEye: 1, brow: 0.7, lookX: 0, lookY: 0.15 } }),
      at(2060, 170, 'soft', { him: { lookX: 0.95, lookY: 0.3 } }),
      at(2900, 190, 'soft', { him: { lookX: 0, lookY: 0.1, brow: 0.35 } }),
      at(3700, 320, 'soft', { him: { wobble: 0, smile: 0.7 } }),
    ];
  }

  function secondPush() {
    const { her, him } = SPRAWLED;
    return [
      touched(1.06, 0.93),
      at(90, 380, 'soft', { her: { x: 250, y: 172, turn: -12, wide: 0.96, tall: 0.97, crown: [10, 30, 0.95], right: [18, 44, 0.95], left: [4, -46, 1], faceX: -3, faceY: 1, faceWide: 1 } }),
      at(180, 380, 'soft', { him: { x: 134, y: 154, turn: -4, wide: 1, tall: 1, crown: [-4, -14, 1], right: [2, 12, 1], left: [-8, -14, 1], wobble: 0, smile: 0.8, lookX: 0.5, lookY: 0.3, brow: 0.2 } }),
      at(400, 440, 'soft', { her: { yawn: 1, faceY: 0 } }),
      at(560, 260, 'soft', { him: { leftEye: 0.5 } }),
      at(700, 330, 'soft', { her: { y: 175, wide: 0.88, tall: 0.92, crown: [16, 44, 0.86], right: [34, 66, 0.85], left: [24, -70, 0.85] }, wool: { tall: 0.94, wide: 0.88 } }),
      at(1030, 170, 'out', { her: { x: her.x, y: 154, turn: 11, wide: 1.12, tall: 1.06, crown: [0, 0, 1.6], right: [0, 0, 2.7], rightFoot: [-4, 0, 2.4], leftFoot: [2, 0, 2.4], left: [2, 0, 2.7] } }),
      at(1030, 260, 'out', { wool: SPRAWLED.wool }),
      at(1080, 250, 'out', { him: { x: 67, y: 53, turn: -28, wide: 1.08, tall: 0.96, crown: [0, -6, 1.1], right: [4, 6, 1.25], rightFoot: [-6, -6, 1.15], leftFoot: [6, 6, 1.15], left: [-4, -6, 1.25], leftEye: 1.25, rightEye: 1.25, brow: 1.5, worry: 0.5, smile: 0, gasp: 1.1, lookX: 0.4, lookY: 0.6, faceX: 1 } }),
      at(1200, 520, 'back', { her: { y: her.y, turn: her.turn, wide: her.wide, tall: her.tall, crown: her.crown, right: her.right, rightFoot: her.rightFoot, leftFoot: her.leftFoot, left: her.left, faceX: 0 } }),
      at(1330, 190, 'drop', { him: { x: 68, y: 88, turn: -14, wide: 1.1, tall: 0.9, rightFoot: [10, 14, 1.05], leftFoot: [-12, -16, 1.05] } }),
      at(1520, 180, 'out', { him: { y: 80, wide: 0.95, tall: 1.06, gasp: 0.5, worry: 1 } }),
      at(1560, 300, 'soft', { him: { x: 75, turn: 14, right: [26, 16, 1.15], left: [18, 14, 1.2], lookY: 1 } }),
      at(1620, 420, 'soft', { her: { yawn: 0, smile: her.smile } }),
      at(1860, 340, 'soft', { him: { x: 64, y: him.y, turn: -24, right: [-16, -12, 1.2], left: [-26, -16, 1.15], tall: him.tall, wide: him.wide } }),
      at(2200, 300, 'soft', { him: { x: 72, turn: 6, right: [18, 10, 1.15], left: [12, 8, 1.15] } }),
      at(2500, 320, 'soft', { him: { x: him.x, turn: him.turn, crown: him.crown, right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: him.left, teeter: 1 } }),
      at(2560, 160, 'soft', { him: { gasp: 0, wobble: 1, lookX: 0, lookY: 0.05, leftEye: him.leftEye, rightEye: him.rightEye, brow: him.brow } }),
      at(4300, 180, 'soft', { him: { lookX: 0.25, lookY: 1 } }),
      at(4900, 180, 'soft', { him: { lookX: 0, lookY: 0.05 } }),
    ];
  }

  function thirdPush() {
    const { her } = FOOTED;
    const { him } = HANGING;
    const alone = ALONE.her;
    return [
      touched(1.12, 0.95),
      at(90, 260, 'soft', { her: { wide: her.wide, tall: her.tall } }),
      at(0, 320, 'soft', { her: { leftFoot: her.leftFoot, x: 225, y: her.y, turn: 11 }, wool: FOOTED.wool, foot: { turn: 214 } }),
      at(240, 420, 'soft', { foot: { out: 0.6 } }),
      at(440, 160, 'soft', { him: { lookX: 0.75, lookY: 1, brow: 1.2 } }),
      at(680, 170, 'soft', { foot: { turn: 225 } }),
      at(850, 170, 'soft', { foot: { turn: 212 } }),
      at(1020, 170, 'soft', { foot: { turn: 222 } }),
      at(1300, 200, 'soft', { him: { lookX: 0, lookY: 0.05 } }),
      at(1480, 300, 'soft', { foot: { out: 0.42, turn: 219 }, him: { teeter: 0 } }),
      at(1800, 340, 'soft', { foot: { out: 1.02, turn: 226 } }),
      at(1800, 420, 'soft', { her: { left: her.left, faceX: 1 } }),
      at(1950, 260, 'drop', { him: { x: 56, y: 84, turn: -30, leftEye: 1.2, rightEye: 1.2, right: [-26, -26, 1.2], left: [-14, -10, 1.15], wobble: 0, gasp: 0.7, lookX: 0.4, lookY: 0.8 } }),
      at(2210, 210, 'drop', { him: { x: 45, y: 118, turn: -62, faceTurn: 16, right: [26, 20, 1.3], left: [10, 10, 1.1], gasp: 1.1, brow: 1.5 } }),
      at(2420, 190, 'drop', { him: { x: 37, y: 226, turn: -47, faceTurn: 26, wide: 0.9, tall: 1.1, crown: [-2, -8, 1.1], right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: [-8, -6, 1] } }),
      at(2430, 130, 'out', { him: { gripRight: 1 } }),
      at(2610, 230, 'out', { him: { x: 44, y: 204, turn: -36, wide: 1, tall: 1.02, crown: him.crown, left: him.left } }),
      at(2840, 260, 'soft', { him: { x: 39, y: him.y, turn: -45, faceTurn: him.faceTurn, wide: him.wide, tall: him.tall, gasp: 0, wobble: 1 } }),
      at(2880, 160, 'soft', { him: { lookX: 0, lookY: 0.05, brow: 0.9 } }),
      at(3100, 440, 'soft', { him: { x: 47, turn: -36 } }),
      at(3230, 80, 'soft', { him: { leftEye: 0.05, rightEye: 0.05 } }),
      at(3330, 110, 'soft', { him: { leftEye: 1.2, rightEye: 1.2 } }),
      at(3560, 130, 'soft', { him: { y: 224, brow: 1.5 } }),
      at(3690, 80, 'out', { him: { gripRight: 0 } }),
      at(3690, 160, 'out', { him: { right: [-2, 0, 1.15], left: [2, 0, 1.15], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], wobble: 0, gasp: 1.1, lookY: 0.6 } }),
      at(3690, 560, 'drop', { him: { x: FALL.x, y: FALL.y, turn: -72, faceTurn: 46, wide: 0.66, tall: 0.7, crown: [0, 0, 1.15] }, trail: { x: FALL.x, y: FALL.y } }),
      at(3800, 450, 'soft', { trail: { long: 1.15, shine: 0.95, glow: 1 } }),
      at(4250, 120, 'line', { him: { alpha: 0 } }),
      at(4250, 260, 'line', { him: { y: FALL.y + 26, wide: 0.16, tall: 0.16 }, trail: { y: FALL.y + 26, shine: 0, glow: 0 } }),
      at(3800, 520, 'soft', { foot: { out: 0.52, turn: 208 } }),
      at(3940, 620, 'soft', { her: { smile: alone.smile, faceTurn: alone.faceTurn, right: alone.right } }),
      at(4420, 460, 'soft', { foot: { out: 0 } }),
      at(4560, 720, 'back', { her: { x: alone.x, y: alone.y, turn: alone.turn, crown: alone.crown, left: alone.left, leftFoot: alone.leftFoot, rightFoot: alone.rightFoot } }),
    ];
  }

  function climb() {
    const { her, him } = TOGETHER;
    const hanging = REACHING.him;
    const perched = CLIMBING.him;
    return [
      at(0, 60, 'line', { foot: { out: 0 }, trail: { long: 0, shine: 0, glow: 0 } }),
      at(60, 200, 'out', { him: { alpha: 1 } }),
      at(60, 460, 'out', { him: { x: hanging.x, y: hanging.y, turn: hanging.turn, faceTurn: hanging.faceTurn, crown: hanging.crown, right: hanging.right, rightFoot: hanging.rightFoot, leftFoot: hanging.leftFoot, left: hanging.left } }),
      at(230, 200, 'soft', { him: { gripLeft: 1 } }),
      at(560, 260, 'soft', { him: { x: 399, turn: 34, y: 221 } }),
      at(620, 220, 'soft', { him: { lookX: -0.6, lookY: -0.8, brow: 0.8 } }),
      at(960, 380, 'soft', { him: { x: 390, y: 176, turn: 22, faceTurn: -14, wide: 1.05, tall: 0.95, tremble: 1 } }),
      at(1380, 200, 'drop', { him: { x: 397, y: 212, turn: 39, faceTurn: -24, wide: 0.94, tall: 1.07, tremble: 0, gasp: 0.6, smile: 0 } }),
      at(1680, 220, 'soft', { him: { x: 398, y: 221, turn: 33, wide: 1.04, tall: 0.95, gasp: 0, wobble: 1, brow: 0.3 } }),
      at(1900, 380, 'out', { him: { x: 384, y: 97, turn: -8, faceTurn: 0, wide: 0.95, tall: 1.08, crown: [6, 14, 1.05], right: [14, 30, 1], rightFoot: [0, 4, 1.1], leftFoot: [0, 4, 1.1] } }),
      at(1900, 100, 'line', { him: { gripLeft: 0 } }),
      at(1980, 300, 'soft', { him: { left: [-6, -44, 1.15] } }),
      at(2280, 260, 'soft', { him: { x: perched.x, y: perched.y, turn: perched.turn, wide: 1.03, tall: 0.96, crown: perched.crown, right: perched.right, rightFoot: perched.rightFoot, leftFoot: perched.leftFoot, left: perched.left, wobble: 0, smile: 0.9, lid: 1, brow: 0.2, worry: 0.5 } }),
      at(2540, 300, 'soft', { him: { tall: 1.03, wide: 0.98, y: 109, lookX: -0.9, lookY: 0.5 } }),
      at(2840, 300, 'soft', { him: { tall: 0.98, wide: 1.01, y: 112, smile: 1.35 } }),
      at(3240, 260, 'soft', { him: { x: 368, y: 106, turn: -20, right: [-20, 20, 1], left: [10, -30, 1.1] } }),
      at(3240, 420, 'soft', { her: { x: 212, turn: 3, right: [24, 36, 1.1] } }),
      at(3500, 330, 'drop', { him: { x: 304, y: 160, turn: -46, crown: [18, 40, 1], right: [-10, 10, 1.1], left: [20, -20, 1.1] } }),
      at(3830, 120, 'out', { him: { x: 298, y: 174, turn: -34, wide: 1.14, tall: 0.86 }, her: { x: 205, y: 160, turn: -3 } }),
      at(3950, 360, 'back', { him: { x: 300, y: 165, turn: -12, wide: 1, tall: 1, crown: [6, 20, 1], right: [8, 20, 1], left: [0, -10, 1] } }),
      at(3950, 620, 'soft', { her: { x: 200, y: 169, turn: 8, wide: 1, tall: 1, crown: [2, -6, 1], rightFoot: [0, 0, 1], leftFoot: [0, 0, 1], left: [0, -10, 1.1], faceX: 3, faceY: 1, smile: 0.9, faceTurn: 0 } }),
      at(4360, 260, 'soft', { him: { lookX: -1, lookY: 0.2, smile: 1.4, brow: 0.5, worry: 0.2 } }),
      at(4560, 520, 'soft', { her: { crown: [-20, -20, 1], right: [-36, -12, 2.05], yawn: 0.25 } }),
      at(5060, 200, 'soft', { him: { lookY: -0.7 } }),
      at(5080, 820, 'soft', { wool: SLEEP.wool }),
      at(5180, 560, 'soft', { him: { x: him.x, y: him.y, turn: him.turn, tall: him.tall, crown: him.crown, right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: him.left, faceX: him.faceX, faceY: him.faceY } }),
      at(5560, 480, 'soft', { her: { x: her.x, y: her.y, turn: her.turn, crown: her.crown, right: her.right, faceX: her.faceX, faceY: her.faceY, faceWide: her.faceWide, yawn: 0, smile: 1.1 } }),
      at(6120, 340, 'soft', { him: { leftEye: 0, rightEye: 0, brow: 0, worry: 0, lookY: 0, smile: him.smile } }),
      at(6470, 60, 'line', { him: { lid: 0, lookX: 0 } }),
      at(6460, 300, 'soft', { her: { smile: her.smile } }),
    ];
  }

  function bringGift() {
    const { her, him, quilt, wool } = GIFTED;
    return [
      at(0, 260, 'line', { quilt: { alpha: 1 } }),
      at(0, 720, 'soft', { quilt: { x: 26, y: -150, turn: -15, wide: 0.6, tall: 0.78 } }),
      at(720, 680, 'soft', { quilt: { x: 74, y: -92, turn: 13, wide: 0.64, tall: 0.72 } }),
      at(1400, 440, 'drop', { quilt: { x: 50, y: 4, turn: -8, wide: 0.7, tall: 0.66 } }),
      at(1840, 110, 'out', { him: { y: 180, wide: 1.12, tall: 0.84 }, quilt: { wide: 0.76, tall: 0.62 } }),
      at(1950, 460, 'back', { him: { y: 172, wide: 1, tall: 1 }, quilt: { y: -6, wide: 0.64, tall: 0.86 } }),
      at(1900, 150, 'back', { him: { leftEye: 1.15, rightEye: 1.15, brow: 1.3, smile: 0, gasp: 0.7, lookX: 0, lookY: -0.3 } }),
      at(2050, 720, 'soft', { wool, her: { x: her.x, turn: her.turn, right: her.right } }),
      at(2420, 240, 'soft', { him: { lookY: 1, gasp: 0, smile: 0.8, brow: 0.8 } }),
      at(3000, 260, 'soft', { him: { lookY: 0.05, smile: 1.6, lid: 0.8, brow: 0.5 } }),
      at(3500, 520, 'soft', { quilt: { y: quilt.y, tall: quilt.tall, turn: quilt.turn }, him: { x: him.x, y: him.y, turn: him.turn } }),
      at(3900, 380, 'soft', { him: { leftEye: 0, rightEye: 0, brow: 0, smile: him.smile } }),
      at(4300, 60, 'line', { him: { lid: 0 } }),
    ];
  }

  function shareQuilt() {
    const { her, him, quilt, wool } = SHARED;
    return [
      at(0, 460, 'soft', { her: { x: 186, turn: 4, right: [-14, -6, 2], yawn: 0.35 } }),
      at(420, 900, 'soft', { quilt, wool: { x: 0, y: 0, wide: 1, tall: 1, turn: 0 } }),
      at(420, 240, 'soft', { him: { leftEye: 0.9, rightEye: 0.9, lookX: -0.8, lookY: 0.1, brow: 0.5, smile: 1 } }),
      at(1200, 560, 'soft', { her: { x: her.x, y: her.y, turn: her.turn, right: her.right, crown: her.crown, faceX: her.faceX, yawn: 0, smile: 1.4 } }),
      at(1300, 460, 'soft', { him: { x: him.x, y: him.y, turn: him.turn, crown: him.crown, smile: him.smile } }),
      at(1900, 340, 'soft', { him: { leftEye: 0, rightEye: 0, brow: 0, lookX: 0, lookY: 0 } }),
    ];
  }

  function firstPull() {
    const { her, him, quilt, wool } = HALVED;
    return [
      touched(1.05, 0.95),
      at(90, 440, 'soft', { her }),
      at(160, 560, 'soft', { quilt, wool }),
      at(420, 380, 'soft', { him: { x: him.x, y: him.y, turn: him.turn, crown: him.crown, right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: him.left, faceX: him.faceX, faceY: him.faceY } }),
      at(900, 180, 'back', { him: { leftEye: 1, brow: 0.7, lookX: -0.95, lookY: 0.5, smile: 0, wobble: 0.8 } }),
      at(1500, 190, 'soft', { him: { lookX: 0, lookY: 0.05 } }),
      at(2300, 320, 'soft', { him: { wobble: 0, smile: him.smile, brow: him.brow } }),
    ];
  }

  function secondPull() {
    const { her, him, quilt, wool } = CORNERED;
    return [
      touched(1.05, 0.95),
      at(90, 360, 'soft', { her: { yawn: 0.9 } }),
      at(420, 420, 'soft', { her }),
      at(420, 460, 'soft', { quilt, wool }),
      at(560, 260, 'out', { him: { x: 300, y: 146, turn: 20, wide: 1.05, tall: 0.96, crown: [0, -4, 1.05], leftEye: 1.2, rightEye: 1.2, brow: 1.4, lookX: -0.7, lookY: 0.6, smile: 0, gasp: 0.8 } }),
      at(700, 420, 'soft', { her: { yawn: 0 } }),
      at(820, 420, 'back', { him: { x: him.x, y: him.y, turn: him.turn, wide: him.wide, tall: him.tall, crown: him.crown, right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: him.left } }),
      at(1240, 200, 'soft', { him: { gasp: 0, wobble: 1, worry: him.worry, tremble: him.tremble, leftEye: him.leftEye, rightEye: him.rightEye } }),
      at(1560, 180, 'soft', { him: { lookX: 0, lookY: 0.05, brow: him.brow } }),
    ];
  }

  function thirdPull() {
    const { her, him, roll, wool } = ROLLED;
    return [
      touched(1.05, 0.95),
      at(60, 260, 'soft', { her: { x: 150, turn: -34 }, quilt: { x: -74, turn: 6 } }),
      at(100, 280, 'out', { him: { x: 286, y: 158, turn: -10, tremble: 0, wobble: 0, gasp: 0.6, brow: 1.4, left: [-50, -16, 1.35], lookX: -0.9, lookY: 0.6 } }),
      at(420, 220, 'soft', { him: { x: 306, y: 150, turn: 18, gasp: 0 }, quilt: { x: -58, turn: 14 }, her: { x: 158, turn: -20 } }),
      at(680, 220, 'drop', { him: { x: 280, y: 158, turn: -18, gasp: 1, left: [-46, -10, 1.7] }, quilt: { x: -80, wide: 0.5 }, her: { x: 148, turn: -40 } }),
      at(760, 180, 'soft', { her: { right: her.right, rightFoot: her.rightFoot, leftFoot: her.leftFoot, left: her.left, crown: her.crown } }),
      at(900, 100, 'line', { roll: { alpha: 1, hold: 1 } }),
      at(900, 120, 'line', { quilt: { alpha: 0 }, wool }),
      at(900, 940, 'soft', { roll: { x: roll.x, y: roll.y, turn: roll.turn } }),
      at(900, 940, 'line', { her: { turn: her.turn, faceX: 0, faceY: 0, faceWide: 1 } }),
      at(900, 520, 'out', { roll: { wide: 1.08, tall: 1.06 } }),
      at(1840, 340, 'back', { roll: { wide: 1, tall: 1 }, her: { smile: her.smile } }),
      at(900, 250, 'out', { him: { x: 344, y: 116, turn: 44, wide: 0.94, tall: 1.08, gasp: 1.1, leftEye: 1.25, rightEye: 1.25, left: [10, 20, 1.1], right: [6, 10, 1.1] } }),
      at(1150, 420, 'back', { him: { x: him.x, y: him.y, turn: him.turn, wide: him.wide, tall: him.tall, crown: him.crown, rightFoot: him.rightFoot, leftFoot: him.leftFoot, right: [-6, -6, 1], left: [2, 6, 1] } }),
      at(1600, 200, 'soft', { him: { gasp: 0, wobble: 1, worry: him.worry, brow: him.brow, tremble: him.tremble, leftEye: him.leftEye, rightEye: him.rightEye, lookX: -1, lookY: 0.4 } }),
      at(2250, 180, 'soft', { him: { lookX: 0, lookY: 0.05 } }),
      at(2850, 180, 'soft', { him: { lookX: -0.4, lookY: 1 } }),
      at(2700, 40, 'line', { yarn: { alpha: 1 } }),
      at(2740, 900, 'soft', { yarn: { long: 1 } }),
      at(3300, 420, 'back', { him: { left: him.left, right: him.right } }),
      at(3700, 200, 'soft', { him: { lookX: 0, lookY: 0.05, faceX: him.faceX, faceY: him.faceY } }),
      at(4300, 340, 'soft', { him: { wobble: 0, smile: him.smile } }),
    ];
  }

  function warmUp() {
    const { her, him, yarn } = WARMED;
    return [
      at(0, 900, 'soft', { yarn }),
      at(300, 500, 'soft', { him: { tremble: 0, worry: 0.2, brow: 0.4, smile: 1.1, lookX: -0.7, lookY: 0.8 } }),
      at(900, 900, 'soft', { him: { x: him.x, y: him.y, turn: him.turn, wide: him.wide, tall: him.tall, crown: him.crown, right: him.right, rightFoot: him.rightFoot, leftFoot: him.leftFoot, left: him.left, faceX: him.faceX, faceY: him.faceY, lid: 0.9, lookX: -0.9, lookY: 0 } }),
      at(1500, 500, 'soft', { roll: { x: 187 }, her: { smile: her.smile } }),
      at(1900, 420, 'soft', { him: { leftEye: 0, rightEye: 0, brow: 0, worry: 0, smile: him.smile } }),
      at(2330, 60, 'line', { him: { lid: 0, lookX: 0 } }),
    ];
  }

  function createScore(state) {
    let cues = [];
    let marks = [];
    let clock = 0;
    let finish = null;

    function begin(cue) {
      const keys = Object.keys(cue.goals);
      for (const other of cues) {
        if (other !== cue && other.from) keys.forEach((key) => delete other.goals[key]);
      }
      cue.from = Object.fromEntries(keys.map((key) => [key, state[key]]));
    }

    function isMoving(cue) {
      const progress = clamp((clock - cue.start) / cue.lasting, 0, 1);
      const eased = EASES[cue.ease](progress);
      for (const [key, goal] of Object.entries(cue.goals)) state[key] = cue.from[key] + (goal - cue.from[key]) * eased;
      return progress < 1;
    }

    function drop() {
      const done = finish;
      cues = [];
      marks = [];
      finish = null;
      if (done) done();
    }

    function step(milliseconds) {
      if (!finish) return;
      clock += milliseconds;
      const due = marks.filter((mark) => mark.start <= clock);
      marks = marks.filter((mark) => mark.start > clock);
      due.forEach((mark) => mark.act());
      cues.filter((cue) => cue.start <= clock && !cue.from).forEach(begin);
      cues = cues.filter((cue) => cue.start > clock || isMoving(cue));
      if (!cues.length && !marks.length) drop();
    }

    function play(nextCues, nextMarks) {
      drop();
      cues = nextCues.slice().sort((a, b) => a.start - b.start);
      marks = nextMarks.slice();
      clock = 0;
      return new Promise((resolve) => { finish = resolve; });
    }

    return { step, play, drop };
  }

  function animated(node, frames, duration, easing) {
    return new Promise((resolve) => {
      const animation = node.animate(frames, { duration, easing });
      animation.onfinish = resolve;
      animation.oncancel = resolve;
    });
  }

  function createMurmurs(root) {
    let line = null;

    function release() {
      const leaving = line;
      line = null;
      return leaving;
    }

    async function hush() {
      const leaving = release();
      if (!leaving) return;
      leaving.style.opacity = 0;
      await animated(leaving, [{ opacity: 1 }, { opacity: 0 }], 260, 'ease-out');
      leaving.remove();
    }

    function writeWord(word, delay, calm) {
      const span = document.createElement('span');
      span.textContent = word;
      line.append(span, ' ');
      span.animate(
        [{ opacity: 0, transform: calm ? 'none' : 'translateY(.35em) rotate(-3deg)' }, { opacity: 1, transform: 'none' }],
        { duration: calm ? 240 : 380, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' },
      );
    }

    function speak(text, spot, pace) {
      hush();
      if (!text) return;
      line = document.createElement('p');
      line.className = 'mazal-bed-murmur';
      line.lang = 'he';
      line.dir = 'rtl';
      line.style.left = `${spot.x / WIDTH * 100}%`;
      line.style.top = `${spot.y / HEIGHT * 100}%`;
      line.style.transform = `translate(-50%,-50%) rotate(${spot.turn}deg)`;
      root.appendChild(line);
      text.split(' ').forEach((word, i) => writeWord(word, i * pace, !pace));
    }

    async function tumble() {
      const falling = release();
      if (!falling) return;
      falling.style.opacity = 0;
      await animated(falling, [
        { transform: 'translate(-50%,-50%) rotate(-4deg)', opacity: 1 },
        { transform: 'translate(-86%,130%) rotate(-34deg)', opacity: 0 },
      ], 640, 'cubic-bezier(.5,0,.9,.6)');
      falling.remove();
    }

    return { speak, hush, tumble };
  }

  function styleSheet() {
    return `.mazal-bed{position:absolute;left:0;top:50%;width:100%;aspect-ratio:${WIDTH}/${HEIGHT};transform:translateY(-50%);direction:ltr;opacity:0;pointer-events:none;container-type:inline-size;-webkit-user-select:none;user-select:none}
.mazal-bed::before{content:"";position:absolute;inset:-30% -4% -26%;background:radial-gradient(closest-side,rgba(244,240,226,.2),rgba(206,226,226,.075) 50%,rgba(190,214,216,0))}
.mazal-bed-boat,.mazal-bed-boat>*{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mazal-bed-boat{transform-origin:50% ${short(PIVOT.y / HEIGHT * 100)}%;will-change:transform}
.mazal-bed-picture{background-size:100% 100%;transform-origin:0 0;will-change:transform}
.mazal-bed-streak,.mazal-bed-glow{position:absolute;opacity:0;will-change:transform,opacity}
.mazal-bed-streak{left:-3.9%;top:-55.7%;width:7.8%;height:56.8%;transform-origin:50% 98%;background:radial-gradient(50% 100% at 50% 98%,rgba(255,250,240,.95),rgba(255,238,207,.5) 34%,rgba(255,230,189,0))}
.mazal-bed-glow{left:-14%;top:-17.5%;width:28%;height:35%;background:radial-gradient(closest-side,#fffdf6,rgba(255,242,216,.72) 22%,rgba(255,231,194,.2) 55%,rgba(255,231,194,0))}
.mazal-bed-sleeper{all:unset;position:absolute;min-width:88px;min-height:88px;border-radius:44%;cursor:pointer;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.mazal-bed-sleeper:focus-visible{box-shadow:0 0 0 2px rgba(251,241,220,.7)}
.mazal-bed-sleeper:disabled{pointer-events:none}
.mazal-bed-sleeper.pulls{touch-action:none;border-radius:16%}
.mazal-bed-murmur{position:absolute;margin:0;max-width:none;letter-spacing:0;white-space:nowrap;color:#fbf1dc;font-family:"Gveret Levin","Frank Ruhl Libre",serif;font-weight:400;font-size:20px;font-size:max(19px,5.8cqw);line-height:1.2;text-shadow:0 0 14px rgba(5,13,22,.6)}
.mazal-bed-murmur span{display:inline-block}`;
  }

  function addBox(parent, tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    parent.appendChild(node);
    return node;
  }

  function addSleeper(root, label) {
    const sleeper = addBox(root, 'button', 'mazal-bed-sleeper');
    sleeper.type = 'button';
    sleeper.disabled = true;
    sleeper.setAttribute('aria-label', label);
    return sleeper;
  }

  function addPicture(parent, picture) {
    const node = addBox(parent, 'div', 'mazal-bed-picture');
    node.style.backgroundImage = picture;
    return node;
  }

  let mounted = 0;

  function buildScene(host, labels) {
    mounted += 1;
    const id = `mazal-bed-${mounted}-`;
    const root = addBox(host, 'div', 'mazal-bed');
    addBox(root, 'style', '').textContent = styleSheet();
    const streak = addBox(root, 'div', 'mazal-bed-streak');
    const boat = addBox(root, 'div', 'mazal-bed-boat');
    addPicture(boat, moonPicture());
    const cast = draw(boat, 'svg', { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, 'aria-hidden': 'true', focusable: 'false' });
    drawPillow(cast, id);
    const lining = drawLining(cast);
    const him = drawStar(cast, id, HIM);
    const her = drawStar(cast, id, HER);
    const foot = drawFoot(cast, id);
    const thread = drawThread(cast);
    const wool = addPicture(boat, woolPicture());
    const quilt = addPicture(boat, quiltPicture());
    const roll = addPicture(boat, rollPicture());
    const front = draw(boat, 'svg', { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, 'aria-hidden': 'true', focusable: 'false' });
    const yarn = drawYarn(front);
    const glow = addBox(root, 'div', 'mazal-bed-glow');
    return {
      root, boat, streak, glow, him, her, foot, thread, wool, lining, quilt, roll, yarn,
      hisFace: drawHisFace(him.face), herFace: drawHerFace(her.face), sleeper: addSleeper(root, labels.sleeper),
    };
  }

  function breathAt(seconds, period, phase) {
    const angle = seconds / period * Math.PI * 2 + phase;
    return Math.sin(angle) + 0.22 * Math.sin(angle * 2 + 0.6);
  }

  function slowBlink(seconds) {
    const moment = seconds % 3.7;
    return moment < 0.24 ? 1 - Math.sin(moment / 0.24 * Math.PI) : 1;
  }

  function createMotion(name) {
    return { name, last: null, speed: { x: 0, y: 0, turn: 0 } };
  }

  function followMotion(motion, state, seconds) {
    const now = { x: state[`${motion.name}.x`], y: state[`${motion.name}.y`], turn: state[`${motion.name}.turn`] };
    const last = motion.last || now;
    for (const axis of ['x', 'y', 'turn']) {
      const speed = clamp((now[axis] - last[axis]) / seconds, -900, 900);
      motion.speed[axis] += (speed - motion.speed[axis]) * 0.4;
    }
    motion.last = now;
    return motion.speed;
  }

  function leanOf(state) {
    const hers = state['her.x'] - PIVOT.x;
    const his = (state['him.x'] - PIVOT.x) * (1 - state['him.free']) * state['him.alpha'];
    return (hers + his) * 0.03;
  }

  function createPuppets(scene) {
    const state = flatten(SLEEP, '', {});
    const limbs = { her: createLimbs('her'), him: createLimbs('him') };
    const motions = { her: createMotion('her'), him: createMotion('him') };
    const boat = { value: 0, speed: 0 };
    const sway = { upper: { value: 0, speed: 0 }, lower: { value: 0, speed: 0 } };
    let time = 0;
    let tilt = 0;
    let tug = 0;
    let tugGoal = 0;

    function hisMatrix(breath, unturn) {
      if (state['him.free']) return multiply(unturn, starMatrix(state, 'him', 0));
      const shiver = state['him.tremble'] * Math.sin(time * 74) * 0.7;
      const teeter = state['him.teeter'] * Math.sin(time * 3.1) * 3.2;
      return multiply(shifted(shiver, 0), multiply(turnedAround(LEFT_TIP, teeter), starMatrix(state, 'him', breath)));
    }

    function render(hers, hisPlace, blink) {
      scene.boat.style.transform = `translateY(${short(state['boat.lift'] / HEIGHT * 100)}%) rotate(${short(tilt)}deg)`;
      poseLimbs(scene.her, limbs.her);
      poseLimbs(scene.him, limbs.him);
      poseBody(scene.her, herMatrix(state, hers));
      poseBody(scene.him, hisPlace);
      setOpacity(scene.him.root, state['him.alpha']);
      poseHerFace(scene.herFace, state);
      poseHisFace(scene.hisFace, state, blink);
      poseFoot(scene.foot, state);
      poseTrail(scene.streak, scene.glow, state);
      poseWool(scene.wool, scene.lining, scene.thread, state, sway, hers);
      setOpacity(scene.lining, 1 - state['roll.alpha']);
      scene.wool.style.opacity = short(1 - state['roll.alpha']);
      poseQuilt(scene.quilt, scene.roll, state, hers, tug);
      poseYarn(scene.yarn, scene.thread, state, hisPlace, hers, sway.lower.value);
    }

    function step(seconds, alive, blinks) {
      time += seconds;
      const hers = breathAt(time, 4.3, 0) * alive;
      const his = breathAt(time, 4.9, 1.7) * alive;
      const drift = Math.sin(time * 0.72) * alive;
      stepLimbs(HER, limbs.her, state, followMotion(motions.her, state, seconds), hers, seconds);
      stepLimbs(HIM, limbs.him, state, followMotion(motions.him, state, seconds), his, seconds);
      tug += (tugGoal - tug) * (1 - Math.exp(-seconds * 14));
      stepSpring(boat, leanOf(state), 13, 1.25, seconds);
      tilt = boat.value + Math.sin(time * 0.87) * 1.15 * alive;
      stepSpring(sway.upper, drift * 3.4 - tilt * 0.8, 26, 2.6, seconds);
      stepSpring(sway.lower, Math.sin(time * 0.72 - 0.9) * 5 * alive - sway.upper.speed * 0.16, 34, 3, seconds);
      const hisPlace = hisMatrix(his, turnedAround(PIVOT, -tilt));
      holdOn(HIM, limbs.him[1], LIMB_ANGLES[1], hisPlace, LEFT_GRIP, state['him.gripRight']);
      holdOn(HIM, limbs.him[4], LIMB_ANGLES[4], hisPlace, RIGHT_GRIP, state['him.gripLeft']);
      render(hers, hisPlace, blinks ? slowBlink(time) : 1);
    }

    function settle() {
      restLimbs(limbs.her, state);
      restLimbs(limbs.him, state);
      motions.her.last = null;
      motions.him.last = null;
      boat.value = leanOf(state);
      boat.speed = 0;
      step(0.001, 0, false);
    }

    function hold(pose) {
      Object.assign(state, flatten(SLEEP, '', {}), flatten(pose, '', {}));
      settle();
    }

    function pullAt(distance) {
      tugGoal = distance;
    }

    function liftGift() {
      Object.assign(state, { 'quilt.x': 66, 'quilt.y': -214, 'quilt.wide': 0.46, 'quilt.tall': 0.6, 'quilt.turn': 16, 'quilt.alpha': 0 });
    }

    function readyRoll() {
      Object.assign(state, { 'roll.x': 176, 'roll.y': 168, 'roll.turn': 372, 'roll.wide': 0.74, 'roll.tall': 0.9 });
    }

    function kick(speed) {
      boat.speed += speed;
    }

    function letGo() {
      const spot = applyMatrix(turnedAround(PIVOT, tilt), { x: state['him.x'], y: state['him.y'] });
      Object.assign(state, {
        'him.x': spot.x, 'him.y': spot.y, 'him.turn': state['him.turn'] + tilt, 'him.free': 1, 'trail.x': spot.x, 'trail.y': spot.y,
      });
      kick(9);
    }

    function bringBack() {
      const below = {
        ...CLIMBING.him, ...REACHING.him, x: 404, y: 366, turn: 30, wide: 1, tall: 1, free: 0, alpha: 0, teeter: 0, tremble: 0, gripLeft: 0, gripRight: 0,
        lid: 0.9, brow: 0.3, smile: 0.5, gasp: 0, wobble: 0, right: [-6, -6, 1], rightFoot: [-8, -8, 1], leftFoot: [6, 6, 1], left: [34, 14, 1.9],
      };
      Object.assign(state, flatten({ him: below }, '', {}));
      restLimbs(limbs.him, state);
      motions.him.last = null;
    }

    settle();
    return { state, step, hold, kick, letGo, bringBack, pullAt, liftGift, readyRoll };
  }

  const HIT_AREAS = [
    { left: 40, top: 22, width: 40, height: 50 },
    { left: 33, top: 22, width: 46, height: 50 },
    { left: 27, top: 20, width: 56, height: 52 },
  ];
  const PULL_AREA = { left: 12, top: 16, width: 76, height: 62 };
  const MURMUR_SPOTS = [{ x: 136, y: 50, turn: -4 }, { x: 272, y: 34, turn: 2.5 }, { x: 205, y: 44, turn: -4 }];
  const PULLED_SPOTS = [{ x: 278, y: 62, turn: 3 }, { x: 272, y: 48, turn: -2.5 }, { x: 262, y: 44, turn: 2.5 }];

  function create(host, labels) {
    const scene = buildScene(host, labels);
    const puppets = createPuppets(scene);
    const score = createScore(puppets.state);
    const murmurs = createMurmurs(scene.root);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let phase = 'hidden';
    let pushes = 0;
    let pulls = 0;
    let busy = false;
    let ending = Promise.resolve();
    let frame = 0;
    let last = 0;

    function tick(now) {
      const milliseconds = clamp(now - last, 1, 48);
      last = now;
      score.step(milliseconds);
      puppets.step(milliseconds / 1000, reduced.matches ? 0 : 1, !busy && !reduced.matches);
      if (phase !== 'destroyed') frame = requestAnimationFrame(tick);
    }

    function run() {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function coverSleeper(area) {
      for (const [side, value] of Object.entries(area)) scene.sleeper.style[side] = `${value}%`;
    }

    async function dissolve(pose) {
      const ghost = scene.boat.cloneNode(true);
      ghost.querySelectorAll('linearGradient,radialGradient').forEach((paint) => paint.remove());
      scene.boat.before(ghost);
      puppets.hold(pose);
      animated(scene.boat, [{ opacity: 0 }, { opacity: 1 }], 320, 'ease-in-out');
      ghost.style.opacity = 0;
      await animated(ghost, [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], 580, 'ease-in-out');
      ghost.remove();
    }

    function posing(start, pose) {
      return { start, act: () => dissolve(pose) };
    }

    function jolting(start, speed) {
      return { start, act: () => puppets.kick(speed) };
    }

    function speaking(start, text, spot, pace) {
      return { start, act: () => murmurs.speak(text, MURMUR_SPOTS[spot], pace) };
    }

    function sighing(start, text, spot, pace) {
      return { start, act: () => murmurs.speak(text, PULLED_SPOTS[spot], pace) };
    }

    const livelyPulls = [
      { settled: 3000, cues: firstPull, marks: (text) => [jolting(160, -6), sighing(1500, text, 0, 120)] },
      { settled: 3300, cues: secondPull, marks: (text) => [jolting(420, -8), sighing(1560, text, 1, 120)] },
      { settled: 5400, cues: thirdPull, marks: (text) => [{ start: 0, act: puppets.readyRoll }, jolting(100, -5), jolting(900, -14), jolting(1150, 8), sighing(3700, text, 2, 170)] },
    ];

    const calmPulls = [HALVED, CORNERED, ROLLED].map((pose, i) => (
      { settled: 2400, cues: () => [], marks: (text) => [posing(0, pose), sighing(420, text, i, 0)] }
    ));

    const lively = [
      { settled: 3300, cues: firstPush, marks: (text) => [jolting(0, 3), jolting(1030, -10), speaking(2150, text, 0, 120)] },
      { settled: 4000, cues: secondPush, marks: (text) => [jolting(0, 3), jolting(1080, -16), jolting(1520, -9), speaking(2700, text, 1, 120)] },
      {
        settled: 4250,
        cues: thirdPush,
        marks: (text) => [jolting(0, 3), speaking(860, text, 2, 260), { start: 2230, act: murmurs.tumble }, jolting(2610, -9), { start: 3690, act: puppets.letGo }],
      },
    ];

    const calm = [
      { settled: 1700, cues: () => [], marks: (text) => [posing(0, NUDGED), speaking(420, text, 0, 0)] },
      { settled: 1700, cues: () => [], marks: (text) => [posing(0, SPRAWLED), speaking(420, text, 1, 0)] },
      {
        settled: 3300,
        cues: () => [],
        marks: (text) => [posing(0, FOOTED), speaking(320, text, 2, 0), { start: 1500, act: murmurs.hush }, posing(1500, HANGING), posing(2500, FALLING), posing(3300, ALONE), { start: 3900, act: () => {} }],
      },
    ];

    function perform(part, text) {
      return new Promise((resolve) => {
        ending = score.play(part.cues(), [...part.marks(text), { start: part.settled, act: resolve }]);
        ending.then(resolve);
      });
    }

    async function appear() {
      if (phase !== 'hidden') return;
      phase = 'appearing';
      puppets.state['boat.lift'] = reduced.matches ? 0 : 30;
      scene.root.style.opacity = 1;
      animated(scene.root, [{ opacity: 0 }, { opacity: 1 }], 1300, 'ease-out');
      run();
      await score.play([at(0, 1700, 'out', { boat: { lift: 0 } })], []);
      if (phase !== 'appearing') return;
      phase = 'asleep';
      scene.sleeper.disabled = false;
    }

    async function push(murmur) {
      if (phase !== 'asleep' || busy) return 0;
      const number = pushes + 1;
      busy = true;
      pushes = number;
      murmurs.hush();
      if (number === 3) {
        phase = 'fallen';
        scene.sleeper.disabled = true;
      }
      await perform((reduced.matches ? calm : lively)[number - 1], murmur);
      busy = false;
      if (phase === 'asleep') coverSleeper(HIT_AREAS[number]);
      return number;
    }

    function climbLively() {
      puppets.bringBack();
      return score.play(climb(), [jolting(430, 9), jolting(1580, 6), jolting(3840, -8)]);
    }

    function climbCalmly() {
      return score.play([], [posing(0, CLIMBING), posing(1500, TOGETHER), { start: 2200, act: () => {} }]);
    }

    async function climbBack() {
      if (phase !== 'fallen') return;
      phase = 'climbing';
      busy = true;
      await ending;
      if (phase !== 'climbing') return;
      await (reduced.matches ? climbCalmly() : climbLively());
      busy = false;
      if (phase === 'climbing') phase = 'together';
    }

    function calmly(pose) {
      return score.play([], [posing(0, pose), { start: 900, act: () => {} }]);
    }

    async function gift() {
      if (phase !== 'together') return;
      phase = 'gifted';
      busy = true;
      if (!reduced.matches) puppets.liftGift();
      await (reduced.matches ? calmly(GIFTED) : score.play(bringGift(), [jolting(1840, 10)]));
      busy = false;
    }

    async function share(label) {
      if (phase !== 'gifted') return;
      phase = 'sharing';
      busy = true;
      await (reduced.matches ? calmly(SHARED) : score.play(shareQuilt(), []));
      busy = false;
      if (phase !== 'sharing') return;
      phase = 'shared';
      scene.sleeper.setAttribute('aria-label', label);
      scene.sleeper.classList.add('pulls');
      coverSleeper(PULL_AREA);
      scene.sleeper.disabled = false;
    }

    function stretch(distance) {
      if (phase === 'shared' && !busy) puppets.pullAt(clamp(distance, -20, 7));
    }

    async function pull(murmur) {
      if (phase !== 'shared' || busy) return;
      busy = true;
      murmurs.hush();
      puppets.pullAt(0);
      const part = (reduced.matches ? calmPulls : livelyPulls)[pulls];
      pulls += 1;
      if (pulls === livelyPulls.length) {
        phase = 'rolled';
        scene.sleeper.disabled = true;
      }
      await perform(part, murmur);
      busy = false;
    }

    async function warm() {
      if (phase !== 'rolled') return;
      phase = 'warm';
      busy = true;
      await ending;
      murmurs.hush();
      await (reduced.matches ? calmly(WARMED) : score.play(warmUp(), [jolting(900, -4)]));
      busy = false;
    }

    function pointOn(x, y) {
      const box = scene.root.getBoundingClientRect();
      return { x: box.left + x / WIDTH * box.width, y: box.top + y / HEIGHT * box.height };
    }

    async function vanish() {
      if (phase === 'destroyed' || phase === 'vanished') return;
      phase = 'vanished';
      scene.sleeper.disabled = true;
      const { opacity } = getComputedStyle(scene.root);
      scene.root.style.opacity = 0;
      await animated(scene.root, [{ opacity }, { opacity: 0 }], reduced.matches ? 500 : 1100, 'ease-in');
      cancelAnimationFrame(frame);
      score.drop();
    }

    function destroy() {
      if (phase === 'destroyed') return;
      phase = 'destroyed';
      cancelAnimationFrame(frame);
      score.drop();
      scene.root.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      scene.root.remove();
    }

    function fallPoint() {
      return pointOn(FALL.x, FALL.y);
    }

    coverSleeper(HIT_AREAS[0]);
    return { el: scene.root, sleeper: scene.sleeper, appear, push, fallPoint, climbBack, gift, share, stretch, pull, warm, pointOn, vanish, destroy };
  }

  window.Mazal = window.Mazal || {};
  window.Mazal.bed = { create };
})();
