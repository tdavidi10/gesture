(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { mix, clamp } = Mazal;

  const IVORY = '251,241,220';
  const SEWN = 4.6;
  const THREAD = { glow: '255,86,72', dark: '#8f1620', core: '#f0413c', light: '#ffa193' };
  const AURA = [[15, 0.016], [11.5, 0.02], [8.6, 0.026], [6.2, 0.034], [4.4, 0.046], [3, 0.06], [2, 0.08]];

  const glowSprite = (inner, outer) => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 128;
    const ctx = sprite.getContext('2d');
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, `rgba(${inner},1)`);
    gradient.addColorStop(0.06, `rgba(${inner},.95)`);
    for (let i = 0; i <= 12; i++) {
      const r = 0.12 + (0.88 * i) / 12;
      gradient.addColorStop(r, `rgba(${outer},${0.5 * Math.exp(-(r - 0.12) * 6.2) * (1 - r)})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    return sprite;
  };

  const sprites = {
    ivory: glowSprite('255,252,243', '250,226,186'),
    warm: glowSprite('255,248,240', '255,140,116'),
  };

  const glow = (ctx, sprite, x, y, radius, alpha) => {
    if (alpha <= 0.003) return;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sprites[sprite], x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  const ray = (ctx, x, y, length, width, angle, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const shine = ctx.createLinearGradient(-length, 0, length, 0);
    shine.addColorStop(0, `rgba(${IVORY},0)`);
    shine.addColorStop(0.5, `rgba(${IVORY},${alpha})`);
    shine.addColorStop(1, `rgba(${IVORY},0)`);
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.moveTo(-length, 0);
    ctx.quadraticCurveTo(0, -width, length, 0);
    ctx.quadraticCurveTo(0, width, -length, 0);
    ctx.fill();
    ctx.restore();
  };

  const star = (ctx, x, y, size, alpha, sprite) => {
    glow(ctx, sprite, x, y, size * 7, alpha);
    const flare = clamp((size - 2.2) / 1.2, 0, 1);
    if (flare > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ray(ctx, x, y, size * 4.6, size * 0.34, 0, 0.5 * alpha * flare);
      ray(ctx, x, y, size * 6.2, size * 0.34, Math.PI / 2, 0.5 * alpha * flare);
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const trace = (ctx, points) => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const middleX = (points[i].x + points[i + 1].x) / 2;
      const middleY = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, middleX, middleY);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  };

  const thread = (ctx, points, look) => {
    if (points.length < 2 || look.alpha <= 0.003) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (look.glow > 0) {
      ctx.globalCompositeOperation = 'lighter';
      trace(ctx, points);
      for (const [spread, strength] of AURA) {
        ctx.strokeStyle = `rgba(${THREAD.glow},${strength * look.glow * look.alpha})`;
        ctx.lineWidth = look.width * spread;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = look.alpha;
    ctx.save();
    ctx.translate(0, look.width * 0.22);
    trace(ctx, points);
    ctx.strokeStyle = THREAD.dark;
    ctx.lineWidth = look.width * 1.12;
    ctx.stroke();
    ctx.restore();
    trace(ctx, points);
    ctx.strokeStyle = THREAD.core;
    ctx.lineWidth = look.width * 0.92;
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -look.width * 0.16);
    trace(ctx, points);
    ctx.lineCap = 'butt';
    ctx.setLineDash([look.width * 0.95, look.width * 0.75]);
    ctx.strokeStyle = THREAD.light;
    ctx.globalAlpha = look.alpha * 0.62;
    ctx.lineWidth = look.width * 0.4;
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  const twist = (ctx, points, step, phase, from, to) => {
    ctx.beginPath();
    let left = step * phase;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      const length = Math.hypot(dx, dy);
      if (!length) continue;
      const tx = dx / length;
      const ty = dy / length;
      const up = tx < 0 ? 1 : -1;
      for (; left < length; left += step) {
        const x = points[i - 1].x + tx * left;
        const y = points[i - 1].y + ty * left;
        ctx.moveTo(x + tx * from[0] - ty * up * from[1], y + ty * from[0] + tx * up * from[1]);
        ctx.lineTo(x + tx * to[0] - ty * up * to[1], y + ty * to[0] + tx * up * to[1]);
      }
      left -= length;
    }
    ctx.stroke();
  };

  const cord = (ctx, points, look) => {
    if (points.length < 2 || look.alpha <= 0.003) return;
    const { width } = look;
    ctx.save();
    ctx.globalAlpha = look.alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.save();
    ctx.translate(0, width * 0.14);
    trace(ctx, points);
    ctx.strokeStyle = THREAD.dark;
    ctx.lineWidth = width * 1.12;
    ctx.stroke();
    ctx.restore();
    trace(ctx, points);
    ctx.strokeStyle = THREAD.core;
    ctx.lineWidth = width;
    ctx.stroke();
    const step = width * 0.78;
    ctx.strokeStyle = 'rgba(128,14,30,.62)';
    ctx.lineWidth = width * 0.17;
    twist(ctx, points, step, 0.5, [-width * 0.34, -width * 0.42], [width * 0.34, width * 0.42]);
    ctx.strokeStyle = 'rgba(255,176,160,.8)';
    ctx.lineWidth = width * 0.2;
    twist(ctx, points, step, 0.02, [-width * 0.06, -width * 0.04], [width * 0.2, width * 0.3]);
    ctx.restore();
  };

  const knot = (ctx, x, y, size, alpha) => {
    if (alpha <= 0.003 || size <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    for (const side of [0.4, -0.4]) {
      ctx.fillStyle = THREAD.core;
      ctx.strokeStyle = THREAD.dark;
      ctx.lineWidth = size * 0.17;
      ctx.beginPath();
      ctx.ellipse(side * size, side * size * 0.24, size * 0.56, size * 0.9, 0.42, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = THREAD.light;
      ctx.lineWidth = size * 0.15;
      ctx.beginPath();
      ctx.ellipse(side * size, side * size * 0.24, size * 0.28, size * 0.6, 0.42, 3.5, 4.9);
      ctx.stroke();
    }
    ctx.restore();
  };

  const pearl = (ctx, x, y, radius, alpha) => {
    if (alpha <= 0.003 || radius <= 0) return;
    const shine = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius);
    shine.addColorStop(0, '#fffdf6');
    shine.addColorStop(0.55, '#f6e8cb');
    shine.addColorStop(1, '#c9ad86');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const ring = (ctx, x, y, radius, alpha) => {
    if (alpha <= 0.003) return;
    ctx.strokeStyle = `rgba(${IVORY},${alpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 7);
    ctx.stroke();
  };

  const TAIL = [[2.5, 0.13, '255,150,120'], [1.5, 0.3, '255,206,170'], [0.72, 0.9, '255,248,236']];

  const tail = (ctx, x, y, look) => {
    if (look.length < 2 || look.alpha <= 0.003) return;
    const dx = Math.cos(look.angle);
    const dy = Math.sin(look.angle);
    ctx.globalCompositeOperation = 'lighter';
    TAIL.forEach(([wide, strength, tone], i) => {
      const reach = look.length * (1 - i * 0.16);
      const half = look.width * wide;
      const tip = { x: x + dx * reach, y: y + dy * reach };
      const fade = ctx.createLinearGradient(x, y, tip.x, tip.y);
      fade.addColorStop(0, `rgba(${tone},${strength * look.alpha})`);
      fade.addColorStop(0.3, `rgba(${tone},${strength * 0.42 * look.alpha})`);
      fade.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = fade;
      ctx.beginPath();
      ctx.moveTo(x - dy * half, y + dx * half);
      ctx.quadraticCurveTo(x + dx * reach * 0.4 - dy * half * 0.5, y + dy * reach * 0.4 + dx * half * 0.5, tip.x, tip.y);
      ctx.quadraticCurveTo(x + dx * reach * 0.4 + dy * half * 0.5, y + dy * reach * 0.4 - dx * half * 0.5, x + dy * half, y - dx * half);
      ctx.arc(x, y, half, look.angle - Math.PI / 2, look.angle + Math.PI / 2, true);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  };

  const ribbon = (ctx, points, width, tone, alpha) => {
    if (points.length < 3 || alpha <= 0.003) return;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 1; i < points.length; i++) {
      const share = i / points.length;
      ctx.strokeStyle = `rgba(${tone},${share * share * alpha})`;
      ctx.lineWidth = Math.max(0.4, width * share);
      ctx.beginPath();
      ctx.moveTo(points[i - 1].x, points[i - 1].y);
      ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const straight = (from, to, bow) => {
    const count = 16;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    return Array.from({ length: count + 1 }, (_, i) => {
      const x = i / count;
      const offset = Math.sin(Math.PI * x) * bow;
      return { x: from.x + dx * x - (dy / length) * offset, y: from.y + dy * x + (dx / length) * offset };
    });
  };

  const sagging = (from, to, depth) => {
    const count = 18;
    return Array.from({ length: count + 1 }, (_, i) => {
      const x = i / count;
      return { x: mix(from.x, to.x, x), y: mix(from.y, to.y, x) + 4 * depth * x * (1 - x) };
    });
  };

  const createRope = count => {
    const points = Array.from({ length: count }, () => ({ x: 0, y: 0, px: 0, py: 0 }));

    const lay = (from, to) => {
      points.forEach((point, i) => {
        point.x = point.px = mix(from.x, to.x, i / (count - 1));
        point.y = point.py = mix(from.y, to.y, i / (count - 1));
      });
    };

    const step = (dt, anchor, end, length, breeze) => {
      const slices = Math.max(1, Math.round(dt / 8));
      const h = dt / slices / 1000;
      const link = length / (count - 1);
      for (let slice = 0; slice < slices; slice++) {
        for (const point of points) {
          const vx = (point.x - point.px) * 0.988;
          const vy = (point.y - point.py) * 0.988;
          point.px = point.x;
          point.py = point.y;
          point.x += vx + breeze * h * h;
          point.y += vy + 620 * h * h;
        }
        for (let pass = 0; pass < 14; pass++) {
          points[0].x = anchor.x;
          points[0].y = anchor.y;
          if (end) {
            points[count - 1].x = end.x;
            points[count - 1].y = end.y;
          }
          for (let i = 0; i < count - 1; i++) {
            const a = points[i];
            const b = points[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.hypot(dx, dy) || 0.001;
            const pull = ((distance - link) / distance) * 0.5;
            a.x += dx * pull;
            a.y += dy * pull;
            b.x -= dx * pull;
            b.y -= dy * pull;
          }
        }
        points[0].x = anchor.x;
        points[0].y = anchor.y;
        if (end) {
          points[count - 1].x = end.x;
          points[count - 1].y = end.y;
        }
      }
    };

    return { points, lay, step };
  };

  const createDust = () => {
    const motes = [];
    const burst = (x, y, amount, speed, tint) => {
      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const pace = speed * (0.25 + Math.random() * 0.9);
        motes.push({
          x, y, vx: Math.cos(angle) * pace, vy: Math.sin(angle) * pace,
          age: 0, life: 900 + Math.random() * 1500, size: 2 + Math.random() * 5, tint,
        });
      }
    };
    const draw = (ctx, dt) => {
      for (let i = motes.length - 1; i >= 0; i--) {
        const mote = motes[i];
        mote.age += dt;
        if (mote.age > mote.life) {
          motes.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt / 700);
        mote.vx *= drag;
        mote.vy = mote.vy * drag + dt * 0.012;
        mote.x += (mote.vx * dt) / 1000;
        mote.y += (mote.vy * dt) / 1000;
        const left = 1 - mote.age / mote.life;
        glow(ctx, mote.tint, mote.x, mote.y, mote.size * 2.2, left * 0.9);
      }
    };
    return { burst, draw, get count() { return motes.length; } };
  };

  const touchRing = (ctx, x, y, press, alpha) => {
    if (alpha <= 0.003) return;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `rgba(${IVORY},.85)`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, mix(24, 15, press), 0, 7);
    ctx.stroke();
    ctx.fillStyle = `rgba(${IVORY},${0.1 + press * 0.22})`;
    ctx.beginPath();
    ctx.arc(x, y, mix(20, 14, press), 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const createInk = canvas => {
    const ctx = canvas.getContext('2d');
    const layers = [];
    const size = { width: 1, height: 1, ratio: 1 };
    let blank = true;

    const resize = (width, height, ratio) => {
      size.width = width;
      size.height = height;
      size.ratio = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };

    const add = (order, paint) => {
      const layer = { order, paint };
      layers.push(layer);
      layers.sort((a, b) => a.order - b.order);
      return () => {
        const index = layers.indexOf(layer);
        if (index >= 0) layers.splice(index, 1);
      };
    };

    const render = (dt, now) => {
      if (!layers.length && blank) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
      blank = !layers.length;
      for (const layer of [...layers]) layer.paint(ctx, dt, now);
    };

    return { size, resize, add, render };
  };

  Mazal.ink = {
    IVORY, SEWN, THREAD, createInk, createRope, createDust, glow, star, thread, cord, knot, pearl, ring, tail, ribbon, straight, sagging, touchRing,
  };
})();
