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

  const CONE = 2.9;
  const RIM = 0.94;
  const STEP = 1.14;
  const FLAVORS = [
    ['#fffaf0', '#fbe6bf', '#d9b27c'],
    ['#ffe3dc', '#ffaea2', '#cf6f6c'],
    ['#f3f7dc', '#cfe0ae', '#8ea874'],
    ['#fff0cf', '#f8c578', '#cf8a43'],
    ['#dcb59a', '#96634a', '#5b3427'],
  ];

  const scoop = (ctx, x, y, radius, flavor, alpha, squash) => {
    const [light, body, shade] = FLAVORS[flavor % FLAVORS.length];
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
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.lineWidth = radius * 0.07;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.8, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
    ctx.restore();
  };

  const cone = (ctx, look) => {
    const { x, y, radius, alpha, shown, eaten, unit } = look;
    if (alpha <= 0.003) return;
    const top = y - CONE * radius * (1 - eaten);
    const wide = RIM * radius * (1 - eaten);
    const outline = [[x, y], [x - wide, top], [x + wide, top], [x, y]];
    const baked = ease.soft(clamp(shown * 2 - 0.9, 0, 1));
    if (baked > 0) {
      ctx.save();
      ctx.globalAlpha = alpha * baked;
      const paint = ctx.createLinearGradient(x - wide, 0, x + wide, 0);
      paint.addColorStop(0, '#f3c588');
      paint.addColorStop(0.45, '#dd9a55');
      paint.addColorStop(1, '#a4622f');
      ctx.fillStyle = paint;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - wide, top);
      const crumbs = eaten > 0.01 ? 0.12 * radius : 0;
      for (let i = 1; i <= 5; i++) ctx.lineTo(mix(x - wide, x + wide, i / 5), top + (i % 2 ? crumbs : -crumbs * 0.4) * (i < 5 ? 1 : 0));
      ctx.closePath();
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = 'rgba(112,58,24,.42)';
      ctx.lineWidth = radius * 0.055;
      ctx.beginPath();
      for (let i = -7; i <= 7; i++) {
        const from = x + i * radius * 0.36;
        ctx.moveTo(from - radius * 1.4, y - CONE * radius);
        ctx.lineTo(from + radius * 1.4, y);
        ctx.moveTo(from + radius * 1.4, y - CONE * radius);
        ctx.lineTo(from - radius * 1.4, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    line(ctx, unit, 0.72 * alpha * (1 - baked * 0.75));
    strokePart(ctx, outline, shown);
    if (eaten > 0.01) return;
    for (const [px, py] of outline.slice(0, 3)) Mazal.ink.star(ctx, px, py, 1.9 * unit, alpha * clamp(shown * 2, 0, 1) * (1 - baked * 0.6), 'ivory');
  };

  const scoopSpot = (look, i, lean) => ({
    x: look.x + lean * (i + 0.4) ** 1.7 * look.radius,
    y: look.y - look.radius * (CONE + 0.32 + i * STEP),
  });

  const wrap = (ctx, look, share) => {
    const wide = RIM * look.radius * 1.06;
    const top = look.y - CONE * look.radius;
    const band = [0.24, 0.42].map(down => {
      const half = wide * (1 - down / CONE);
      const height = top + down * look.radius;
      return Mazal.ink.sagging({ x: look.x - half, y: height }, { x: look.x + half, y: height }, look.radius * 0.1);
    });
    for (const points of band) Mazal.ink.thread(ctx, points.slice(0, Math.max(2, Math.ceil(points.length * share))), { width: 2.2 * look.unit, alpha: look.alpha * share, glow: 0.7 });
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

  Mazal.ours = { CONE, plane, heartTo, cone, scoop, scoopSpot, wrap, pan, spoon };
})();
