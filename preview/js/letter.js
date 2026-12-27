(function () {
  'use strict';

  const root = (window.Mazal = window.Mazal || {});

  const STYLE_ID = 'mazal-letter-style';
  const INK = '#3a2233';
  const PERSPECTIVE = 1300;
  const WRITING_SECONDS = 24;
  const PEN_PACE = 0.1;
  const HEART_SECONDS = 1.05;
  const SUN = { x: -0.28, y: 0.96 };
  const THREAD = {
    core: '#f0413c',
    light: '#ff7d6b',
    dark: '#b3202a',
    ply: 'rgba(120,12,28,.58)',
    halo: 'rgba(104,22,40,.26)',
  };

  const CSS = `
.mzl{position:absolute;inset:0;overflow:hidden;direction:rtl;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;color:${INK};font-family:"Gveret Levin","Frank Ruhl Libre",cursive;font-weight:400}
.mzl canvas{display:block}
.mzl-tied{cursor:grab}
.mzl-tied.mzl-pulling{cursor:grabbing}
.mzl-thread{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.mzl-scroll{position:absolute;inset:0;overflow:hidden;overscroll-behavior:contain;scrollbar-width:none}
.mzl-scroll::-webkit-scrollbar{display:none}
.mzl-field{position:relative;min-height:100%;overflow:hidden}
.mzl-drift{position:absolute;left:0;top:0;width:0;height:0}
.mzl-rig,.mzl-page,.mzl-shadow{position:absolute;left:0;top:0}
.mzl-rig{transform-style:preserve-3d;will-change:transform}
.mzl-panel{position:absolute;left:0;transform-style:preserve-3d;will-change:transform}
.mzl-face{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.mzl-face canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.mzl-outer{transform:rotateX(180deg)}
.mzl-past-below{bottom:-1px}
.mzl-past-above{top:-1px}
.mzl-veil{opacity:0;will-change:opacity}
.mzl-shadow{pointer-events:none;will-change:transform,opacity}
.mzl-shadow>canvas{position:absolute;width:100%;height:100%}
.mzl-page{visibility:hidden;margin:0;outline:none}
.mzl-page>canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.mzl-text{position:relative;will-change:transform}
.mzl-p{margin:0;line-height:1.46;letter-spacing:.022em;word-spacing:.17em;text-wrap:pretty}
.mzl-word{white-space:nowrap}
.mzl-greeting{font-size:1.13em;margin-bottom:.42em}
.mzl-body{margin-bottom:.56em}
.mzl-closing,.mzl-signature{margin-right:43%}
.mzl-first-closing{margin-top:.95em}
.mzl-split{display:flex;flex-direction:column}
.mzl-line{display:block;white-space:pre;position:relative;padding:.3em .55em;margin:-.3em -.55em;opacity:0;transform-origin:100% 60%}
.mzl-line.mzl-inked{opacity:1;transition:color 1.5s ease-out,text-shadow 1.5s ease-out,opacity .45s ease-out}
.mzl-line.mzl-wet{opacity:1;color:#26121f;text-shadow:0 0 .06em rgba(58,34,51,.42);transition:none}
.mzl-reach{margin-left:.13em}
.mzl-after-tav{margin-right:.17em}
.mzl-dash{position:relative;display:inline-block;width:.74em}
.mzl-dash>span{color:transparent;text-shadow:none}
.mzl-dash>svg{position:absolute;left:0;top:50%;width:100%;height:.36em;margin-top:-.13em;overflow:visible}
.mzl-heart{position:absolute;pointer-events:none}
.mzl-end{position:absolute;left:0;top:0;width:88px;height:116px;margin:-68px 0 0 -44px;padding:0;border:0;background:none;touch-action:none;cursor:inherit;opacity:1;outline:none;-webkit-tap-highlight-color:transparent;visibility:hidden}
.mzl-tied .mzl-end{visibility:visible}
.mzl-end:focus-visible::after{content:"";position:absolute;left:50%;top:68px;width:38px;height:38px;margin:-19px;border-radius:50%;box-shadow:0 0 0 2px ${INK},0 0 0 5px rgba(253,246,233,.85)}
.mzl-hint{position:absolute;left:50%;top:68px;width:84px;height:84px;margin:-42px;border-radius:50%;background:radial-gradient(circle,rgba(255,90,75,0) 15%,rgba(255,90,75,.35) 27%,rgba(255,90,75,0) 70%);opacity:0;pointer-events:none}
.mzl-reading,.mzl-reading .mzl-scroll{touch-action:pan-y}
.mzl-reading .mzl-scroll{overflow-y:auto;-webkit-overflow-scrolling:touch}
.mzl-reading .mzl-text{-webkit-user-select:text;user-select:text;cursor:text}
.mzl-text ::selection{background:rgba(240,65,60,.2)}
`;

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const mix = (from, to, share) => from + (to - from) * share;
  const ramp = (from, to, value) => clamp((value - from) / (to - from), 0, 1);
  const smooth = share => share * share * (3 - 2 * share);
  const glide = share => (share < 0.5 ? 4 * share ** 3 : 1 - (2 - 2 * share) ** 3 / 2);
  const land = share => 1 - (1 - share) ** 3;
  const radians = degrees => (degrees * Math.PI) / 180;
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

  function seeded(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  function deferred() {
    const handle = {};
    handle.promise = new Promise(resolve => {
      handle.resolve = resolve;
    });
    return handle;
  }

  function make(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function makeCanvas(className, width, height, scale) {
    const canvas = make('canvas', className);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / width, canvas.height / height);
    return { canvas, ctx };
  }

  function holdStyle() {
    living += 1;
    if (document.getElementById(STYLE_ID)) return;
    const style = make('style', '');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
  }

  function releaseStyle() {
    living -= 1;
    const style = document.getElementById(STYLE_ID);
    if (living === 0 && style) style.remove();
  }

  let living = 0;

  function blurRows(values, size, radius) {
    const result = new Float32Array(size * size);
    const span = radius * 2 + 1;
    for (let y = 0; y < size; y++) {
      const row = y * size;
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += values[row + ((k + size) % size)];
      for (let x = 0; x < size; x++) {
        result[x * size + y] = sum / span;
        sum += values[row + ((x + radius + 1) % size)] - values[row + ((x - radius + size) % size)];
      }
    }
    return result;
  }

  function blurTile(values, size, radius) {
    return blurRows(blurRows(values, size, radius), size, radius);
  }

  function normalise(values) {
    let sum = 0;
    for (const value of values) sum += value * value;
    const spread = Math.sqrt(sum / values.length) || 1;
    return values.map(value => value / spread);
  }

  function paperTooth(scale, random) {
    const size = 256;
    const noise = Float32Array.from({ length: size * size }, () => random() - 0.5);
    const fine = normalise(blurTile(noise, size, Math.max(1, Math.round(scale * 0.5))));
    const broad = Math.max(2, Math.round(scale * 1.1));
    const wide = normalise(blurTile(blurTile(noise, size, broad), size, broad));
    const reach = Math.max(1, Math.round(scale * 0.6));
    const tile = make('canvas', '');
    tile.width = tile.height = size;
    const ctx = tile.getContext('2d');
    const image = ctx.createImageData(size, size);
    const height = index => fine[index] * 0.55 + wide[index] * 0.62;
    for (let y = 0; y < size; y++) {
      const above = ((y - reach + size) % size) * size;
      const below = ((y + reach) % size) * size;
      for (let x = 0; x < size; x++) {
        const across = height(y * size + ((x + reach) % size)) - height(y * size + ((x - reach + size) % size));
        const slope = (height(above + x) - height(below + x) + across * 0.45) * 0.72 + height(y * size + x) * 0.4;
        const at = (y * size + x) * 4;
        const lit = slope > 0;
        image.data[at] = lit ? 255 : 118;
        image.data[at + 1] = lit ? 254 : 78;
        image.data[at + 2] = lit ? 246 : 66;
        image.data[at + 3] = Math.min(32, Math.abs(slope) * (lit ? 15 : 6.5));
      }
    }
    ctx.putImageData(image, 0, 0);
    return tile;
  }

  function deckleEdge(length, random) {
    const step = 1.6;
    const edge = new Float32Array(Math.ceil(length / step) + 2);
    let drift = 0;
    for (let i = 0; i < edge.length; i++) {
      drift = drift * 0.9 + (random() - 0.5) * 0.62;
      edge[i] = clamp(1.1 + drift + (random() - 0.5) * 0.55, 0.1, 2.6);
    }
    return { step, edge };
  }

  function deckleSheet(width, height, random) {
    return {
      top: deckleEdge(width, random),
      bottom: deckleEdge(width, random),
      left: deckleEdge(height, random),
      right: deckleEdge(height, random),
    };
  }

  function traceSheet(ctx, deckle, width, height) {
    const { top, bottom, left, right } = deckle;
    ctx.beginPath();
    for (let i = 0; i * top.step < width; i++) ctx.lineTo(i * top.step, top.edge[i]);
    for (let i = 0; i * right.step < height; i++) ctx.lineTo(width - right.edge[i], i * right.step);
    for (let i = 0; i * bottom.step < width; i++) ctx.lineTo(width - i * bottom.step, height - bottom.edge[i]);
    for (let i = 0; i * left.step < height; i++) ctx.lineTo(left.edge[i], height - i * left.step);
    ctx.closePath();
  }

  function linear(ctx, x0, y0, x1, y1, stops) {
    const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    return gradient;
  }

  function radial(ctx, x, y, radius, stops) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    return gradient;
  }

  function wash(ctx, paint, x, y, width, height) {
    ctx.fillStyle = paint;
    ctx.fillRect(x, y, width, height);
  }

  function fillClouds(ctx, width, height, random) {
    const count = Math.round((width * height) / 9000) + 8;
    for (let i = 0; i < count; i++) {
      const radius = 34 + random() * 110;
      const x = random() * width;
      const y = random() * height;
      const tone = random() < 0.5 ? '255,255,248' : '196,150,120';
      const strength = tone.startsWith('255') ? 0.15 : 0.026;
      wash(ctx, radial(ctx, x, y, radius, [[0, `rgba(${tone},${strength})`], [1, `rgba(${tone},0)`]]), x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  function fillFibres(ctx, width, height, random) {
    const count = Math.round((width * height) / 1500);
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const pale = random() < 0.55;
      const x = random() * width;
      const y = random() * height;
      const heading = random() * Math.PI * 2;
      const length = 4 + random() * random() * 26;
      const bend = (random() - 0.5) * length * 0.7;
      const dx = Math.cos(heading) * length;
      const dy = Math.sin(heading) * length;
      ctx.lineWidth = 0.3 + random() * 0.45;
      ctx.strokeStyle = pale ? `rgba(255,255,255,${0.25 + random() * 0.45})` : `rgba(150,104,78,${0.06 + random() * 0.17})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx / 2 - (dy / length) * bend, y + dy / 2 + (dx / length) * bend, x + dx, y + dy);
      ctx.stroke();
    }
  }

  function fillTooth(ctx, tile, width, height, scale) {
    ctx.save();
    ctx.scale(1 / scale, 1 / scale);
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 0, width * scale, height * scale);
    ctx.restore();
  }

  function rimSheet(ctx, deckle, width, height) {
    traceSheet(ctx, deckle, width, height);
    ctx.lineJoin = 'round';
    [[14, 0.022], [9, 0.03], [5.4, 0.04], [2.8, 0.06]].forEach(([spread, strength]) => {
      ctx.strokeStyle = `rgba(142,92,82,${strength})`;
      ctx.lineWidth = spread;
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,254,248,.62)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  function creaseLine(ctx, width, y, random) {
    for (let x = 0; x < width; x += 7) {
      const wobble = (random() - 0.5) * 0.35;
      ctx.strokeStyle = `rgba(126,82,80,${0.11 + random() * 0.13})`;
      ctx.lineWidth = 0.7 + random() * 0.3;
      ctx.beginPath();
      ctx.moveTo(x, y + wobble);
      ctx.lineTo(x + 7.4, y + wobble);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,252,${0.3 + random() * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(x, y + 1 + wobble);
      ctx.lineTo(x + 7.4, y + 1 + wobble);
      ctx.stroke();
    }
  }

  function creaseRelief(ctx, width, y, above, below) {
    wash(ctx, linear(ctx, 0, y - above.reach, 0, y, [[0, `rgba(${above.tone},0)`], [0.72, `rgba(${above.tone},${above.strength * 0.45})`], [1, `rgba(${above.tone},${above.strength})`]]), 0, y - above.reach, width, above.reach);
    wash(ctx, linear(ctx, 0, y, 0, y + below.reach, [[0, `rgba(${below.tone},${below.strength})`], [0.28, `rgba(${below.tone},${below.strength * 0.45})`], [1, `rgba(${below.tone},0)`]]), 0, y, width, below.reach);
  }

  function lightPage(ctx, width, height) {
    wash(ctx, linear(ctx, 0, 0, 0, height, [[0, 'rgba(172,184,204,.20)'], [0.36, 'rgba(214,206,206,.05)'], [0.62, 'rgba(255,232,196,.05)'], [1, 'rgba(255,214,152,.30)']]), 0, 0, width, height);
    wash(ctx, radial(ctx, width / 2, height * 1.02, Math.max(width, height * 0.62), [[0, 'rgba(255,250,232,.85)'], [0.5, 'rgba(255,248,228,.30)'], [1, 'rgba(255,248,228,0)']]), 0, 0, width, height);
  }

  function paintInside(ctx, plan) {
    const { width, height, folds, tile, scale, random } = plan;
    ctx.save();
    traceSheet(ctx, plan.deckle, width, height);
    ctx.clip();
    wash(ctx, '#fdf6e9', 0, 0, width, height);
    fillClouds(ctx, width, height, random);
    fillTooth(ctx, tile, width, height, scale);
    fillFibres(ctx, width, height, random);
    lightPage(ctx, width, height);
    const lit = '255,253,242';
    const dim = '136,92,88';
    creaseRelief(ctx, width, folds.first, { tone: lit, strength: 0.72, reach: 58 }, { tone: dim, strength: 0.17, reach: 40 });
    creaseRelief(ctx, width, folds.second, { tone: lit, strength: 0.5, reach: 40 }, { tone: dim, strength: 0.2, reach: 62 });
    creaseLine(ctx, width, folds.first, random);
    creaseLine(ctx, width, folds.second, random);
    rimSheet(ctx, plan.deckle, width, height);
    ctx.restore();
  }

  const SHADOW_PAD = 96;

  function softShadow(width, height, layers) {
    const away = 3000;
    const { canvas, ctx } = makeCanvas('', width + SHADOW_PAD * 2, height + SHADOW_PAD * 2, 0.5);
    const scale = canvas.width / (width + SHADOW_PAD * 2);
    layers.forEach(([blur, drop, color]) => {
      ctx.shadowColor = color;
      ctx.shadowBlur = blur * scale;
      ctx.shadowOffsetX = away;
      ctx.shadowOffsetY = drop * scale;
      ctx.fillRect(SHADOW_PAD - away / scale, SHADOW_PAD, width, height);
    });
    return canvas;
  }

  function flipIntoPanel(ctx, axis) {
    ctx.translate(0, axis);
    ctx.scale(1, -1);
  }

  function paintOutside(ctx, plan, axis, span, light) {
    const { width, height, tile, scale, random, deckle } = plan;
    ctx.save();
    ctx.save();
    flipIntoPanel(ctx, axis);
    traceSheet(ctx, deckle, width, height);
    ctx.restore();
    ctx.clip();
    wash(ctx, '#fbf2e2', 0, 0, width, span);
    fillClouds(ctx, width, span, random);
    fillTooth(ctx, tile, width, span, scale);
    fillFibres(ctx, width, span, random);
    light();
    ctx.save();
    flipIntoPanel(ctx, axis);
    rimSheet(ctx, deckle, width, height);
    ctx.restore();
    ctx.restore();
  }

  function lightFlap(ctx, width, span) {
    wash(ctx, linear(ctx, 0, 0, 0, span, [[0, 'rgba(158,152,184,.20)'], [0.42, 'rgba(200,180,186,.07)'], [0.7, 'rgba(255,230,196,.05)'], [1, 'rgba(255,214,152,.26)']]), 0, 0, width, span);
    wash(ctx, radial(ctx, width / 2, span * 1.12, width * 0.62, [[0, 'rgba(255,251,236,.95)'], [0.45, 'rgba(255,248,228,.42)'], [1, 'rgba(255,248,228,0)']]), 0, 0, width, span);
    wash(ctx, linear(ctx, 0, 0, 0, 13, [[0, 'rgba(116,82,96,.40)'], [0.12, 'rgba(136,100,110,.24)'], [0.45, 'rgba(160,120,116,.08)'], [1, 'rgba(160,120,116,0)']]), 0, 0, width, 13);
    wash(ctx, linear(ctx, 0, span - 16, 0, span, [[0, 'rgba(255,253,244,0)'], [1, 'rgba(255,253,244,.7)']]), 0, span - 16, width, 16);
  }

  function pressMarks(ctx, width, y) {
    [0, width].forEach(x => wash(ctx, radial(ctx, x, y, 13, [[0, 'rgba(122,62,72,.22)'], [0.4, 'rgba(122,62,72,.07)'], [1, 'rgba(122,62,72,0)']]), x - 13, y - 13, 26, 26));
  }

  function lightUnderfold(ctx, width, span) {
    wash(ctx, linear(ctx, 0, 0, 0, span, [[0, 'rgba(150,130,150,.16)'], [0.8, 'rgba(255,226,180,.10)'], [1, 'rgba(255,222,170,.3)']]), 0, 0, width, span);
    wash(ctx, linear(ctx, 0, span - 9, 0, span, [[0, 'rgba(255,252,240,0)'], [0.62, 'rgba(255,253,244,.95)'], [0.86, 'rgba(255,240,214,.6)'], [1, 'rgba(186,132,104,.5)']]), 0, span - 9, width, 9);
  }

  function veilCanvas(plan, trace, span, paint) {
    const { canvas, ctx } = makeCanvas('mzl-veil', plan.width, span, 1);
    ctx.save();
    trace(ctx);
    ctx.clip();
    paint(ctx);
    ctx.restore();
    return canvas;
  }

  function shadeVeil(plan, trace, span, creaseAtTop) {
    const near = creaseAtTop ? 0 : span;
    return veilCanvas(plan, trace, span, ctx => {
      wash(ctx, linear(ctx, 0, near, 0, span - near, [[0, 'rgba(122,62,64,.92)'], [0.35, 'rgba(142,82,72,.62)'], [1, 'rgba(166,108,82,.46)']]), 0, 0, plan.width, span);
    });
  }

  function glowVeil(plan, trace, span, creaseAtTop) {
    const near = creaseAtTop ? 0 : span;
    return veilCanvas(plan, trace, span, ctx => {
      wash(ctx, linear(ctx, 0, near, 0, span - near, [[0, 'rgba(255,238,204,.5)'], [1, 'rgba(255,250,232,1)']]), 0, 0, plan.width, span);
    });
  }

  function sliceOfPage(page, plan, from, span) {
    const { canvas, ctx } = makeCanvas('', plan.width, span, plan.scale);
    ctx.drawImage(page, 0, from * plan.scale, page.width, span * plan.scale, 0, 0, plan.width, span);
    return canvas;
  }

  function paintPage(plan) {
    const page = makeCanvas('', plan.width, plan.height, plan.scale);
    paintInside(page.ctx, plan);
    page.canvas.setAttribute('aria-hidden', 'true');
    return page;
  }

  async function paintPaper(plan) {
    const { width, height, folds, scale } = plan;
    const page = paintPage(plan);
    await nextFrame();
    const lowSpan = height - folds.second;
    const midSpan = folds.second - folds.first;
    const flap = makeCanvas('', width, folds.first, scale);
    paintOutside(flap.ctx, plan, folds.first, folds.first, () => {
      lightFlap(flap.ctx, width, folds.first);
      pressMarks(flap.ctx, width, plan.threadY);
    });
    await nextFrame();
    const under = makeCanvas('', width, lowSpan, scale);
    paintOutside(under.ctx, plan, height, lowSpan, () => lightUnderfold(under.ctx, width, lowSpan));
    await nextFrame();
    const insideTrace = offset => ctx => {
      ctx.translate(0, -offset);
      traceSheet(ctx, plan.deckle, width, height);
      ctx.translate(0, offset);
    };
    const outsideTrace = axis => ctx => {
      ctx.save();
      flipIntoPanel(ctx, axis);
      traceSheet(ctx, plan.deckle, width, height);
      ctx.restore();
    };
    const face = (canvas, trace, span, creaseAtTop) => ({
      canvas,
      shade: shadeVeil(plan, trace, span, creaseAtTop),
      glow: glowVeil(plan, trace, span, creaseAtTop),
    });
    return {
      page: page.canvas,
      topInner: face(sliceOfPage(page.canvas, plan, 0, folds.first + 1), insideTrace(0), folds.first + 1, false),
      middle: face(sliceOfPage(page.canvas, plan, folds.first, midSpan), insideTrace(folds.first), midSpan, false),
      lowInner: face(sliceOfPage(page.canvas, plan, folds.second - 1, lowSpan + 1), insideTrace(folds.second - 1), lowSpan + 1, true),
      topOuter: face(flap.canvas, outsideTrace(folds.first), folds.first, true),
      lowOuter: face(under.canvas, outsideTrace(height), lowSpan, false),
    };
  }

  function traceRun(ctx, run, dx, dy) {
    const { x, y, length } = run;
    if (length < 2) return;
    ctx.moveTo(x[0] + dx, y[0] + dy);
    for (let i = 1; i < length - 1; i++) {
      ctx.quadraticCurveTo(x[i] + dx, y[i] + dy, (x[i] + x[i + 1]) / 2 + dx, (y[i] + y[i + 1]) / 2 + dy);
    }
    ctx.lineTo(x[length - 1] + dx, y[length - 1] + dy);
  }

  function strokeRun(ctx, run, dx, dy, width, color) {
    ctx.beginPath();
    traceRun(ctx, run, dx, dy);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function strokePlies(ctx, run, width) {
    const half = width * 0.46;
    const lean = width * 0.42;
    ctx.beginPath();
    for (let i = 0; i < run.length - 1; i++) {
      const dx = run.x[i + 1] - run.x[i];
      const dy = run.y[i + 1] - run.y[i];
      const size = Math.hypot(dx, dy);
      if (size < width * 0.45) continue;
      const tx = dx / size;
      const ty = dy / size;
      const mx = (run.x[i] + run.x[i + 1]) / 2;
      const my = (run.y[i] + run.y[i + 1]) / 2;
      ctx.moveTo(mx - ty * half - tx * lean, my + tx * half - ty * lean);
      ctx.quadraticCurveTo(mx + tx * lean * 0.35, my + ty * lean * 0.35, mx + ty * half + tx * lean, my - tx * half + ty * lean);
    }
    ctx.lineWidth = width * 0.17;
    ctx.strokeStyle = THREAD.ply;
    ctx.stroke();
  }

  function strokeThread(ctx, run, width) {
    if (run.length < 2) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    strokeRun(ctx, run, 0, 0, width + 1.5, THREAD.halo);
    strokeRun(ctx, run, 0, 0, width, THREAD.dark);
    strokeRun(ctx, run, SUN.x * width * 0.1, SUN.y * width * 0.1, width * 0.74, THREAD.core);
    strokeRun(ctx, run, SUN.x * width * 0.24, SUN.y * width * 0.24, width * 0.3, THREAD.light);
    strokePlies(ctx, run, width);
  }

  const SHADE_STEPS = [[1.1, 0.075], [1.8, 0.05], [2.6, 0.036], [3.5, 0.028], [4.5, 0.021], [5.6, 0.015]];

  function shadeThread(ctx, strands, width, strength) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    SHADE_STEPS.forEach(([spread, share]) => {
      ctx.beginPath();
      strands.forEach(({ run, lift }) => traceRun(ctx, run, -SUN.x * lift, -SUN.y * lift));
      ctx.lineWidth = width * spread;
      ctx.strokeStyle = `rgba(118,40,56,${share * strength})`;
      ctx.stroke();
    });
  }

  function unitLoop() {
    const points = [];
    const handles = [[0, 0], [0.96, -0.86], [1.22, 0.5], [0, 0]];
    let length = 0;
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const s = 1 - t;
      const weights = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
      const x = weights.reduce((sum, w, k) => sum + w * handles[k][0], 0);
      const y = weights.reduce((sum, w, k) => sum + w * handles[k][1], 0);
      if (i) length += Math.hypot(x - points[i - 1].x, y - points[i - 1].y);
      points.push({ x, y, length });
    }
    return points.map(point => ({ x: point.x / length, y: point.y / length, at: point.length / length }));
  }

  const LOOP = unitLoop();

  function loopPoint(share) {
    const target = clamp(share, 0, 1);
    let low = 0;
    let high = LOOP.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (LOOP[middle].at < target) low = middle;
      else high = middle;
    }
    const a = LOOP[low];
    const b = LOOP[high];
    const t = (target - a.at) / (b.at - a.at || 1);
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
  }

  function wrapRail(half, knot) {
    const edge = half.x + 0.7;
    const legs = [
      [knot.x, knot.y, edge, knot.y - 3.4, 0],
      [edge, knot.y - 3.4, -edge, knot.y + 5.2, 1],
      [-edge, knot.y + 5.2, edge, knot.y + 3.1, 0],
      [edge, knot.y + 3.1, -edge, knot.y - 1.6, 1],
      [-edge, knot.y - 1.6, knot.x, knot.y, 0],
    ];
    let length = 0;
    const rail = legs.map(([x0, y0, x1, y1, layer]) => {
      const leg = { x0, y0, x1, y1, layer, from: length, span: Math.hypot(x1 - x0, y1 - y0) };
      length += leg.span;
      return leg;
    });
    return { legs: rail, length };
  }

  function railPoint(rail, distance) {
    const leg = rail.legs.find(candidate => distance <= candidate.from + candidate.span) || rail.legs[rail.legs.length - 1];
    const share = clamp((distance - leg.from) / leg.span, 0, 1);
    return { x: mix(leg.x0, leg.x1, share), y: mix(leg.y0, leg.y1, share), layer: leg.layer, leg: rail.legs.indexOf(leg) };
  }

  function createThread(shape) {
    const { pitch, tail, loop, twin, stub, width } = shape;
    const rail = wrapRail(shape.half, shape.knot);
    const marks = { loop: tail, wrap: tail + loop, twin: tail + loop + rail.length, stub: tail + loop + rail.length + twin };
    const total = marks.stub + stub;
    const count = Math.floor(total / pitch) + 1;
    const x = new Float32Array(count);
    const y = new Float32Array(count);
    const px = new Float32Array(count);
    const py = new Float32Array(count);
    const layer = new Uint8Array(count);
    const hold = new Float32Array(count);
    const railSpots = [];
    const index = distance => clamp(Math.ceil(distance / pitch), 0, count - 1);
    const wrapFrom = index(marks.wrap);
    const wrapTo = index(marks.twin);
    const stubFrom = index(marks.stub);
    let loose = false;
    let looseTime = 0;
    let knot = { x: 0, y: 0 };
    let feed = 0;
    let gust = 0;

    for (let i = wrapFrom; i < wrapTo; i++) {
      const spot = railPoint(rail, i * pitch - marks.wrap);
      railSpots[i] = spot;
      layer[i] = spot.layer;
    }

    function place(i, nx, ny) {
      x[i] = px[i] = nx;
      y[i] = py[i] = ny;
    }

    function chase(i, tx, ty, stiffness, damping) {
      const vx = (x[i] - px[i]) * damping;
      const vy = (y[i] - py[i]) * damping;
      px[i] = x[i];
      py[i] = y[i];
      x[i] += vx + (tx - x[i]) * stiffness;
      y[i] += vy + (ty - y[i]) * stiffness;
    }

    function wind(i, time) {
      return gust * (Math.sin(time * 1.15 + i * 0.022) + 0.4 * Math.sin(time * 4.3 + 1.4 + i * 0.05));
    }

    function loopTarget(share, length, turn, droop, project) {
      const point = loopPoint(share);
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      const flip = Math.cos(turn) < 0 ? -1 : 1;
      const lx = point.x * length;
      const ly = point.y * length * flip;
      const spot = project(shape.knot.x + lx * cos - ly * sin, shape.knot.y + lx * sin + ly * cos);
      spot.y += droop * length * Math.sin(Math.PI * share);
      return spot;
    }

    function stubTarget(distance, project) {
      const share = distance / stub;
      const heading = radians(mix(22, 58, share));
      const reach = distance * 0.95;
      return project(shape.knot.x + 1 + Math.cos(heading) * reach, shape.knot.y + 2 + Math.sin(heading) * reach);
    }

    function followTargets(project, time, relaxed) {
      const exit = tail + feed;
      const remaining = Math.max(1, loop - feed);
      const sway = Math.sin(time * 1.1) * 0.035;
      for (let i = index(exit); i < wrapFrom; i++) {
        const spot = loopTarget((i * pitch - exit) / remaining, remaining, radians(196) + sway, 0.07 + relaxed * 0.1, project);
        chase(i, spot.x + wind(i, time) * 0.004, spot.y, 0.3, 0.66);
      }
      for (let i = wrapFrom; i < wrapTo; i++) {
        const spot = railSpots[i];
        const slack = spot.layer === 0 ? relaxed * 2.6 * Math.sin((spot.x / shape.half.x) * 5 + spot.leg * 2) : 0;
        const at = project(spot.x, spot.y + slack);
        place(i, at.x, at.y);
      }
      for (let i = wrapTo; i < stubFrom; i++) {
        const spot = loopTarget((i * pitch - marks.twin) / twin, twin, radians(-19) - sway + relaxed * 0.42, 0.08 + relaxed * 0.12, project);
        chase(i, spot.x + wind(i, time) * 0.004, spot.y, 0.3, 0.66);
      }
      for (let i = stubFrom; i < count; i++) {
        const spot = stubTarget(i * pitch - marks.stub, project);
        const free = (i - stubFrom) / (count - stubFrom);
        chase(i, spot.x + wind(i, time) * 0.012 * free, spot.y, mix(0.4, 0.09, free), 0.8);
      }
    }

    function integrate(i, step, time, gravity, drag) {
      const vx = (x[i] - px[i]) * drag;
      const vy = (y[i] - py[i]) * drag;
      px[i] = x[i];
      py[i] = y[i];
      x[i] += vx + wind(i, time) * step * step;
      y[i] += vy + gravity * step * step;
    }

    function tether(i, ax, ay, rest) {
      const dx = x[i] - ax;
      const dy = y[i] - ay;
      const size = Math.hypot(dx, dy) || 0.001;
      if (size <= rest) return;
      x[i] = ax + (dx / size) * rest;
      y[i] = ay + (dy / size) * rest;
    }

    function link(i, j, rest, shareI) {
      const dx = x[j] - x[i];
      const dy = y[j] - y[i];
      const size = Math.hypot(dx, dy) || 0.001;
      const pull = (size - rest) / size;
      x[i] += dx * pull * shareI;
      y[i] += dy * pull * shareI;
      x[j] -= dx * pull * (1 - shareI);
      y[j] -= dy * pull * (1 - shareI);
    }

    function straighten(last, grip) {
      const exit = tail + feed;
      const gap = Math.hypot(grip.x - knot.x, grip.y - knot.y);
      const taut = smooth(ramp(exit - 9, exit - 0.5, gap));
      for (let i = 0; i <= last; i++) {
        const share = clamp((exit - i * pitch) / exit, 0, 1);
        const nx = mix(x[i], mix(knot.x, grip.x, share), taut * 0.55);
        const ny = mix(y[i], mix(knot.y, grip.y, share), taut * 0.55);
        px[i] += nx - x[i];
        py[i] += ny - y[i];
        x[i] = nx;
        y[i] = ny;
      }
    }

    function soften(last, share) {
      for (let i = 1; i < last; i++) {
        const nx = (x[i - 1] + x[i + 1]) / 2;
        const ny = (y[i - 1] + y[i + 1]) / 2;
        const dx = (nx - x[i]) * share;
        const dy = (ny - y[i]) * share;
        x[i] += dx;
        y[i] += dy;
        px[i] += dx;
        py[i] += dy;
      }
    }

    function unbend(reach, share) {
      const rest = reach * pitch * 0.88;
      for (let i = 0; i < count - reach; i++) {
        const j = i + reach;
        if (looseTime < hold[i] || looseTime < hold[j]) continue;
        const dx = x[j] - x[i];
        const dy = y[j] - y[i];
        const size = Math.hypot(dx, dy) || 0.001;
        if (size >= rest) continue;
        const push = (((rest - size) / size) * share) / 2;
        x[i] -= dx * push;
        y[i] -= dy * push;
        x[j] += dx * push;
        y[j] += dy * push;
      }
    }

    function hangTail(step, time, grip) {
      const exit = tail + feed;
      const last = Math.min(index(exit) - 1, wrapFrom - 1);
      for (let i = 0; i <= last; i++) integrate(i, step, time, 1500, 0.9915);
      for (let round = 0; round < 14; round++) {
        if (grip) {
          x[0] = grip.x;
          y[0] = grip.y;
        }
        for (let i = 0; i < last; i++) link(i, i + 1, pitch, i === 0 ? (grip ? 0 : 0.16) : 0.5);
        for (let i = last; i >= 0; i -= 6) tether(i, knot.x, knot.y, exit - i * pitch);
      }
      for (let round = 0; round < 3; round++) soften(last, 0.5);
      if (grip) straighten(last, grip);
    }

    function fall(step, time, grip) {
      looseTime += step;
      for (let i = 0; i < count; i++) {
        if (looseTime < hold[i]) {
          px[i] = x[i];
          py[i] = y[i];
          continue;
        }
        const along = i / count;
        integrate(i, step, time, 1900, i < 2 ? 0.997 : mix(0.991, 0.972, along));
        const flurry = 760 * Math.exp(-looseTime * 1.2) * step * step;
        x[i] += Math.sin(i * 0.062 + looseTime * 6) * flurry;
        y[i] += Math.cos(i * 0.041 - looseTime * 5) * flurry * 0.55;
      }
      for (let round = 0; round < 9; round++) {
        if (grip) {
          x[0] = grip.x;
          y[0] = grip.y;
        }
        for (let i = 0; i < count - 1; i++) {
          const heldI = looseTime < hold[i];
          const heldJ = looseTime < hold[i + 1];
          if (heldI && heldJ) continue;
          link(i, i + 1, pitch, heldI ? 0 : heldJ ? 1 : i === 0 ? (grip ? 0 : 0.1) : 0.5);
        }
      }
      unbend(6, 0.12);
      unbend(11, 0.05);
      soften(count - 1, 0.5);
      soften(count - 1, 0.5);
    }

    function gather(from, to, head, foot) {
      const xs = [];
      const ys = [];
      if (head) xs.push(head.x) && ys.push(head.y);
      for (let i = from; i <= to; i++) xs.push(x[i]) && ys.push(y[i]);
      if (foot) xs.push(foot.x) && ys.push(foot.y);
      return { x: xs, y: ys, length: xs.length };
    }

    function strand(from, to, head, foot, lift) {
      return { run: gather(from, to, head, foot), lift };
    }

    function tiedRuns(project) {
      const exit = index(tail + feed);
      const strands = [];
      const legs = [[], [], [], [], []];
      for (let i = wrapFrom; i < wrapTo; i++) legs[railSpots[i].leg].push(i);
      const end = (leg, side) => {
        const { x0, y0, x1, y1 } = rail.legs[leg];
        return side === 'from' ? project(x0, y0) : project(x1, y1);
      };
      [2, 4, 0].forEach(leg => {
        const list = legs[leg];
        const piece = strand(list[0], list[list.length - 1], end(leg, 'from'), end(leg, 'to'), 1.3);
        piece.wraps = [leg !== 0, leg !== 4];
        strands.push(piece);
      });
      strands.push(strand(wrapTo, stubFrom - 1, knot, knot, 4.4));
      if (loop - feed > 9 && wrapFrom - exit > 2) strands.push(strand(exit, wrapFrom - 1, knot, knot, 4.4));
      strands.push(strand(stubFrom, count - 1, knot, null, 3.2));
      strands.push(strand(0, Math.max(1, exit - 1), null, knot, 3.6));
      return strands;
    }

    return {
      width,
      loop,
      get loose() {
        return loose;
      },
      get feed() {
        return feed;
      },
      get knot() {
        return knot;
      },
      bead: () => ({ x: x[0], y: y[0], fromX: x[4], fromY: y[4] }),
      reset(project, time) {
        knot = project(shape.knot.x, shape.knot.y);
        for (let i = 0; i < wrapFrom; i++) place(i, knot.x, knot.y + tail - i * pitch);
        for (let i = 0; i < 90; i++) followTargets(project, time, 0);
        for (let i = 0; i < count; i++) place(i, x[i], y[i]);
      },
      breeze(strength) {
        gust = strength;
      },
      swing(vx, vy) {
        const last = Math.min(index(tail + feed) - 1, wrapFrom - 1);
        for (let i = 0; i <= last; i++) {
          const share = 1 - i / last;
          px[i] -= vx * share;
          py[i] -= vy * share;
        }
      },
      update(step, time, project, nextFeed, grip, relaxed) {
        knot = project(shape.knot.x, shape.knot.y);
        feed = nextFeed;
        if (loose) {
          fall(step, time, grip);
          return;
        }
        followTargets(project, time, relaxed);
        hangTail(step, time, grip);
      },
      letGo(push) {
        loose = true;
        for (let i = 0; i < 24; i++) py[i] -= push * (1 - i / 24);
        const reach = shape.half.x;
        for (let i = 0; i < count; i++) {
          const wrapped = i >= wrapFrom && i < wrapTo;
          const outward = wrapped ? Math.abs(railSpots[i].x) / reach : 0;
          hold[i] = wrapped ? (layer[i] ? 0.03 + 0.17 * (railSpots[i].x / reach + 1) / 2 : outward ** 4 * 0.09) : 0;
          if (!wrapped && i >= wrapTo) {
            px[i] -= (x[i] - knot.x) * 0.022;
            py[i] += 0.5;
          }
        }
      },
      lowestGone(limit) {
        for (let i = 0; i < count; i++) if (y[i] < limit) return false;
        return true;
      },
      tiedRuns,
      looseRuns(which) {
        const strands = [];
        let start = -1;
        for (let i = count - 1; i >= -1; i--) {
          const here = i >= 0 && layer[i] === which;
          if (here && start < 0) start = i;
          if (!here && start >= 0) {
            strands.push(strand(i + 1, start, i >= 0 ? { x: x[i], y: y[i] } : null, start + 1 < count ? { x: x[start + 1], y: y[start + 1] } : null, 5));
            start = -1;
          }
        }
        return strands;
      },
      stubTip: () => ({ x: x[count - 1], y: y[count - 1], fromX: x[count - 4], fromY: y[count - 4] }),
    };
  }

  function shadeWrapEnds(ctx, strand, width) {
    const { x, y, length } = strand.run;
    [[0, 1], [length - 1, length - 2]].forEach(([tip, inner], side) => {
      if (!strand.wraps[side]) return;
      const dx = x[inner] - x[tip];
      const dy = y[inner] - y[tip];
      const size = Math.hypot(dx, dy) || 1;
      const ux = dx / size;
      const uy = dy / size;
      const reach = width * 2.6;
      ctx.beginPath();
      ctx.moveTo(x[tip] - ux * width, y[tip] - uy * width);
      ctx.lineTo(x[tip] + ux * reach, y[tip] + uy * reach);
      ctx.lineCap = 'butt';
      ctx.lineWidth = width + 0.8;
      ctx.strokeStyle = linear(ctx, x[tip], y[tip], x[tip] + ux * reach, y[tip] + uy * reach, [[0, 'rgba(92,8,24,.62)'], [0.3, 'rgba(104,10,26,.3)'], [1, 'rgba(110,10,26,0)']]);
      ctx.stroke();
    });
  }

  function drawKnot(ctx, knot, width, turn, looseness) {
    const size = width * (1 + looseness * 0.55);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const at = (lx, ly) => ({ x: knot.x + (lx * cos - ly * sin) * size, y: knot.y + (lx * sin + ly * cos) * size });
    const arc = (points, thickness) => {
      const spots = points.map(([lx, ly]) => at(lx, ly));
      const run = { x: spots.map(spot => spot.x), y: spots.map(spot => spot.y), length: spots.length };
      strokeThread(ctx, run, thickness);
    };
    arc([[-1.55, -0.95], [-0.5, -1.25], [0.75, -0.75], [1.5, 0.35]], width * 1.02);
    arc([[-1.45, 0.75], [-0.45, 1.3], [0.7, 1.15], [1.45, 0.25]], width * 1.02);
    arc([[-0.75, -1.5], [-0.05, -0.75], [0.15, 0.35], [-0.35, 1.55]], width * 1.16);
  }

  const FRAY = [[-0.42, -0.95, 1.5], [-0.12, -0.22, 2.05], [0.12, 0.3, 1.75], [0.42, 0.95, 1.35]];

  function strokeFray(ctx, width, length) {
    ctx.lineCap = 'round';
    FRAY.forEach(([from, to, reach]) => {
      ctx.beginPath();
      ctx.moveTo(from * width, 0);
      ctx.quadraticCurveTo(from * width * 1.1, reach * length * 0.5, to * width, reach * length);
      ctx.lineWidth = width * 0.36;
      ctx.strokeStyle = THREAD.dark;
      ctx.stroke();
      ctx.lineWidth = width * 0.22;
      ctx.strokeStyle = THREAD.core;
      ctx.stroke();
    });
  }

  function headingOf(tip) {
    return Math.atan2(tip.y - tip.fromY, tip.x - tip.fromX) - Math.PI / 2;
  }

  function drawFray(ctx, tip, width) {
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(headingOf(tip));
    strokeFray(ctx, width, width);
    ctx.restore();
  }

  function drawBead(ctx, bead, radius, width) {
    const heading = headingOf(bead);
    ctx.save();
    ctx.translate(bead.x, bead.y);
    ctx.rotate(heading);
    ctx.translate(0, radius + width * 0.9);
    strokeFray(ctx, width, width * 1.5);
    ctx.translate(0, -radius - width * 0.9);
    const tie = { x: [-width * 0.5, 0, width * 0.55], y: [radius + width * 0.55, radius + width * 0.75, radius + width * 0.5], length: 3 };
    strokeThread(ctx, tie, width * 1.05);
    ctx.rotate(-heading);
    ctx.beginPath();
    ctx.arc(0, 0, radius + 0.7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(92,48,62,.55)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, SUN.x * radius * 0.5, SUN.y * radius * 0.5, radius * 1.7, [[0, '#fffdf4'], [0.3, '#fff2d8'], [0.6, '#e6c0ac'], [1, '#8f6675']]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-radius * 0.3, -radius * 0.42, radius * 0.24, radius * 0.15, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fill();
    ctx.rotate(heading);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.94, width * 0.5, width * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(96,16,28,.8)';
    ctx.fill();
    ctx.restore();
  }

  function heartPath() {
    const curves = [
      [[1.5, 0.5], [1.12, 0.98], [0.5, 1.12], [0.02, 0.9]],
      [[0.02, 0.9], [-0.46, 0.62], [-1.02, 0.2], [-0.98, -0.32]],
      [[-0.98, -0.32], [-0.94, -0.86], [-0.24, -0.98], [-0.02, -0.34]],
      [[-0.02, -0.34], [0.2, -1.04], [1.0, -0.92], [0.94, -0.3]],
      [[0.94, -0.3], [0.88, 0.22], [0.36, 0.62], [-0.02, 0.96]],
      [[-0.02, 0.96], [-0.2, 1.14], [-0.42, 1.24], [-0.7, 1.2]],
    ];
    const points = [];
    curves.forEach((curve, c) => {
      for (let i = c ? 1 : 0; i <= 16; i++) {
        const t = i / 16;
        const s = 1 - t;
        const weights = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
        points.push({
          x: weights.reduce((sum, w, k) => sum + w * curve[k][0], 0),
          y: weights.reduce((sum, w, k) => sum + w * curve[k][1], 0),
        });
      }
    });
    return points;
  }

  function evenRun(points, size, pitch, origin) {
    const xs = [];
    const ys = [];
    let carried = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const ax = origin.x + points[i].x * size;
      const ay = origin.y + points[i].y * size;
      const bx = origin.x + points[i + 1].x * size;
      const by = origin.y + points[i + 1].y * size;
      const span = Math.hypot(bx - ax, by - ay);
      let at = carried;
      while (at < span) {
        xs.push(mix(ax, bx, at / span));
        ys.push(mix(ay, by, at / span));
        at += pitch;
      }
      carried = at - span;
    }
    return { x: xs, y: ys, length: xs.length };
  }

  function createHeart(em, scale) {
    const size = em * 0.64;
    const width = size * 3.3;
    const height = size * 3;
    const { canvas, ctx } = makeCanvas('mzl-heart', width, height, scale);
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const thickness = em * 0.105;
    const full = evenRun(heartPath(), size, thickness * 1.12, { x: size * 1.45, y: size * 1.5 });
    return {
      canvas,
      draw(share) {
        ctx.clearRect(0, 0, width, height);
        const run = { x: full.x, y: full.y, length: Math.round(full.length * share) };
        if (run.length < 2) return;
        shadeThread(ctx, [{ run, lift: 1.6 }], thickness, 0.9);
        strokeThread(ctx, run, thickness);
      },
    };
  }

  function blocksOf(content) {
    const blocks = [{ kind: 'greeting', text: content.greeting }];
    content.paragraphs.forEach(text => blocks.push({ kind: 'body', text }));
    content.closing.forEach((text, i) => blocks.push({ kind: i ? 'closing' : 'closing mzl-first-closing', text }));
    if (content.signature) blocks.push({ kind: 'signature', text: content.signature });
    return blocks.filter(block => block.text);
  }

  function drawnDash(mark) {
    const dash = make('span', 'mzl-dash');
    const real = make('span', '');
    real.textContent = mark;
    dash.append(real);
    dash.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 74 36" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M65.6 12.6C49 10.4 29 12 9.4 16.6C5 17.8 5.4 24.4 10 23.8C28 20 47 18.8 64.8 21.4C70.6 22 71.4 13.4 65.6 12.6Z" fill="currentColor"/></svg>');
    return dash;
  }

  function afterTav(mark) {
    const node = make('span', 'mzl-after-tav');
    node.textContent = mark;
    return node;
  }

  function wordNode(word, next) {
    const node = make('span', 'mzl-word');
    const [lead, tied] = word.split('\u00a0');
    if (tied) node.append(lead, '\u00a0', drawnDash(tied));
    else if (/^[—–-]$/.test(word)) node.append(drawnDash(word));
    else if (/ת[,.]$/.test(word)) node.append(word.slice(0, -1), afterTav(word.slice(-1)));
    else node.textContent = word;
    if (/ת$/.test(word) && next && next.startsWith('ל')) node.classList.add('mzl-reach');
    return node;
  }

  function fillWords(paragraph, text) {
    const words = text.split(/[ \n]+/).filter(Boolean);
    paragraph.textContent = '';
    paragraph.classList.remove('mzl-split');
    words.forEach((word, i) => {
      if (i) paragraph.append(' ');
      paragraph.append(wordNode(word, words[i + 1]));
    });
  }

  function linesOf(paragraph) {
    const lines = [];
    let top = null;
    paragraph.querySelectorAll('.mzl-word').forEach(word => {
      if (top === null || Math.abs(word.offsetTop - top) > 6) {
        lines.push([]);
        top = word.offsetTop;
      }
      lines[lines.length - 1].push(word);
    });
    return lines;
  }

  function splitLines(paragraph, random) {
    const lines = linesOf(paragraph);
    paragraph.textContent = '';
    paragraph.classList.add('mzl-split');
    return lines.map(words => {
      const line = make('span', 'mzl-line');
      words.forEach((word, i) => {
        if (i) line.append(' ');
        line.append(word);
      });
      line.append(' ');
      line.style.transform = `translate(${(-random() * 2.4).toFixed(2)}px,${((random() - 0.5) * 1.1).toFixed(2)}px) rotate(${(0.24 + (random() - 0.5) * 0.44).toFixed(3)}deg)`;
      paragraph.append(line);
      return line;
    });
  }

  function measureLine(line) {
    const width = line.offsetWidth;
    return [...line.querySelectorAll('.mzl-word')].map(word => ({
      from: width - word.offsetLeft - word.offsetWidth,
      to: width - word.offsetLeft,
      text: word.textContent,
    }));
  }

  function pauseAfter(text) {
    if (/\.$/.test(text)) return 150;
    if (/,$/.test(text)) return 70;
    return 22;
  }

  function planWriting(lines, em) {
    const strokes = [];
    let clock = 0;
    lines.forEach((line, l) => {
      const words = measureLine(line.node);
      words.forEach((word, w) => {
        const span = ((word.to - word.from) / em) * line.tempo;
        strokes.push({ line: l, from: word.from, to: word.to + (w === words.length - 1 ? em * 1.1 : em * 0.24), begin: clock, end: clock + span });
        clock += span + pauseAfter(word.text) * line.tempo * 0.02;
      });
      clock += line.last ? 7 : 1.6;
    });
    const share = Math.min(PEN_PACE, WRITING_SECONDS / clock);
    strokes.forEach(stroke => {
      stroke.begin *= share;
      stroke.end *= share;
    });
    return strokes;
  }

  const TEMPO = { greeting: 1.75, body: 1, closing: 2.1, signature: 2.1 };

  function createScript(content, random) {
    const node = make('div', 'mzl-text');
    const paragraphs = blocksOf(content).map(block => {
      const paragraph = make('p', `mzl-p mzl-${block.kind}`);
      node.append(paragraph);
      return { paragraph, text: block.text, kind: block.kind.split(' ')[0] };
    });
    const script = { node, lines: [], strokes: [] };
    const refill = () => paragraphs.forEach(({ paragraph, text }) => fillWords(paragraph, text));
    refill();
    script.refill = refill;
    script.split = em => {
      script.lines = paragraphs.flatMap(({ paragraph, kind }) => {
        const lines = splitLines(paragraph, random);
        return lines.map((line, i) => ({ node: line, kind, tempo: TEMPO[kind], last: i === lines.length - 1 }));
      });
      script.strokes = planWriting(script.lines, em);
    };
    script.lastClosing = () => {
      const closing = script.lines.filter(line => line.kind === 'closing');
      return closing.length ? closing[closing.length - 1].node : script.lines[script.lines.length - 1].node;
    };
    return script;
  }

  function maskLine(line, front, em) {
    const soft = em * 0.62;
    const mask = `linear-gradient(256deg,#000 ${(front - soft).toFixed(1)}px,rgba(0,0,0,.55) ${(front - soft * 0.42).toFixed(1)}px,transparent ${front.toFixed(1)}px)`;
    line.style.webkitMaskImage = mask;
    line.style.maskImage = mask;
  }

  function unmaskLine(line) {
    line.style.webkitMaskImage = '';
    line.style.maskImage = '';
  }

  function buildDom(content, script) {
    const el = make('div', 'mzl');
    el.lang = 'he';
    const back = make('canvas', 'mzl-thread');
    const scroll = make('div', 'mzl-scroll');
    const field = make('div', 'mzl-field');
    const drift = make('div', 'mzl-drift');
    const shadow = make('div', 'mzl-shadow mzl-shadow-closed');
    const cast = make('div', 'mzl-shadow mzl-shadow-open');
    const rig = make('div', 'mzl-rig');
    const page = make('article', 'mzl-page');
    const front = make('canvas', 'mzl-thread');
    const end = make('button', 'mzl-end');
    const hint = make('span', 'mzl-hint');
    end.append(hint);
    [back, front, rig, shadow, cast, hint].forEach(node => node.setAttribute('aria-hidden', 'true'));
    page.tabIndex = -1;
    page.dir = 'rtl';
    end.type = 'button';
    end.setAttribute('aria-label', content.pullLabel);
    page.append(script.node);
    drift.append(shadow, cast, rig, page);
    field.append(drift);
    scroll.append(field);
    el.append(back, scroll, front, end);
    return { el, back, scroll, field, drift, shadow, cast, rig, page, front, end, hint };
  }

  function faceNode(face, className) {
    const node = make('div', `mzl-face ${className}`);
    node.append(face.canvas, face.shade, face.glow);
    return { node, shade: face.shade, glow: face.glow };
  }

  function panelNode(top, width, span, origin) {
    const node = make('div', 'mzl-panel');
    Object.assign(node.style, { top: `${top}px`, width: `${width}px`, height: `${span}px`, transformOrigin: `50% ${origin}` });
    return node;
  }

  const FLAT_LIGHT = 0.78;
  const FOLDED = { top: -180, low: 180 };
  const OPEN = { top: 0, low: 0 };

  function lightOn(face, amount) {
    face.shade.style.opacity = (clamp((FLAT_LIGHT - amount) / FLAT_LIGHT, 0, 1) * 0.46).toFixed(3);
    face.glow.style.opacity = (clamp((amount - FLAT_LIGHT) / (1 - FLAT_LIGHT), 0, 1) * 0.72).toFixed(3);
  }

  function createRig(node, faces, plan) {
    const { width, height, folds } = plan;
    const top = panelNode(0, width, folds.first, '100%');
    const middle = panelNode(folds.first, width, folds.second - folds.first, '50%');
    const low = panelNode(folds.second, width, height - folds.second, '0%');
    const lit = {
      topInner: faceNode(faces.topInner, 'mzl-past-below'),
      topOuter: faceNode(faces.topOuter, 'mzl-outer'),
      middle: faceNode(faces.middle, ''),
      lowInner: faceNode(faces.lowInner, 'mzl-past-above'),
      lowOuter: faceNode(faces.lowOuter, 'mzl-outer'),
    };
    top.append(lit.topInner.node, lit.topOuter.node);
    middle.append(lit.middle.node);
    low.append(lit.lowInner.node, lit.lowOuter.node);
    node.replaceChildren(middle, low, top);
    node.style.width = `${width}px`;
    node.style.height = `${height}px`;
    node.style.transformOrigin = `50% ${(folds.first + folds.second) / 2}px`;
    const facing = angle => ({ inner: -Math.sin(radians(angle)) * 0.62 + Math.cos(radians(angle)) * FLAT_LIGHT });
    return {
      fold(topAngle, lowAngle, skew) {
        const closedTop = ramp(-70, -180, topAngle);
        const closedLow = ramp(70, 180, lowAngle);
        top.style.transform = `translateZ(${(closedTop * 1.5).toFixed(2)}px) rotateX(${topAngle.toFixed(2)}deg) rotateZ(${(skew * 0.42 * closedTop).toFixed(3)}deg)`;
        low.style.transform = `translateZ(${(closedLow * 0.75).toFixed(2)}px) rotateX(${lowAngle.toFixed(2)}deg) rotateZ(${(-skew * 0.3 * closedLow).toFixed(3)}deg)`;
        const topLight = facing(topAngle).inner;
        const lowLight = facing(lowAngle).inner;
        lightOn(lit.topInner, topLight);
        lightOn(lit.topOuter, -topLight);
        lightOn(lit.lowInner, lowLight);
        lightOn(lit.lowOuter, -lowLight - ramp(-178, -120, topAngle) * ramp(-20, -120, topAngle) * 0.1);
        const underTop = ramp(-165, -95, topAngle) * ramp(0, -80, topAngle) * 0.2;
        const underLow = Math.sin(radians(clamp(lowAngle, 0, 180))) * 0.42;
        lightOn(lit.middle, FLAT_LIGHT - underTop - underLow);
      },
    };
  }

  function projector(pose) {
    const cz = Math.cos(radians(pose.rz));
    const sz = Math.sin(radians(pose.rz));
    const cy = Math.cos(radians(pose.ry));
    const sy = Math.sin(radians(pose.ry));
    const cx = Math.cos(radians(pose.rx));
    const sx = Math.sin(radians(pose.rx));
    return (lx, ly) => {
      const x0 = lx * pose.scale;
      const y0 = ly * pose.scale;
      const x1 = x0 * cz - y0 * sz;
      const y1 = x0 * sz + y0 * cz;
      const x2 = x1 * cy;
      const z2 = -x1 * sy;
      const y3 = y1 * cx - z2 * sx;
      const z3 = y1 * sx + z2 * cx;
      const depth = PERSPECTIVE / (PERSPECTIVE - z3);
      return { x: pose.x + x2 * depth, y: pose.y + y3 * depth };
    };
  }

  function create(host, content) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const random = seeded(1313);
    const script = createScript(content, random);
    const dom = buildDom(content, script);
    const opened = deferred();
    const written = deferred();
    const finished = deferred();
    const pull = { pointer: null, startX: 0, startY: 0, beadX: 0, beadY: 0, x: 0, y: 0, grip: null, feed: 0, speed: 0, moved: 0, since: 0, settled: -1000, onThread: false, auto: null, paperTaps: 0, tapped: -1000 };
    const lean = { x: 0, y: 0, rz: 0, rx: 0, vx: 0, vy: 0, vrz: 0, vrx: 0 };
    let stage = 'waiting';
    let view = { width: 0, height: 0 };
    let sheet = null;
    let rig = null;
    let thread = null;
    let heart = null;
    let front = null;
    let back = null;
    let clock = 0;
    let lastFrame = 0;
    let ticking = 0;
    let arrival = 0;
    let arrived = null;
    let sinceRelease = 0;
    let writingClock = 0;
    let heartClock = -1;
    let strayed = -10000;
    let reported = 0;
    let gone = false;
    let pressedDuring = '';
    let stale = false;
    let painted = 0;
    let settling = 0;
    let fading = 0;

    holdStyle();
    dom.el.style.visibility = 'hidden';
    host.append(dom.el);

    function measureView() {
      const box = dom.el.getBoundingClientRect();
      view = { width: box.width || window.innerWidth, height: box.height || window.innerHeight };
    }

    function sheetWidth() {
      const wanted = Math.min(620, view.width - Math.max(12, view.width * 0.037));
      return Math.floor(view.width) - 2 * Math.round((view.width - wanted) / 2);
    }

    function setTypeSize(em) {
      const wide = sheet.width > 480;
      const side = wide ? sheet.width * 0.105 : sheet.width * 0.054;
      dom.page.style.width = `${sheet.width}px`;
      script.node.style.fontSize = `${em}px`;
      script.node.style.padding = `${wide ? em * 1.75 : em * 1.3}px ${side}px ${wide ? em * 1.75 : em * 1.5}px`;
      return script.node.offsetHeight;
    }

    function fitTypeSize() {
      const wide = sheet.width > 480;
      const room = view.height - sheet.foot - (wide ? 56 : 32);
      let low = wide ? 25 : clamp(sheet.width * 0.065, 21.5, 24);
      let high = wide ? 33 : Math.min(28, sheet.width * 0.076);
      if (setTypeSize(low) > room) return low;
      for (let i = 0; i < 6; i++) {
        const middle = (low + high) / 2;
        if (setTypeSize(middle) <= room) low = middle;
        else high = middle;
      }
      return low;
    }

    function footSpace() {
      return parseFloat(getComputedStyle(dom.el).getPropertyValue('--letter-foot')) || 0;
    }

    function setInPlace() {
      sheet.top = Math.floor(Math.max(16, (view.height - sheet.foot - sheet.height) / 2));
      sheet.left = Math.round((view.width - sheet.width) / 2);
      dom.field.style.height = `${Math.ceil(sheet.height + sheet.top * 2 + sheet.foot)}px`;
      dom.page.style.transform = `translate(${sheet.left}px,${sheet.top}px)`;
      dom.rig.style.left = `${sheet.left}px`;
      dom.rig.style.top = `${sheet.top}px`;
    }

    function layOut() {
      measureView();
      sheet = { width: sheetWidth(), height: 0, foot: footSpace() };
      script.refill();
      sheet.em = fitTypeSize();
      sheet.height = Math.ceil(setTypeSize(sheet.em));
      script.split(sheet.em);
      const third = sheet.height / 3;
      sheet.folds = { first: Math.round(third - 5), second: Math.round(third * 2 - 1) };
      sheet.bead = sheet.width > 480 ? 6.4 : 5.8;
      dom.page.style.height = `${sheet.height}px`;
      setInPlace();
    }

    function closedShape() {
      const wide = sheet.width > 480;
      const scale = wide ? 0.84 : 0.85;
      const middle = (sheet.folds.first + sheet.folds.second) / 2;
      const half = { x: sheet.width / 2, y: (sheet.folds.second - sheet.folds.first) / 2 };
      const dangle = wide ? 84 : clamp(view.height * 0.1, 56, 78);
      const reach = half.y * scale * 2 + dangle;
      const centre = clamp(view.height * 0.5 - reach / 2 + half.y * scale, half.y * scale + 24, view.height * 0.5);
      return { scale, half, dangle, centreX: view.width / 2, centreY: centre, homeX: sheet.left + sheet.width / 2, homeY: sheet.top + middle };
    }

    function threadShape() {
      const wide = sheet.width > 480;
      const { scale, half, dangle, centreY } = sheet.closed;
      const knot = { x: 3, y: -5 };
      const room = view.height - centreY - half.y * scale - dangle - 52;
      return {
        pitch: 3.5,
        width: wide ? 3.3 : 3,
        half,
        knot,
        tail: (half.y - knot.y) * scale + dangle,
        loop: clamp(room, 78, wide ? 128 : 114),
        twin: wide ? 120 : 106,
        stub: wide ? 48 : 42,
      };
    }

    function planPaper() {
      const density = window.devicePixelRatio || 1;
      const scale = density < 1.5 ? 2 : Math.min(density, 2.5);
      return { width: sheet.width, height: sheet.height, folds: sheet.folds, scale, random, threadY: sheet.closed.half.y + threadShape().knot.y + 1, tile: paperTooth(scale, random), deckle: deckleSheet(sheet.width, sheet.height, random) };
    }

    function layPaper(canvas) {
      dom.page.querySelectorAll(':scope > canvas').forEach(old => old.remove());
      dom.page.prepend(canvas);
    }

    async function paint() {
      const plan = planPaper();
      await nextFrame();
      const faces = await paintPaper(plan);
      if (gone) return;
      if (stage === 'opening') {
        stale = true;
        return;
      }
      painted = plan.width;
      layPaper(faces.page);
      rig = createRig(dom.rig, faces, plan);
      rig.fold(FOLDED.top, FOLDED.low, 1);
    }

    function openThreadCanvas(canvas) {
      const scale = clamp(window.devicePixelRatio || 1, 1, 2.5);
      canvas.width = Math.round(view.width * scale);
      canvas.height = Math.round(view.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      return ctx;
    }

    function placeHeart() {
      if (heart) heart.canvas.remove();
      const line = script.lastClosing();
      const words = [...line.querySelectorAll('.mzl-word')];
      const lastWord = words[words.length - 1];
      heart = createHeart(sheet.em, clamp(window.devicePixelRatio || 1, 1, 3));
      const clear = sheet.em * (/ת$/.test(lastWord.textContent) ? 0.26 : 0.04);
      heart.canvas.style.left = `${lastWord.offsetLeft - parseFloat(heart.canvas.style.width) - clear}px`;
      heart.canvas.style.top = `${sheet.em * -0.02}px`;
      line.append(heart.canvas);
      line.style.overflow = 'visible';
    }

    function loadHand() {
      const sample = [content.greeting, ...content.paragraphs, ...content.closing, content.signature].join(' ');
      return document.fonts ? document.fonts.load('24px "Gveret Levin"', sample).catch(() => null) : Promise.resolve();
    }

    function layAgain() {
      painted = 0;
      stale = true;
      refit();
    }

    async function prepare() {
      const hand = loadHand();
      const patience = new Promise(resolve => setTimeout(resolve, 3500));
      const inTime = await Promise.race([hand.then(() => true), patience.then(() => false)]);
      if (gone) return;
      await build();
      if (!inTime) hand.then(layAgain);
    }

    async function build() {
      layOut();
      sheet.closed = closedShape();
      sheet.tail = threadShape().tail;
      sizeShadows();
      await paint();
      if (gone || stage === 'opening') return;
      placeHeart();
      thread = createThread(threadShape());
      front = openThreadCanvas(dom.front);
    }

    const ready = prepare();

    function restingPose() {
      const { centreX, centreY, scale } = sheet.closed;
      const calmFloat = calm ? 0 : 1;
      return {
        x: centreX + Math.sin(clock * 0.62) * 3.5 * calmFloat,
        y: centreY + Math.sin(clock * 0.94) * 6 * calmFloat,
        rz: -1.4 + Math.sin(clock * 0.55 + 0.6) * 0.9 * calmFloat,
        rx: 5 + Math.sin(clock * 0.71 + 1.1) * 2.6 * calmFloat,
        ry: -5 + Math.sin(clock * 0.48) * 3.4 * calmFloat,
        scale,
      };
    }

    function arrivalPose(pose) {
      const share = land(clamp(arrival, 0, 1));
      const rest = 1 - share;
      const flutter = Math.sin(arrival * 7.4) * rest;
      return {
        x: pose.x + flutter * 26,
        y: pose.y + rest * view.height * 0.3,
        rz: pose.rz - flutter * 9 - rest * 6,
        rx: pose.rx + rest * 34,
        ry: pose.ry + flutter * 16,
        scale: pose.scale * mix(0.52, 1, share),
      };
    }

    function leanPose(pose) {
      return { x: pose.x + lean.x, y: pose.y + lean.y, rz: pose.rz + lean.rz, rx: pose.rx + lean.rx, ry: pose.ry, scale: pose.scale };
    }

    function openingPose(pose) {
      const share = glide(ramp(0.3, 2.1, sinceRelease));
      const { homeX, homeY } = sheet.closed;
      const hover = 1 - share;
      return {
        x: mix(pose.x, homeX, share),
        y: mix(pose.y, homeY, share),
        rz: pose.rz * hover,
        rx: pose.rx * hover,
        ry: pose.ry * hover,
        scale: mix(pose.scale, 1, share),
      };
    }

    function currentPose() {
      let pose = restingPose();
      if (arrival < 1 && !calm) pose = arrivalPose(pose);
      pose = leanPose(pose);
      return stage === 'opening' ? openingPose(pose) : pose;
    }

    function showPose(pose) {
      const { homeX, homeY } = sheet.closed;
      dom.rig.style.transform = `translate3d(${(pose.x - homeX).toFixed(2)}px,${(pose.y - homeY).toFixed(2)}px,0) perspective(${PERSPECTIVE}px) rotateX(${pose.rx.toFixed(3)}deg) rotateY(${pose.ry.toFixed(3)}deg) rotateZ(${pose.rz.toFixed(3)}deg) scale(${pose.scale.toFixed(4)})`;
    }

    function sizeShadows() {
      const { half } = sheet.closed;
      const tint = strength => `rgba(104,56,76,${strength})`;
      const place = (node, height, layers) => {
        const canvas = softShadow(half.x * 2 - 4, height - 4, layers);
        const wide = half.x * 2 - 4 + SHADOW_PAD * 2;
        const tall = height - 4 + SHADOW_PAD * 2;
        Object.assign(node.style, { width: `${wide}px`, height: `${tall}px`, left: `${-wide / 2}px`, top: `${-tall / 2}px` });
        node.replaceChildren(canvas);
      };
      place(dom.shadow, half.y * 2, [[8, 2, tint(0.3)], [36, 10, tint(0.34)], [84, 24, tint(0.26)]]);
      place(dom.cast, sheet.height, [[10, 2, tint(0.24)], [52, 10, tint(0.4)]]);
    }

    function shadowAt(pose, shift, stretch) {
      const wide = pose.scale * Math.cos(radians(pose.ry));
      const tall = pose.scale * Math.cos(radians(pose.rx)) * stretch;
      return `translate(${pose.x.toFixed(1)}px,${(pose.y + shift).toFixed(1)}px) rotate(${pose.rz.toFixed(2)}deg) scale(${wide.toFixed(4)},${tall.toFixed(4)})`;
    }

    function shapeShadow(pose, angles) {
      const { first, second } = sheet.folds;
      const above = Math.max(0, Math.cos(radians(angles.top))) * first;
      const below = Math.max(0, Math.cos(radians(angles.low))) * (sheet.height - second);
      const span = above + second - first + below;
      const opened = smooth(ramp(0, 0.7, (above + below) / (first + sheet.height - second)));
      dom.shadow.style.transform = shadowAt(pose, 0, 1);
      dom.shadow.style.opacity = (1 - opened).toFixed(3);
      dom.cast.style.transform = shadowAt(pose, ((below - above) / 2) * pose.scale, span / sheet.height);
      dom.cast.style.opacity = opened.toFixed(3);
    }

    function flatPose() {
      const { homeX, homeY } = sheet.closed;
      return { x: homeX, y: homeY, rx: 0, ry: 0, rz: 0, scale: 1 };
    }

    function springTo(axis, target, stiffness, damping, step) {
      const speed = `v${axis}`;
      lean[speed] += ((target - lean[axis]) * stiffness - lean[speed] * damping) * step;
      lean[axis] += lean[speed] * step;
    }

    function leanTowardsPull(step) {
      const share = thread && !thread.loose ? clamp(pull.feed / thread.loop, 0, 1) : 0;
      const grip = pull.grip;
      const aside = grip && share > 0 ? clamp((grip.x - thread.knot.x) / 120, -1, 1) : 0;
      const weight = grip ? 1 - Math.exp(-Math.max(0, pull.feed) / 30) : 0;
      springTo('x', aside * weight * 16, 150, 15, step);
      springTo('y', weight * 15 + share * share * 13, 150, 15, step);
      springTo('rz', -aside * weight * 5, 130, 11, step);
      springTo('rx', -weight * 5 - share * 5, 130, 11, step);
    }

    function report(progress) {
      const value = clamp(progress, 0, 1);
      const atEnd = (value === 0 || value === 1) && value !== reported;
      if (!atEnd && Math.abs(value - reported) < 0.004) return;
      reported = value;
      if (content.onPull) content.onPull(value);
    }

    function followFinger(step) {
      const ease = 1 - Math.exp(-step * 42);
      pull.grip.x = mix(pull.grip.x, pull.x, ease);
      pull.grip.y = mix(pull.grip.y, pull.y, ease);
      const gap = Math.hypot(pull.grip.x - thread.knot.x, pull.grip.y - thread.knot.y);
      pull.feed = Math.max(0, gap - sheet.tail);
      pull.speed = 0;
    }

    function springBack(step) {
      pull.speed += (-pull.feed * 120 - pull.speed * 13) * step;
      pull.feed = Math.max(-5, pull.feed + pull.speed * step);
      if (Math.abs(pull.feed) < 0.05 && Math.abs(pull.speed) < 0.5) pull.feed = pull.speed = 0;
    }

    function advanceAuto(step) {
      const auto = pull.auto;
      auto.time += step;
      const share = clamp(auto.time / auto.seconds, 0, 1);
      pull.x = auto.x + Math.sin(share * 3) * 5;
      pull.y = auto.y + glide(share) * auto.reach;
      if (auto.brief && share >= 1) dropThread();
    }

    function advancePull(step) {
      if (pull.auto) advanceAuto(step);
      if (pull.grip) followFinger(step);
      else springBack(step);
      const progress = pull.feed / thread.loop;
      if (stage !== 'tied') return;
      report(progress);
      if (progress >= 0.985) untieNow();
    }

    function beginGrip(x, y) {
      const bead = thread.bead();
      pull.startX = x;
      pull.startY = y;
      pull.beadX = bead.x;
      pull.beadY = bead.y;
      pull.x = bead.x;
      pull.y = bead.y;
      pull.grip = { x: bead.x, y: bead.y };
    }

    function dropThread() {
      pull.grip = null;
      pull.auto = null;
      dom.el.classList.remove('mzl-pulling');
    }

    function pullBySelf(reach, seconds, brief) {
      const bead = thread.bead();
      beginGrip(bead.x, bead.y);
      pull.auto = { x: bead.x, y: bead.y, reach, seconds, time: 0, brief };
    }

    function untieNow() {
      stage = 'opening';
      sinceRelease = 0;
      if (!calm) throwOff();
      if (pull.auto) dropThread();
      report(1);
      dom.el.classList.remove('mzl-tied');
      dom.end.blur();
      dom.end.disabled = true;
      if (content.onRelease) content.onRelease();
      opened.resolve();
      if (calm) crossFade();
    }

    function throwOff() {
      thread.letGo(pull.auto ? 4 : 0);
      back = openThreadCanvas(dom.back);
      lean.vy -= 150;
      lean.vrx += 40;
    }

    function drawRuns(ctx, strands) {
      strands.forEach(strand => strokeThread(ctx, strand.run, thread.width));
    }

    function clipToLetter(ctx, project, spill) {
      const { half } = sheet.closed;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => project(sx * (half.x + spill), sy * half.y));
      ctx.beginPath();
      corners.forEach(corner => ctx.lineTo(corner.x, corner.y));
      ctx.closePath();
      ctx.clip();
    }

    function drawTied(project, pose) {
      const strands = thread.tiedRuns(project);
      const wraps = strands.filter(strand => strand.wraps);
      const share = clamp(thread.feed / thread.loop, 0, 1);
      front.save();
      clipToLetter(front, project, 0);
      shadeThread(front, strands, thread.width, 1);
      front.restore();
      front.save();
      clipToLetter(front, project, 1.1);
      drawRuns(front, wraps);
      wraps.forEach(strand => shadeWrapEnds(front, strand, thread.width));
      front.restore();
      drawRuns(front, strands.filter(strand => !strand.wraps));
      drawFray(front, thread.stubTip(), thread.width);
      drawKnot(front, thread.knot, thread.width, radians(pose.rz) + share * 0.35, ramp(0.55, 1, share));
      drawBead(front, thread.bead(), sheet.bead, thread.width);
    }

    function drawLoose() {
      back.clearRect(0, 0, view.width, view.height);
      drawRuns(back, thread.looseRuns(1));
      drawRuns(front, thread.looseRuns(0));
      drawFray(front, thread.stubTip(), thread.width);
      drawBead(front, thread.bead(), sheet.bead, thread.width);
    }

    function drawThread(project, pose) {
      front.clearRect(0, 0, view.width, view.height);
      if (thread.loose) drawLoose();
      else drawTied(project, pose);
    }

    function placeEnd() {
      const bead = thread.bead();
      dom.end.style.transform = `translate(${bead.x.toFixed(1)}px,${bead.y.toFixed(1)}px)`;
    }

    function clearThread() {
      if (front) front.clearRect(0, 0, view.width, view.height);
      if (back) back.clearRect(0, 0, view.width, view.height);
      dom.front.width = dom.back.width = 1;
      thread = null;
    }

    function springLid(time) {
      return 15 * (1 - Math.exp(-time * 7) * Math.cos(time * 15));
    }

    function overshoot(share, amount) {
      return glide(share) + Math.sin(share * Math.PI) * ramp(0.55, 1, share) * amount;
    }

    function unfold() {
      const lift = springLid(sinceRelease);
      const topShare = overshoot(ramp(0.42, 1.62, sinceRelease), 0.05);
      const lowShare = overshoot(ramp(1.05, 2.25, sinceRelease), 0.05);
      const lowLift = 9 * smooth(ramp(0.8, 1.3, sinceRelease));
      const angles = { top: mix(-180 + lift, 0, topShare), low: mix(180 - lowLift, 0, lowShare) };
      rig.fold(angles.top, angles.low, 1);
      return angles;
    }

    function layFlat() {
      dom.page.style.visibility = 'visible';
      dom.rig.style.display = 'none';
      dom.rig.replaceChildren();
      rig = null;
      beginReading();
      if (stale) refit();
      if (calm) finishAtOnce();
      else beginWriting();
    }

    function fade(node, from, to, ms) {
      return node.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing: 'ease', fill: 'both' }).finished;
    }

    function crossFade() {
      const { first, second } = sheet.folds;
      fading = 1;
      softenEdges();
      dom.cast.style.transform = shadowAt(flatPose(), (sheet.height - second - first) / 2, 1);
      dom.page.style.visibility = 'visible';
      script.lines.forEach(line => line.node.classList.add('mzl-inked'));
      heart.draw(1);
      fade(dom.front, 1, 0, 700);
      fade(dom.shadow, 1, 0, 900);
      fade(dom.cast, 0, 1, 900);
      fade(dom.page, 0, 1, 900);
      fade(dom.rig, 1, 0, 900).then(() => {
        if (gone) return;
        clearThread();
        layFlat();
      }, () => null);
    }

    function beginReading() {
      stage = 'reading';
      dom.el.classList.add('mzl-reading');
      softenEdges();
      dom.page.focus({ preventScroll: true });
    }

    function onScroll() {
      softenEdges();
      if (stage === 'read') wake();
    }

    function softenEdges() {
      const room = dom.scroll.scrollHeight - dom.scroll.clientHeight;
      const above = clamp(dom.scroll.scrollTop / 40, 0, 1) * smooth(fading);
      const below = clamp((room - dom.scroll.scrollTop) / 40, 0, 1) * smooth(fading);
      const mask = room < 2 ? 'none' : `linear-gradient(to bottom,rgba(0,0,0,${(1 - above).toFixed(3)}) 0,#000 ${(above * 34).toFixed(1)}px,#000 calc(100% - ${(below * 46).toFixed(1)}px),rgba(0,0,0,${(1 - below).toFixed(3)}) 100%)`;
      dom.scroll.style.webkitMaskImage = mask;
      dom.scroll.style.maskImage = mask;
    }

    function growFade(step) {
      if (fading >= 1) return;
      fading = Math.min(1, fading + step / 1.2);
      softenEdges();
    }

    function beginWriting() {
      stage = 'writing';
      writingClock = -0.2;
    }

    function dryLine(line) {
      unmaskLine(line.node);
      line.node.classList.remove('mzl-wet');
      line.node.classList.add('mzl-inked');
      line.done = true;
    }

    function wetLine(line) {
      if (line.wet) return;
      line.wet = true;
      line.node.classList.add('mzl-wet');
    }

    function currentStroke() {
      const { strokes } = script;
      let at = 0;
      while (at < strokes.length - 1 && strokes[at + 1].begin <= writingClock) at += 1;
      return strokes[at];
    }

    function writeOn(step) {
      writingClock += step;
      if (writingClock < 0) return;
      const stroke = currentStroke();
      const share = clamp((writingClock - stroke.begin) / (stroke.end - stroke.begin), 0, 1);
      const line = script.lines[stroke.line];
      for (let i = 0; i < stroke.line; i++) if (!script.lines[i].done) dryLine(script.lines[i]);
      maskLine(line.node, mix(stroke.from, stroke.to, share), sheet.em);
      wetLine(line);
      followPen(line.node, step);
      if (stroke === script.strokes[script.strokes.length - 1] && share >= 1) endWriting();
    }

    function followPen(line, step) {
      if (performance.now() - strayed < 2500) return;
      const room = dom.scroll.scrollHeight - dom.scroll.clientHeight;
      if (room < 2) return;
      const y = sheet.top + line.offsetTop + line.offsetHeight / 2;
      const target = clamp(y - view.height * 0.68, 0, room);
      const next = mix(dom.scroll.scrollTop, target, 1 - Math.exp(-step * 2.6));
      if (Math.abs(next - dom.scroll.scrollTop) > 0.2) dom.scroll.scrollTop = next;
    }

    function endWriting() {
      script.lines.forEach(line => {
        if (!line.done) dryLine(line);
      });
      stage = 'read';
      written.resolve();
      heartClock = -0.18;
    }

    function finishAtOnce() {
      script.lines.forEach(line => {
        if (!line.done) dryLine(line);
      });
      stage = 'read';
      written.resolve();
      if (calm) {
        heart.draw(1);
        finished.resolve();
        return;
      }
      heartClock = -0.35;
      wake();
    }

    function heartInSight() {
      const box = heart.canvas.getBoundingClientRect();
      const frame = dom.el.getBoundingClientRect();
      return box.top > frame.top && box.bottom < frame.bottom - 8;
    }

    function stitchHeart(step) {
      if (heartClock < 0 && !heartInSight()) return;
      heartClock += step;
      const share = clamp(heartClock / HEART_SECONDS, 0, 1);
      heart.draw(share < 0.5 ? 2 * share * share : 1 - (2 - 2 * share) ** 2 / 2);
      if (share >= 1) {
        heartClock = -1;
        stage = 'done';
        finished.resolve();
      }
    }

    function simulateThread(step, project) {
      const share = clamp(pull.feed / thread.loop, 0, 1);
      const relaxed = smooth(ramp(0.62, 1, share));
      const pieces = Math.max(1, Math.round(step / (1 / 120)));
      for (let i = 0; i < pieces; i++) thread.update(step / pieces, clock + (step * i) / pieces, project, Math.min(pull.feed, thread.loop), pull.grip, relaxed);
    }

    function animateClosed(step) {
      leanTowardsPull(step);
      const pose = currentPose();
      const project = projector(pose);
      if (thread) {
        thread.breeze(calm ? 0 : 74 + Math.sin(clock * 0.37) * 34);
        if (!thread.loose || pull.grip) advancePull(step);
        simulateThread(step, project);
        drawThread(project, pose);
        placeEnd();
        if (thread.loose && (thread.lowestGone(view.height + 24) || sinceRelease > 4)) clearThread();
      }
      return pose;
    }

    function releaseHeldFinger() {
      if (pull.grip && sinceRelease > 0.85) dropThread();
    }

    function isFolded() {
      return stage === 'arriving' || stage === 'tied' || (stage === 'opening' && !calm);
    }

    function moveLetter(step) {
      if (arrival < 1) advanceArrival(step);
      const pose = animateClosed(step);
      const angles = stage === 'opening' && !calm ? unfold() : FOLDED;
      showPose(pose);
      shapeShadow(pose, angles);
      releaseHeldFinger();
      if (stage === 'opening' && !calm && sinceRelease > 2.4) layFlat();
    }

    function tick(now) {
      ticking = 0;
      const step = clamp((now - lastFrame) / 1000, 0.001, 0.05);
      lastFrame = now;
      clock += step;
      if (stage === 'opening' || (thread && thread.loose)) sinceRelease += step;
      if (isFolded()) moveLetter(step);
      else if (thread && !calm) animateClosed(step);
      if (isOpen()) growFade(step);
      if (stage === 'writing') writeOn(step);
      if (stage === 'read' && heartClock > -1) stitchHeart(step);
      if (busy()) wake();
    }

    function isOpen() {
      return ['reading', 'writing', 'read', 'done'].includes(stage);
    }

    function busy() {
      if (gone) return false;
      if (thread || ['arriving', 'tied', 'opening', 'writing'].includes(stage)) return true;
      if (isOpen() && fading < 1) return true;
      return stage === 'read' && heartClock > -1 && (heartClock >= 0 || heartInSight());
    }

    function wake() {
      if (ticking || gone) return;
      if (!lastFrame || performance.now() - lastFrame > 120) lastFrame = performance.now();
      ticking = requestAnimationFrame(tick);
    }

    function advanceArrival(step) {
      arrival = Math.min(1, arrival + step / (calm ? 0.8 : 2.3));
      dom.drift.style.opacity = dom.front.style.opacity = smooth(ramp(0, calm ? 1 : 0.34, arrival)).toFixed(3);
      if (arrival > 0.55 && stage === 'arriving') becomeTied();
      if (arrival >= 1) {
        dom.drift.style.opacity = dom.front.style.opacity = '';
        arrived.resolve();
      }
    }

    function becomeTied() {
      stage = 'tied';
      dom.el.classList.add('mzl-tied');
    }

    async function appear() {
      if (arrived) return arrived.promise;
      arrived = deferred();
      await ready;
      if (gone) return arrived.promise;
      stage = 'arriving';
      dom.drift.style.opacity = dom.front.style.opacity = '0';
      dom.el.style.visibility = '';
      thread.reset(projector(currentPose()), clock);
      wake();
      return arrived.promise;
    }

    function nudge() {
      if (stage !== 'tied' || pull.grip || !thread) return;
      if (calm) {
        dom.hint.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1700, easing: 'ease-in-out' });
        return;
      }
      pullBySelf(sheet.tail * 0.09, 0.42, true);
      setTimeout(() => {
        if (stage === 'tied' && !pull.grip && thread) thread.swing(-2.6, 0);
      }, 460);
    }

    function untie() {
      if (stage === 'tied' && thread && !(pull.auto && !pull.auto.brief)) {
        pull.pointer = null;
        pullBySelf(thread.loop + 70, calm ? 0.5 : 0.95, false);
        wake();
      } else if (stage === 'waiting' || stage === 'arriving') {
        appear().then(untie);
      }
      return opened.promise;
    }

    function dismiss() {
      if (gone || !dom.el.isConnected) return Promise.resolve();
      dom.el.style.pointerEvents = 'none';
      const frames = calm
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-7%) rotate(-1.6deg) scale(.97)' }];
      return dom.el.animate(frames, { duration: calm ? 500 : 1100, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).finished.then(() => {
        stage = 'dismissed';
        if (thread) clearThread();
        dom.el.style.visibility = 'hidden';
      }, () => null);
    }

    function pointFrom(event) {
      const box = dom.el.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    function touchesThread(point) {
      const bead = thread.bead();
      const { knot } = thread;
      const nearTail = point.y > knot.y - 34 && point.y < bead.y + 52 && Math.abs(point.x - mix(knot.x, bead.x, ramp(knot.y, bead.y, point.y))) < 46;
      return nearTail || Math.hypot(point.x - knot.x, point.y - knot.y) < 58;
    }

    function onDown(event) {
      pressedDuring = stage;
      if (stage !== 'tied' || !thread || pull.pointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
      if (pull.auto && !pull.auto.brief) return;
      const point = pointFrom(event);
      pull.auto = null;
      pull.pointer = event.pointerId;
      pull.since = performance.now();
      pull.moved = 0;
      pull.onThread = touchesThread(point);
      beginGrip(point.x, point.y);
      dom.el.classList.add('mzl-pulling');
      if (dom.el.setPointerCapture) dom.el.setPointerCapture(event.pointerId);
    }

    function onMove(event) {
      if (event.pointerId !== pull.pointer || !pull.grip) return;
      const point = pointFrom(event);
      const dx = point.x - pull.startX;
      const dy = point.y - pull.startY;
      pull.moved = Math.max(pull.moved, Math.hypot(dx, dy));
      pull.x = pull.beadX + dx;
      pull.y = pull.beadY + dy;
    }

    function onUp(event) {
      if (event.pointerId !== pull.pointer) return;
      pull.pointer = null;
      pull.settled = performance.now();
      if (stage !== 'tied') {
        dropThread();
        return;
      }
      const quick = performance.now() - pull.since < 420 && pull.moved < 9;
      const reach = Math.hypot(pull.x - thread.knot.x, pull.y - thread.knot.y) - sheet.tail;
      dropThread();
      if (event.type === 'pointercancel') return;
      if (quick) onTap();
      else if (reach > thread.loop * 0.9) untie();
    }

    function onTap() {
      pull.paperTaps += 1;
      if (pull.onThread || pull.paperTaps > 1) untie();
      else nudge();
    }

    function onClick(event) {
      if (stage === 'tied' && dom.end.contains(event.target) && performance.now() - pull.settled > 500) {
        untie();
        return;
      }
      if (stage !== 'writing' || pressedDuring !== 'writing') return;
      if (performance.now() - pull.tapped < 450) finishAtOnce();
      pull.tapped = performance.now();
    }

    function onKey(event) {
      if (stage === 'writing' && ['Enter', ' ', 'Escape'].includes(event.key)) {
        event.preventDefault();
        finishAtOnce();
      }
    }

    function stopFollowing() {
      strayed = performance.now();
    }

    function onResize() {
      if (gone || !sheet) return;
      const before = view;
      measureView();
      if (before.width === view.width && before.height === view.height) return;
      stale = true;
      clearTimeout(settling);
      settling = setTimeout(refit, 160);
    }

    function refit() {
      if (gone || !stale || stage === 'opening' || stage === 'dismissed') return;
      stale = false;
      const sameWidth = painted === sheetWidth();
      if (['waiting', 'arriving', 'tied'].includes(stage)) refitClosed(sameWidth);
      else refitOpen(sameWidth);
    }

    async function refitClosed(sameWidth) {
      dropThread();
      if (sameWidth && stage !== 'waiting') {
        setInPlace();
        sheet.closed = Object.assign(closedShape(), { dangle: sheet.closed.dangle });
        front = openThreadCanvas(dom.front);
        return;
      }
      await ready;
      await build();
      if (!gone && thread && stage !== 'waiting') thread.reset(projector(currentPose()), clock);
    }

    function refitOpen(sameWidth) {
      if (!sameWidth) {
        if (stage === 'writing') finishAtOnce();
        layOut();
        sheet.closed = closedShape();
        sizeShadows();
        if (stage !== 'reading') script.lines.forEach(dryLine);
        layPaper(paintPage(planPaper()).canvas);
        painted = sheet.width;
        placeHeart();
        if (stage === 'done') heart.draw(1);
      }
      setInPlace();
      Object.assign(sheet.closed, closedShape());
      shapeShadow(flatPose(), OPEN);
      softenEdges();
      wake();
    }

    const listeners = [
      [dom.el, 'pointerdown', onDown, false],
      [dom.el, 'pointermove', onMove, false],
      [dom.el, 'pointerup', onUp, false],
      [dom.el, 'pointercancel', onUp, false],
      [dom.el, 'click', onClick, false],
      [dom.el, 'keydown', onKey, false],
      [dom.scroll, 'scroll', onScroll, { passive: true }],
      [dom.scroll, 'touchmove', stopFollowing, { passive: true }],
      [dom.scroll, 'wheel', stopFollowing, { passive: true }],
      [window, 'resize', onResize, false],
    ];
    listeners.forEach(([target, type, handler, options]) => target.addEventListener(type, handler, options));

    function destroy() {
      if (gone) return;
      gone = true;
      cancelAnimationFrame(ticking);
      clearTimeout(settling);
      listeners.forEach(([target, type, handler, options]) => target.removeEventListener(type, handler, options));
      dom.el.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      dom.el.remove();
      thread = rig = heart = front = back = null;
      releaseStyle();
    }

    return { el: dom.el, appear, opened: opened.promise, written: written.promise, finished: finished.promise, nudge, untie, dismiss, destroy };
  }

  root.letter = { create };
})();
