(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const { IVORY } = Mazal.ink;
  const TURN = Math.PI * 2;

  const strokePart = (ctx, points, share) => {
    const reach = share * (points.length - 1);
    if (reach <= 0) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const part = clamp(reach - (i - 1), 0, 1);
      if (part <= 0) break;
      ctx.lineTo(mix(points[i - 1][0], points[i][0], part), mix(points[i - 1][1], points[i][1], part));
    }
    ctx.stroke();
  };

  const fillShape = (ctx, points) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };

  const line = (ctx, unit, alpha) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.1 * unit;
    ctx.strokeStyle = `rgba(${IVORY},${alpha})`;
  };

  const SIDE = [[0, -1], [0.11, -0.52], [0.96, 0.14], [0.96, 0.32], [0.12, 0.14], [0.085, 0.6], [0.4, 0.84], [0.4, 0.97], [0, 0.86]];
  const PLANE = [...SIDE, ...SIDE.slice(1, -1).reverse().map(([x, y]) => [-x, y]), SIDE[0]];
  const PLANE_STARS = [[0, -1, 2.7], [0.96, 0.22, 2.1], [-0.96, 0.22, 2.1], [0.4, 0.9, 1.6], [-0.4, 0.9, 1.6], [0, 0.1, 1.5]];

  const plane = (ctx, look) => {
    const { x, y, size, turn, alpha, shown, unit } = look;
    if (alpha <= 0.003) return;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const place = ([px, py]) => [x + (px * cos - py * sin) * size, y + (px * sin + py * cos) * size];
    const outline = PLANE.map(place);
    ctx.fillStyle = `rgba(${IVORY},${0.15 * alpha * ease.soft(clamp(shown * 2 - 1, 0, 1))})`;
    fillShape(ctx, outline);
    line(ctx, unit, 0.72 * alpha);
    strokePart(ctx, outline, shown);
    PLANE_STARS.forEach(([px, py, grown], i) => {
      const lit = clamp(shown * 3 - i * 0.3, 0, 1);
      const at = place([px, py]);
      Mazal.ink.star(ctx, at[0], at[1], grown * unit * Math.min(1, size / (40 * unit) + 0.35), alpha * lit, 'ivory');
    });
  };

  const HEART = (() => {
    const count = 180;
    const points = Array.from({ length: count + 1 }, (_, i) => {
      const t = Math.PI + (i / count) * TURN;
      return {
        x: (16 * Math.sin(t) ** 3) / 17,
        y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17,
      };
    });
    const far = [0];
    for (let i = 1; i <= count; i++) far.push(far[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
    return { points, far, whole: far[count] };
  })();

  const heartTo = (share, place) => {
    const goal = HEART.whole * clamp(share, 0, 1);
    const drawn = [];
    for (let i = 0; i < HEART.points.length; i++) {
      if (HEART.far[i] <= goal) {
        drawn.push(place(HEART.points[i]));
        continue;
      }
      const from = HEART.points[i - 1];
      const to = HEART.points[i];
      const part = (goal - HEART.far[i - 1]) / (HEART.far[i] - HEART.far[i - 1]);
      drawn.push(place({ x: mix(from.x, to.x, part), y: mix(from.y, to.y, part) }));
      break;
    }
    return drawn;
  };

  const TUB = 2.4;
  const RIM = 1.14;
  const FOOT = 0.9;
  const LIP = 0.2;
  const STEP = 1.14;
  const LOGO = '"Arial Black", Roboto, Heebo, Arial, sans-serif';

  const lump = (ctx, x, y, size, paint) => {
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.82, x * 3, 0, 7);
    ctx.fill();
  };
  const chunk = (ctx, x, y, size, turn, paint) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = paint;
    fillShape(ctx, [[-size, -size * 0.5], [size * 0.3, -size * 0.8], [size, size * 0.1], [size * 0.2, size * 0.7], [-size * 0.8, size * 0.5]]);
    ctx.restore();
  };
  const ribbon = (ctx, points, width, paint) => {
    ctx.strokeStyle = paint;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    ctx.bezierCurveTo(...points.slice(2));
    ctx.stroke();
  };
  const dough = (ctx, x, y, size) => {
    lump(ctx, x, y, size, '#b9803f');
    lump(ctx, x - size * 0.1, y - size * 0.12, size * 0.88, '#e0ae6c');
    for (const [dx, dy] of [[-0.35, -0.2], [0.3, -0.3], [0.05, 0.3]]) lump(ctx, x + dx * size, y + dy * size, size * 0.17, '#4b2a1a');
  };
  const cherry = (ctx, x, y, size) => {
    lump(ctx, x, y, size, '#7d0d24');
    lump(ctx, x - size * 0.08, y - size * 0.1, size * 0.84, '#c21d3c');
    lump(ctx, x - size * 0.32, y - size * 0.34, size * 0.2, 'rgba(255,255,255,.7)');
  };
  const fish = (ctx, x, y, size, turn) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = '#2c150e';
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.52, 0, 0, 7);
    ctx.fill();
    fillShape(ctx, [[size * 0.75, 0], [size * 1.5, -size * 0.55], [size * 1.5, size * 0.55]]);
    lump(ctx, -size * 0.5, -size * 0.12, size * 0.11, '#f3dcc0');
    ctx.restore();
  };

  const FLAVORS = [
    {
      name: 'Cookie Dough', paint: ['#fffdf4', '#fbecc9', '#dcb888'],
      bits: ctx => {
        dough(ctx, -0.42, -0.12, 0.25);
        dough(ctx, 0.36, 0.2, 0.22);
        dough(ctx, 0.2, -0.58, 0.18);
        [[-0.06, -0.3], [0.55, -0.28], [-0.62, 0.3], [-0.12, 0.34]].forEach(([x, y], i) => chunk(ctx, x, y, 0.09, i * 1.3, '#4b2a1a'));
      },
    },
    {
      name: 'Cherry Garcia', paint: ['#fff0f0', '#ffc4cb', '#d8808e'],
      bits: ctx => {
        cherry(ctx, -0.36, -0.3, 0.2);
        cherry(ctx, 0.42, 0.02, 0.21);
        cherry(ctx, -0.18, 0.34, 0.17);
        [[0.12, -0.6], [0.02, -0.05], [-0.68, 0.12], [0.62, -0.4], [0.3, 0.42]].forEach(([x, y], i) => chunk(ctx, x, y, 0.11, i * 1.9, '#3d1f1a'));
      },
    },
    {
      name: 'Phish Food', paint: ['#a9775c', '#7a4a36', '#472519'],
      bits: ctx => {
        ribbon(ctx, [-0.9, 0.12, -0.4, -0.4, 0.1, 0.42, 0.9, -0.12], 0.17, '#fff3e2');
        ribbon(ctx, [-0.6, -0.52, -0.2, -0.3, 0.2, -0.86, 0.66, -0.5], 0.1, '#e2a254');
        fish(ctx, -0.34, -0.2, 0.2, -0.3);
        fish(ctx, 0.34, 0.3, 0.19, 0.4);
      },
    },
    {
      name: 'Chunky Monkey', paint: ['#fffbe2', '#fbe9ae', '#d6b45f'],
      bits: ctx => {
        chunk(ctx, -0.4, -0.18, 0.22, 0.4, '#43241a');
        chunk(ctx, 0.38, -0.36, 0.19, 1.6, '#43241a');
        chunk(ctx, 0.18, 0.26, 0.2, 2.7, '#43241a');
        [[-0.06, -0.62], [0.68, 0.06], [-0.58, 0.32], [-0.08, 0.06]].forEach(([x, y]) => {
          lump(ctx, x, y, 0.12, '#96673a');
          lump(ctx, x - 0.02, y - 0.03, 0.085, '#c9985e');
        });
      },
    },
    {
      name: 'Half Baked', paint: ['#fffaf0', '#f8e4be', '#d0a676'],
      bits: ctx => {
        ctx.fillStyle = '#6d3f2c';
        ctx.beginPath();
        ctx.moveTo(0.1, -1.1);
        ctx.bezierCurveTo(-0.4, -0.4, 0.5, 0, -0.1, 0.9);
        ctx.lineTo(1.2, 0.9);
        ctx.lineTo(1.2, -1.1);
        ctx.fill();
        dough(ctx, -0.42, -0.2, 0.22);
        chunk(ctx, 0.46, -0.24, 0.2, 0.7, '#36190f');
        chunk(ctx, 0.36, 0.26, 0.16, 2, '#36190f');
        dough(ctx, -0.26, 0.32, 0.15);
      },
    },
  ];

  const scoop = (ctx, x, y, radius, flavor, alpha, squash) => {
    const kind = FLAVORS[flavor % FLAVORS.length];
    const [light, body, shade] = kind.paint;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + radius * 0.8);
    ctx.scale(1 + squash * 0.7, 1 - squash);
    ctx.translate(0, -radius * 0.8);
    const paint = ctx.createRadialGradient(-radius * 0.38, -radius * 0.46, radius * 0.06, 0, 0, radius * 1.16);
    paint.addColorStop(0, light);
    paint.addColorStop(0.52, body);
    paint.addColorStop(1, shade);
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(0, 0, radius, Math.PI * 0.9, Math.PI * 0.1);
    const bumps = 6;
    const edge = radius * Math.cos(Math.PI * 0.1);
    const low = radius * Math.sin(Math.PI * 0.1);
    for (let i = 0; i < bumps; i++) {
      const from = mix(edge * 1.08, -edge * 1.08, i / bumps);
      const to = mix(edge * 1.08, -edge * 1.08, (i + 1) / bumps);
      const dip = Math.sin(((i + 0.5) / bumps) * Math.PI);
      ctx.quadraticCurveTo((from + to) / 2, low + radius * (0.34 + 0.32 * dip), to, low + radius * 0.24 * dip);
    }
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.scale(radius, radius);
    kind.bits(ctx);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.lineWidth = radius * 0.07;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.8, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
    ctx.restore();
  };

  const letters = (ctx, message, width, height) => {
    ctx.save();
    ctx.font = `900 ${height}px ${LOGO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.lineJoin = 'round';
    const sizes = [...message].map(letter => ctx.measureText(letter).width);
    const whole = sizes.reduce((sum, size) => sum + size, 0);
    const squeeze = width / whole;
    let at = -width / 2;
    const placed = [...message].map((letter, i) => {
      const wide = sizes[i] * squeeze;
      at += wide;
      const x = at - wide / 2;
      return { letter, x, y: (x / width) ** 2 * height * 0.9 + (i % 2 ? 0.05 : -0.05) * height, turn: (x / width) * 0.34 + (i % 2 ? 0.05 : -0.05) };
    });
    for (const inside of [false, true]) {
      for (const { letter, x, y, turn } of placed) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(turn);
        ctx.scale(squeeze, 1);
        if (inside) {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(letter, 0, 0);
        } else {
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = height * 0.34;
          ctx.strokeText(letter, 0, 0);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  };

  const cloud = (ctx, x, y, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (const [dx, dy, far] of [[-0.9, 0.12, 0.42], [-0.3, -0.16, 0.6], [0.42, -0.04, 0.5], [0.95, 0.16, 0.34]]) {
      ctx.moveTo(x + (dx + far) * size, y + dy * size);
      ctx.arc(x + dx * size, y + dy * size, far * size, 0, 7);
    }
    ctx.fill();
    ctx.fillRect(x - size * 1.1, y + size * 0.14, size * 2.2, size * 0.36);
  };

  const cow = (ctx, x, y, size) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#17191d';
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.roundRect(-0.62, -0.42, 1.12, 0.56, 0.2);
    for (const leg of [-0.52, -0.28, 0.12, 0.34]) ctx.roundRect(leg, 0.02, 0.13, 0.42, 0.03);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-0.74, -0.42, 0.2, 0.27, 0.2, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#17191d';
    for (const [px, py, wide, tall] of [[-0.28, -0.3, 0.2, 0.14], [0.24, -0.16, 0.2, 0.2], [0.02, 0.06, 0.12, 0.08], [-0.84, -0.54, 0.09, 0.11], [-0.6, -0.66, 0.12, 0.05]]) {
      ctx.beginPath();
      ctx.ellipse(px, py, wide, tall, 0.4, 0, 7);
      ctx.fill();
    }
    for (const leg of [-0.52, -0.28, 0.12, 0.34]) ctx.fillRect(leg, 0.36, 0.13, 0.09);
    ctx.fillStyle = '#ffb3ad';
    ctx.beginPath();
    ctx.ellipse(-0.77, -0.25, 0.15, 0.1, 0.2, 0, 7);
    ctx.fill();
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    ctx.moveTo(0.5, -0.32);
    ctx.quadraticCurveTo(0.72, -0.24, 0.64, 0.1);
    ctx.stroke();
    ctx.restore();
  };

  const tubShape = (ctx, r) => {
    ctx.beginPath();
    ctx.moveTo(-RIM * r, -TUB * r);
    ctx.ellipse(0, -TUB * r, RIM * r, LIP * r, 0, Math.PI, 0, true);
    ctx.lineTo(FOOT * r, -0.1 * r);
    ctx.ellipse(0, -0.1 * r, FOOT * r, LIP * 0.8 * r, 0, 0, Math.PI);
    ctx.closePath();
  };
  const baking = shown => ease.soft(clamp(shown * 2 - 0.9, 0, 1));

  const tubInside = (ctx, look) => {
    const { x, y, radius: r, alpha, shown, eaten } = look;
    const real = baking(shown);
    if (alpha * real <= 0.003) return;
    ctx.save();
    ctx.globalAlpha = alpha * real;
    ctx.translate(x, y - TUB * r);
    ctx.fillStyle = '#16181c';
    ctx.beginPath();
    ctx.ellipse(0, 0, RIM * 1.05 * r, LIP * 1.2 * r, 0, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, RIM * 0.95 * r, LIP * 0.92 * r, 0, 0, 7);
    ctx.fillStyle = '#e9dcc4';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'rgba(96,66,40,.34)';
    ctx.beginPath();
    ctx.ellipse(0, LIP * r * (0.5 + eaten), RIM * 0.92 * r, LIP * r, 0, 0, 7);
    ctx.fill();
    if (eaten < 0.98) {
      ctx.fillStyle = '#fbecc9';
      ctx.beginPath();
      ctx.ellipse(0, LIP * r * (0.25 + eaten * 1.9), RIM * 0.9 * r, LIP * 0.86 * r, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  };

  const tub = (ctx, look) => {
    const { x, y, radius: r, alpha, shown, unit, shake } = look;
    if (alpha <= 0.003) return;
    const real = baking(shown);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(shake);
    if (real > 0) {
      ctx.save();
      ctx.globalAlpha = alpha * real;
      tubShape(ctx, r);
      ctx.clip();
      const sky = ctx.createLinearGradient(0, -TUB * r, 0, 0);
      [[0, '#1f86cf'], [0.45, '#4fb0e8'], [0.72, '#b4e2f8']].forEach(([at, color]) => sky.addColorStop(at, color));
      ctx.fillStyle = sky;
      ctx.fillRect(-RIM * r, -(TUB + 0.1) * r, RIM * 2 * r, (TUB + 0.4) * r);
      cloud(ctx, -0.72 * r, -1.02 * r, 0.2 * r);
      cloud(ctx, 0.62 * r, -1.12 * r, 0.24 * r);
      cloud(ctx, 0.02 * r, -0.86 * r, 0.15 * r);
      ctx.fillStyle = '#8ccb4a';
      ctx.beginPath();
      ctx.ellipse(0.62 * r, 0.12 * r, 1.05 * r, 0.76 * r, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#5fae3c';
      ctx.beginPath();
      ctx.ellipse(-0.6 * r, 0.24 * r, 1.12 * r, 0.76 * r, 0, 0, 7);
      ctx.fill();
      cow(ctx, 0.36 * r, -0.62 * r, 0.44 * r);
      for (const [px, py] of [[-0.62, -0.26], [-0.34, -0.12], [-0.14, -0.3]]) {
        ctx.fillStyle = '#fff6d2';
        ctx.beginPath();
        ctx.arc(px * r, py * r, 0.045 * r, 0, 7);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(0, -1.68 * r);
      letters(ctx, 'BEN&JERRY’S', 1.94 * r, 0.42 * r);
      ctx.restore();
      const round = ctx.createLinearGradient(-RIM * r, 0, RIM * r, 0);
      [[0, 'rgba(8,24,52,.42)'], [0.18, 'rgba(255,255,255,.12)'], [0.36, 'rgba(255,255,255,.2)'], [0.62, 'rgba(8,24,52,0)'], [1, 'rgba(8,24,52,.5)']].forEach(([at, color]) => round.addColorStop(at, color));
      ctx.fillStyle = round;
      ctx.fillRect(-RIM * r, -(TUB + 0.1) * r, RIM * 2 * r, (TUB + 0.4) * r);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = alpha * real;
      ctx.strokeStyle = '#16181c';
      ctx.lineWidth = 0.17 * r;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, -(TUB - 0.03) * r, RIM * 1.01 * r, LIP * 1.1 * r, 0, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 0.035 * r;
      ctx.beginPath();
      ctx.ellipse(0, -(TUB + 0.01) * r, RIM * 1.01 * r, LIP * 1.1 * r, 0, Math.PI * 0.55, Math.PI * 0.86);
      ctx.stroke();
      ctx.restore();
    }
    const outline = [[-FOOT * r, 0], [-RIM * r, -TUB * r], [RIM * r, -TUB * r], [FOOT * r, 0], [-FOOT * r, 0]];
    line(ctx, unit, 0.72 * alpha * (1 - real));
    strokePart(ctx, outline, shown);
    for (const [px, py] of outline.slice(0, 4)) Mazal.ink.star(ctx, px, py, 1.9 * unit, alpha * clamp(shown * 2, 0, 1) * (1 - real * 0.75), 'ivory');
    ctx.restore();
  };

  const scoopSpot = (look, i, lean) => ({
    x: look.x + lean * (i + 0.4) ** 1.7 * look.radius,
    y: look.y - look.radius * (TUB + 0.3 + i * STEP),
  });

  const wrap = (ctx, look, share) => {
    const r = look.radius;
    for (const up of [0.2, 0.34]) {
      const half = mix(FOOT, RIM, up / TUB) * r * 1.01;
      const band = Mazal.ink.sagging({ x: look.x - half, y: look.y - up * r }, { x: look.x + half, y: look.y - up * r }, r * 0.17);
      Mazal.ink.thread(ctx, band.slice(0, Math.max(2, Math.ceil(band.length * share))), { width: 2.2 * look.unit, alpha: look.alpha * share, glow: 0.7 });
    }
  };

  const lastSpoon = (ctx, look) => {
    const { x, y, foot, radius: r, alpha } = look;
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const steel = ctx.createLinearGradient(x - 0.16 * r, 0, x + 0.16 * r, 0);
    [[0, '#8d9bab'], [0.4, '#ffffff'], [1, '#7c8a9a']].forEach(([at, color]) => steel.addColorStop(at, color));
    ctx.fillStyle = steel;
    fillShape(ctx, [[x - 0.09 * r, y + 0.7 * r], [x + 0.09 * r, y + 0.7 * r], [x + 0.13 * r, foot], [x - 0.13 * r, foot]]);
    ctx.beginPath();
    ctx.moveTo(x - 0.92 * r, y + 0.06 * r);
    ctx.bezierCurveTo(x - 0.86 * r, y + 0.82 * r, x + 0.86 * r, y + 0.82 * r, x + 0.92 * r, y + 0.06 * r);
    ctx.closePath();
    const bowl = ctx.createLinearGradient(x - r, 0, x + r, 0);
    [[0, '#7c8a9a'], [0.32, '#ffffff'], [0.7, '#b6c2cf'], [1, '#74828f']].forEach(([at, color]) => bowl.addColorStop(at, color));
    ctx.fillStyle = bowl;
    ctx.fill();
    ctx.restore();
  };

  const IRON = ['#33485a', '#1a2a38', '#0d1822'];
  const EGGS = [[1.72, 0.44, 0.31], [3.86, 0.47, 0.28], [5.82, 0.45, 0.3]];
  const HERBS = Array.from({ length: 20 }, (_, i) => ({ way: i * 2.39996, far: 0.16 + 0.66 * Math.sqrt((i + 0.5) / 20), turn: i * 1.7 }));

  const egg = (ctx, x, y, radius, turn, shown) => {
    if (shown <= 0.003) return;
    const grown = radius * ease.back(clamp(shown, 0, 1));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.globalAlpha *= clamp(shown * 2, 0, 1);
    const count = 40;
    const white = ctx.createRadialGradient(0, 0, grown * 0.2, 0, 0, grown * 1.15);
    white.addColorStop(0, '#fffef8');
    white.addColorStop(0.7, '#fdf3dd');
    white.addColorStop(1, '#f0d5b4');
    ctx.fillStyle = white;
    ctx.beginPath();
    for (let i = 0; i <= count; i++) {
      const angle = (i / count) * TURN;
      const far = grown * (1 + 0.1 * Math.sin(angle * 3 + 1) + 0.07 * Math.sin(angle * 5));
      if (i) ctx.lineTo(Math.cos(angle) * far, Math.sin(angle) * far * 0.93);
      else ctx.moveTo(Math.cos(angle) * far, Math.sin(angle) * far * 0.93);
    }
    ctx.fill();
    const yolk = ctx.createRadialGradient(-grown * 0.14, -grown * 0.17, grown * 0.03, 0, 0, grown * 0.47);
    yolk.addColorStop(0, '#fff2b8');
    yolk.addColorStop(0.4, '#ffc94f');
    yolk.addColorStop(1, '#ee8f22');
    ctx.fillStyle = yolk;
    ctx.beginPath();
    ctx.arc(0, 0, grown * 0.45, 0, 7);
    ctx.fill();
    ctx.restore();
  };

  const pan = (ctx, look, now) => {
    const { x, y, radius, alpha, shown, cooked, turn, eggs, unit } = look;
    if (alpha <= 0.003) return;
    const tilt = 0.86;
    const along = [Math.cos(tilt), Math.sin(tilt)];
    const across = [-along[1], along[0]];
    const grip = (far, side) => [x + (along[0] * far + across[0] * side) * radius, y + (along[1] * far + across[1] * side) * radius];
    const solid = ease.soft(clamp(shown * 2 - 1, 0, 1));
    ctx.save();
    ctx.globalAlpha = alpha * solid;
    const handle = [grip(0.96, -0.1), grip(1.78, -0.085), grip(1.86, 0), grip(1.78, 0.085), grip(0.96, 0.1)];
    ctx.fillStyle = IRON[1];
    fillShape(ctx, handle);
    const iron = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.4, radius * 0.2, x, y, radius);
    iron.addColorStop(0, IRON[0]);
    iron.addColorStop(0.75, IRON[1]);
    iron.addColorStop(1, IRON[2]);
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 7);
    ctx.fill();
    ctx.restore();

    if (cooked > 0.003) {
      ctx.save();
      ctx.globalAlpha = alpha * clamp(cooked * 1.5, 0, 1) * 0.94;
      const sauce = ctx.createRadialGradient(x - radius * 0.2, y - radius * 0.25, radius * 0.08, x, y, radius * 0.88);
      sauce.addColorStop(0, '#d9482f');
      sauce.addColorStop(0.65, '#b32d22');
      sauce.addColorStop(1, '#7c1a19');
      ctx.fillStyle = sauce;
      ctx.beginPath();
      ctx.arc(x, y, radius * mix(0.3, 0.87, ease.out(clamp(cooked * 1.4, 0, 1))), 0, 7);
      ctx.fill();
      ctx.restore();
      const loops = 4.2 * clamp(cooked * 1.15, 0, 1);
      const steps = Math.max(8, Math.round(loops * 26));
      const swirl = Array.from({ length: steps + 1 }, (_, i) => {
        const way = (i / steps) * loops;
        const far = radius * (0.07 + 0.172 * way);
        const angle = turn + way * TURN;
        return { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far };
      });
      Mazal.ink.thread(ctx, swirl, { width: Math.max(1.1 * unit, radius * 0.021), alpha: alpha * 0.92, glow: 0.35 });
      ctx.save();
      ctx.globalAlpha = alpha;
      HERBS.forEach((herb, i) => {
        const lit = clamp(cooked * 3 - 1 - i * 0.06, 0, 1);
        if (lit <= 0) return;
        const angle = herb.way + turn * 0.5;
        const at = [x + Math.cos(angle) * herb.far * radius, y + Math.sin(angle) * herb.far * radius];
        ctx.save();
        ctx.translate(at[0], at[1]);
        ctx.rotate(herb.turn);
        ctx.fillStyle = i % 3 ? '#9fc079' : '#6f9a58';
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 0.045 * lit, radius * 0.02 * lit, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      });
      EGGS.forEach(([way, far, wide], i) => {
        const angle = way + turn * 0.22;
        egg(ctx, x + Math.cos(angle) * far * radius, y + Math.sin(angle) * far * radius, wide * radius, angle, eggs[i]);
      });
      ctx.restore();
    }

    line(ctx, unit, 0.78 * alpha);
    const rim = Array.from({ length: 65 }, (_, i) => [x + Math.cos(tilt + (i / 64) * TURN) * radius, y + Math.sin(tilt + (i / 64) * TURN) * radius]);
    strokePart(ctx, rim, clamp(shown * 1.6, 0, 1));
    strokePart(ctx, handle, clamp(shown * 2 - 1, 0, 1));
    for (let i = 0; i < 7; i++) {
      const angle = tilt + ((i + 0.5) / 7) * TURN;
      Mazal.ink.star(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, (1.7 + (i % 3) * 0.35) * unit, alpha * clamp(shown * 2 - i * 0.12, 0, 1), 'ivory');
    }
    const end = grip(1.84, 0);
    Mazal.ink.star(ctx, end[0], end[1], 2.4 * unit, alpha * clamp(shown * 2 - 1, 0, 1), 'ivory');
    if (cooked < 0.4) return;
    const warm = clamp((cooked - 0.4) / 0.6, 0, 1) * alpha;
    for (let k = 0; k < 3; k++) {
      const rise = (now / 3600 + k / 3) % 1;
      const wisp = Array.from({ length: 12 }, (_, i) => {
        const way = i / 11;
        return {
          x: x + (k - 1) * radius * 0.42 + Math.sin(way * 5 + now / 800 + k * 2) * radius * 0.1 * (0.4 + way),
          y: y - radius * (0.5 + rise * 0.8 + way * 0.55),
        };
      });
      for (const [wide, strength] of [[26, 0.022], [15, 0.034], [7, 0.045]]) Mazal.ink.ribbon(ctx, wisp, wide * unit, IVORY, strength * warm * Math.sin(rise * Math.PI));
    }
  };

  const spoon = (ctx, x, y, look) => {
    if (look.alpha <= 0.003) return;
    const { unit, radius, alpha } = look;
    const long = radius * 1.35;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(0.72);
    ctx.fillStyle = 'rgba(40,8,8,.3)';
    ctx.beginPath();
    ctx.ellipse(3 * unit, 3 * unit, radius * 0.125, radius * 0.17, 0, 0, 7);
    ctx.fill();
    const wood = ctx.createLinearGradient(-radius * 0.12, 0, radius * 0.12, 0);
    wood.addColorStop(0, '#f1cd95');
    wood.addColorStop(1, '#b47a42');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.035, -radius * 0.12);
    ctx.lineTo(-radius * 0.05, -long);
    ctx.quadraticCurveTo(0, -long - radius * 0.07, radius * 0.05, -long);
    ctx.lineTo(radius * 0.035, -radius * 0.12);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.12, radius * 0.165, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(110,60,26,.28)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.01, radius * 0.078, radius * 0.115, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  };

  Mazal.ours = { TUB, FLAVORS, plane, heartTo, tubInside, tub, scoop, scoopSpot, wrap, lastSpoon, pan, spoon };
})();
