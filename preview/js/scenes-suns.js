(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const THOUSAND = 1000;
  const DOUBLINGS = Math.log2(THOUSAND);
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const SETTLE = 0.6;
  const HOLD = 5200;
  const ALONE = 0.72;
  const BEAT = 1500;
  const TURN = Math.PI * 2;
  const HEARTY = 1.13;
  const RIM = 130;
  const INSET = 0.955;

  const sunSprite = (core, warm, edge, halo) => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 128;
    const ctx = sprite.getContext('2d');
    const paint = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    paint.addColorStop(0, `rgba(${core},1)`);
    paint.addColorStop(0.2, `rgba(${core},1)`);
    paint.addColorStop(0.33, `rgba(${warm},1)`);
    paint.addColorStop(0.39, `rgba(${warm},${halo * 0.9})`);
    paint.addColorStop(0.55, `rgba(${edge},${halo * 0.4})`);
    paint.addColorStop(0.78, `rgba(${edge},${halo * 0.1})`);
    paint.addColorStop(1, `rgba(${edge},0)`);
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, 128, 128);
    return sprite;
  };

  const raysSprite = () => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 512;
    const ctx = sprite.getContext('2d');
    const roll = Mazal.coast.dice(17);
    ctx.translate(256, 256);
    for (let i = 0; i < 26; i++) {
      const way = (i / 26) * TURN + (roll() - 0.5) * 0.14;
      const long = 150 + roll() * 104;
      const power = 0.1 + roll() * 0.13;
      ctx.save();
      ctx.rotate(way);
      const paint = ctx.createLinearGradient(0, 0, long, 0);
      paint.addColorStop(0, 'rgba(255,190,110,0)');
      paint.addColorStop(0.3, `rgba(255,190,110,${power})`);
      paint.addColorStop(1, 'rgba(255,120,70,0)');
      ctx.fillStyle = paint;
      for (const share of [1, 0.6, 0.3]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(long, -long * 0.085 * share);
        ctx.lineTo(long, long * 0.085 * share);
        ctx.fill();
      }
      ctx.restore();
    }
    return sprite;
  };

  const heartSlots = () => {
    const outline = Mazal.ours.heartTo(1, point => point);
    const within = (x, y) => {
      let inside = false;
      outline.forEach((from, i) => {
        const to = outline[(i + 1) % outline.length];
        if (from.y > y !== to.y > y && x < ((to.x - from.x) * (y - from.y)) / (to.y - from.y) + from.x) inside = !inside;
      });
      return inside;
    };
    const slotAt = (x, y) => ({ x, y, way: (Math.atan2(y, x) + TURN) % TURN, far: Math.hypot(x, y) });
    const rim = Array.from({ length: RIM }, (_, i) => {
      const { x, y } = Mazal.ours.heartTo((i + 0.5) / RIM, point => point).at(-1);
      return slotAt(x, y);
    });
    const fill = step => {
      const found = [];
      for (let k = 0; found.length <= THOUSAND && step * Math.sqrt(k) < 1.7; k++) {
        const far = step * Math.sqrt(k + 0.5);
        const [x, y] = [Math.cos(k * GOLDEN_ANGLE) * far, Math.sin(k * GOLDEN_ANGLE) * far];
        if (within(x / INSET, y / INSET)) found.push(slotAt(x, y));
      }
      return found;
    };
    let [tight, loose] = [0.01, 0.08];
    for (let i = 0; i < 16; i++) {
      const step = (tight + loose) / 2;
      if (fill(step).length >= THOUSAND - RIM) tight = step;
      else loose = step;
    }
    return { slots: [...rim, ...fill(tight).slice(0, THOUSAND - RIM)], step: tight };
  };

  const pairUp = (suns, slots) => {
    const ring = 25;
    const deal = (items, way, far) => {
      const sorted = [...items].sort((a, b) => way(a) - way(b));
      return Array.from({ length: Math.ceil(sorted.length / ring) }, (_, i) => sorted.slice(i * ring, (i + 1) * ring).sort((a, b) => far(a) - far(b))).flat();
    };
    const from = deal(suns, sun => sun.way, sun => sun.share);
    const to = deal(slots, slot => slot.way, slot => slot.far);
    from.forEach((sun, i) => (sun.slot = to[i]));
  };

  const createSuns = film => {
    const { ink, size, stage } = film;
    const look = { alpha: 0, power: 0, heart: 0, close: 0, heat: 0, count: 0 };
    const few = sunSprite('255,251,232', '255,216,124', '255,160,64', 0.6);
    const crowd = [
      sunSprite('255,246,206', '255,196,84', '255,132,44', 0.34),
      sunSprite('255,234,170', '255,170,60', '255,110,40', 0.34),
      sunSprite('255,214,138', '255,138,50', '250,84,40', 0.34),
      sunSprite('255,184,116', '246,96,52', '226,58,48', 0.34),
    ];
    const rays = raysSprite();
    const roll = Mazal.coast.dice(1001);
    const suns = Array.from({ length: THOUSAND }, (_, i) => {
      const way = i * GOLDEN_ANGLE;
      const share = Math.sqrt((i + 0.5) / THOUSAND);
      return {
        x: Math.cos(way),
        y: Math.sin(way),
        way: ((way % TURN) + TURN) % TURN,
        share,
        parent: i ? i - 2 ** Math.floor(Math.log2(i)) : 0,
        born: Math.log2(i + 1),
        beat: roll() * TURN,
        size: 0.82 + roll() * 0.4,
        tone: clamp(Math.floor(share * 3.1 + roll() * 1.1), 0, 3),
      };
    });
    const { slots, step } = heartSlots();
    pairUp(suns, slots);
    const spots = suns.map(() => ({ x: 0, y: 0 }));
    let struck = -9999;

    const middle = () => ({ x: size.width / 2, y: size.height * (size.wide ? 0.64 : 0.635) });
    const full = () => Math.min(size.width * 0.44, size.height * 0.238);
    const strike = () => (struck = stage.clock.now);

    const remove = ink.add(22, (ctx, dt, now) => {
      if (look.alpha <= 0.003) return;
      const u = size.unit;
      const center = middle();
      const power = clamp(look.power, 0, 1) * (DOUBLINGS + SETTLE);
      const count = Math.min(THOUSAND, 2 ** power);
      const reach = Math.min(full(), 42 * u * Math.sqrt(count)) * (1 - look.close);
      const near = Math.min(33 * u, reach * 0.77 * mix(1 / Math.sqrt(count), step * HEARTY, look.heart));
      const wave = (now - struck) / 620;
      const calm = stage.calm ? 0 : 1;

      const haze = Math.max(size.height * 0.62, size.width * 0.6);
      const heat = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, haze);
      heat.addColorStop(0, `rgba(255,120,58,${0.46 * look.heat * look.alpha})`);
      heat.addColorStop(0.35, `rgba(196,52,58,${0.36 * look.heat * look.alpha})`);
      heat.addColorStop(0.75, `rgba(96,24,66,${0.24 * look.heat * look.alpha})`);
      heat.addColorStop(1, 'rgba(60,14,50,0)');
      ctx.fillStyle = heat;
      ctx.fillRect(0, 0, size.width, size.height);

      ctx.globalCompositeOperation = 'lighter';
      const spread = (reach * 2.1 + 70 * u) * (1 + 0.03 * Math.sin(now / 900) * calm);
      for (const [spin, strength] of [[now / 21000, 0.62], [-now / 30000, 0.4]]) {
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(spin * calm);
        ctx.globalAlpha = look.alpha * strength * (0.35 + 0.65 * look.heat);
        ctx.drawImage(rays, -spread, -spread, spread * 2, spread * 2);
        ctx.restore();
      }

      for (let i = 0; i < Math.ceil(count); i++) {
        const sun = suns[i];
        const grown = i ? ease.out(clamp((power - sun.born) * 1.7, 0, 1)) : 1;
        if (grown <= 0) continue;
        const share = Math.sqrt((i + (count < 1.5 ? 0 : 0.5)) / count);
        const shimmer = calm * Math.min(2.6 * u, near * 0.4);
        const from = spots[sun.parent];
        const slotX = reach * mix(sun.x * share, sun.slot.x * HEARTY, look.heart) + Math.sin(now / 700 + sun.beat) * shimmer * 0.5;
        const slotY = reach * mix(sun.y * share, sun.slot.y * HEARTY, look.heart) + Math.cos(now / 830 + sun.beat) * shimmer * 0.5;
        const spot = spots[i];
        spot.x = i ? mix(from.x, slotX, grown) : slotX * clamp(power, 0, 1);
        spot.y = i ? mix(from.y, slotY, grown) : slotY * clamp(power, 0, 1);
        const lift = wave > 0 && wave < 1.6 ? Math.exp(-((share - wave) ** 2) / 0.018) : 0;
        const flicker = 0.93 + 0.07 * Math.sin(now / 260 + sun.beat * 3) * calm;
        const radius = near * sun.size * grown * flicker * (1 + lift * 0.6) * 2.75;
        ctx.globalAlpha = look.alpha;
        ctx.drawImage(near > 11 * u ? few : crowd[sun.tone], center.x + spot.x - radius, center.y + spot.y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (look.close > 0.01) Mazal.ink.glow(ctx, 'ivory', center.x, center.y, mix(40, 330, look.close) * u, look.alpha * look.close);

      if (look.count > 0.003) {
        ctx.font = `400 ${21 * u}px "Frank Ruhl Libre", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'ltr';
        ctx.fillStyle = `rgba(255,236,200,${0.86 * look.count})`;
        ctx.fillText(Math.floor(count + 0.001).toLocaleString('en-US'), center.x, size.height * film.spot.hint.y + 12 * u);
      }
    });
    return { look, middle, strike, remove };
  };

  const light = (film, scope, sky, label) => scope.task(finish => {
    const { touch, sound } = film;
    const { look } = sky;
    const inner = film.stage.openScope();
    let alone = false;
    let hum = null;
    let doubled = 0;
    const quiet = () => {
      if (hum) hum.release();
      hum = null;
    };
    inner.defer(quiet);
    inner.defer(touch.on('lift', quiet));
    inner.each(dt => {
      const going = touch.state.down || alone || look.power > ALONE;
      if (!going) return;
      hum = hum || sound.gather(look.power);
      hum.set(look.power);
      look.power = Math.min(1, look.power + dt / HOLD);
      look.heat = Math.max(look.heat, look.power);
      look.count = mix(1, look.count, Math.exp(-dt / 200));
      const goal = Math.floor(look.power * DOUBLINGS);
      if (goal > doubled) {
        doubled = goal;
        sound.star(Math.min(11, 1 + goal));
        film.buzz(6 + goal * 2);
      }
      if (look.power < 1) return;
      inner.close();
      finish();
    });
    const goAlone = () => (alone = true);
    const follow = film.handle(inner, label, goAlone);
    inner.each(() => follow(sky.middle()));
    film.guide(inner, 1300, sky.middle);
    film.offer(inner, 14000, goAlone);
    return inner.close;
  });

  const beating = (film, scope, suns) => film.branch(scope, async heart => {
    for (;;) {
      suns.strike();
      film.sound.heartbeat(0.7);
      film.buzz([24, 250, 28]);
      await heart.wait(BEAT);
    }
  });

  scenes.suns = {
    stand: film => {
      Mazal.morningStand(film);
      Object.assign(film.sky.dawn, { t: 0.48, horizon: 1.3 });
      film.sky.look.stars = 0.5;
      film.setTone('night');
    },
    play: async (film, scope) => {
      const { sky, sound, spot, dust, size, text } = film;
      const suns = createSuns(film);
      scope.defer(suns.remove);
      const { look } = suns;
      const opening = film.say(scope, text.suns.set, 'line', spot.high);
      await scope.wait(1500);
      sound.star(0);
      await scope.to(look, { alpha: 1 }, 1500, ease.soft);
      await scope.wait(500);
      const hint = film.say(scope, text.suns.hold, 'hint', spot.hint);
      const setOff = film.branch(scope, async start => {
        while (look.power < 0.02) await start.wait(50);
        hint.leave();
        opening.leave();
      });
      await light(film, scope, suns, text.suns.hold);
      setOff.close();
      hint.leave();
      opening.leave();

      const center = suns.middle();
      sound.sunrise();
      sound.bloom();
      suns.strike();
      film.buzz([30, 40, 30, 40, 90]);
      dust.burst(center.x, center.y, 46, 420 * size.unit, 'warm');
      scope.to(look, { heat: 1 }, 800, ease.soft);
      await scope.wait(900);
      const love = film.say(scope, text.suns.love, 'blaze', spot.high);
      await scope.wait(1500);
      scope.to(look, { count: 0 }, 900, ease.soft);
      const pulse = beating(film, scope, suns);
      await scope.wait(1300);
      await scope.to(look, { heart: 1 }, 2600, ease.inOut);
      await scope.wait(5200);
      love.leave();
      pulse.close();
      scope.to(sky.look, { stars: 0 }, 2200, ease.soft);
      scope.to(sky.dawn, { t: 1 }, 3400, ease.inOut);
      scope.to(look, { heat: 0 }, 2600, ease.soft);
      await scope.to(look, { close: 1 }, 1900, ease.inOut);
      film.setTone('morning');
      await scope.to(look, { alpha: 0 }, 1500, ease.soft);
      suns.remove();
    },
  };
})();
