(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const TURN = Math.PI * 2;
  const HORIZON = 0.62;
  const RISE = 211.4;
  const DOWNBEAT = 212.72;
  const HOPS = [26, 52, 0];
  const LEAP = 104;
  const ROOM = 0.112;
  const ABOVE = 178;
  const HEAD_ROOM = 0.19;

  const babyBody = ctx => {
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const way = (i / 80) * TURN;
      const far = 0.86 + 0.15 * Math.cos(5 * (way + Math.PI / 2));
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(way) * far, Math.sin(way) * far);
    }
    ctx.closePath();
  };

  const baby = (ctx, look) => {
    const { x, y, size, turn, squash, joy, shout, dummy, point, now } = look;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(size * (1 + squash * 0.6), size * (1 - squash));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const side of [-1, 1]) {
      const raised = Math.max(shout, point);
      const lift = side > 0 ? mix(0.25, mix(-1.05, -1.2, point), raised) : mix(0.25, -0.5, joy);
      const wave = Math.sin(now / 90 + side) * 0.12 * joy * (1 - raised);
      const hand = { x: side * mix(mix(1, side > 0 ? 0.92 : 1.02, joy), 0.62, side > 0 ? point : 0), y: 0.05 + lift + wave };
      ctx.strokeStyle = '#eba36d';
      ctx.lineWidth = 0.36;
      ctx.beginPath();
      ctx.moveTo(side * 0.6, -0.05);
      ctx.quadraticCurveTo(side * 0.95, 0.02, hand.x, hand.y);
      ctx.stroke();
      ctx.strokeStyle = '#ffd59c';
      ctx.lineWidth = 0.29;
      ctx.stroke();
      if (side < 0 || raised < 0.05) continue;
      ctx.lineWidth = 0.13;
      ctx.beginPath();
      ctx.moveTo(hand.x, hand.y - 0.08);
      ctx.lineTo(hand.x + mix(0.05, -0.1, point), hand.y - 0.08 - 0.28 * raised);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(0.03, 0.045);
    babyBody(ctx);
    ctx.fillStyle = '#d98f5e';
    ctx.fill();
    ctx.restore();
    babyBody(ctx);
    const skin = ctx.createRadialGradient(-0.22, -0.3, 0.05, 0, 0, 1.05);
    skin.addColorStop(0, '#fff6e0');
    skin.addColorStop(0.5, '#ffe0ab');
    skin.addColorStop(1, '#fbbf83');
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.save();
    babyBody(ctx);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-1, 0.5);
    ctx.quadraticCurveTo(0, 0.68, 1, 0.5);
    ctx.lineTo(1, 1.2);
    ctx.lineTo(-1, 1.2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,170,196,.6)';
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.moveTo(-1, 0.5);
    ctx.quadraticCurveTo(0, 0.68, 1, 0.5);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#b9743f';
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    ctx.moveTo(0.02, -0.92);
    ctx.bezierCurveTo(-0.12, -1.2, 0.26, -1.32, 0.24, -1.1);
    ctx.bezierCurveTo(0.23, -0.98, 0.08, -1.02, 0.12, -1.12);
    ctx.stroke();

    ctx.fillStyle = 'rgba(240,112,104,.42)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 0.48, 0.13, 0.15, 0.1, 0, 0, 7);
      ctx.fill();
    }
    const blink = Math.sin(now / 1500) > 0.985 && shout < 0.1 ? 0.12 : 1;
    for (const side of [-1, 1]) {
      const at = { x: side * 0.27, y: -0.1 - 0.03 * joy - 0.05 * point };
      if (shout > 0.5) {
        ctx.strokeStyle = '#4a2c2a';
        ctx.lineWidth = 0.065;
        ctx.beginPath();
        ctx.moveTo(at.x - 0.11 * side, at.y - 0.09);
        ctx.lineTo(at.x + 0.08 * -side, at.y);
        ctx.lineTo(at.x + 0.12 * side, at.y + 0.02);
        ctx.moveTo(at.x + 0.12 * side, at.y - 0.09);
        ctx.lineTo(at.x - 0.07 * side, at.y - 0.01);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#3f2628';
      ctx.beginPath();
      ctx.ellipse(at.x, at.y, 0.105, 0.14 * blink, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(at.x - 0.03 * (1 - point), at.y - mix(0.055, 0.075, point) * blink, 0.043, 0, 7);
      ctx.arc(at.x + 0.04, at.y + 0.05 * blink, 0.02, 0, 7);
      ctx.fill();
    }

    const open = Math.max(shout, joy * 0.42);
    if (dummy < 0.98) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0.22 + open * 0.05, mix(0.1, 0.27, open), mix(0.05, 0.27, open), 0, 0, 7);
      ctx.fillStyle = '#8c2437';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#ff8b93';
      ctx.beginPath();
      ctx.ellipse(0, 0.22 + open * 0.27, 0.19, 0.12, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (const at of [-0.075, 0.01]) ctx.fillRect(at, 0.17 - open * 0.23, 0.07, 0.1);
      ctx.restore();
    }
    if (dummy > 0.02) {
      const away = 1 - dummy;
      ctx.save();
      ctx.translate(away * 1.2, 0.22 + away * away * 3.4 - away * 0.9);
      ctx.rotate(away * 5);
      ctx.globalAlpha = clamp(dummy * 3, 0, 1);
      ctx.fillStyle = '#6fc3d8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.21, 0.145, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#f4f7fb';
      ctx.lineWidth = 0.055;
      ctx.beginPath();
      ctx.arc(0, 0.09, 0.105, 0, 7);
      ctx.stroke();
      ctx.fillStyle = '#ff9aa8';
      ctx.beginPath();
      ctx.arc(0, 0, 0.065, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  const tinyOne = (ctx, { x, y, size, alpha, now }) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(Math.sin(now / 1100) * 0.09);
    ctx.scale(size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    babyBody(ctx);
    ctx.strokeStyle = '#f0a765';
    ctx.lineWidth = 0.2;
    ctx.stroke();
    const skin = ctx.createRadialGradient(-0.2, -0.28, 0.05, 0, 0, 1.05);
    skin.addColorStop(0, '#fffaf0');
    skin.addColorStop(0.5, '#ffe6b4');
    skin.addColorStop(1, '#ffc97f');
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.fillStyle = 'rgba(244,132,120,.45)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 0.46, 0.16, 0.15, 0.1, 0, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#6b4238';
    ctx.lineWidth = 0.085;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * 0.28, -0.1, 0.13, Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0.12, 0.11, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.restore();
  };

  const createSwing = film => {
    const { ink, size, stage } = film;
    const look = { drawn: 0, alpha: 1, drop: 0, jump: 0, sag: 0, joy: 0, shout: 0, dummy: 1, big: 1, leave: 0, cheer: 0, point: 0, tiny: 0, tie: 0, away: 0 };
    let bounced = -9999;
    const line = () => size.height * (size.wide ? 0.7 : 0.69) + look.leave * size.height * 0.5;
    const half = () => Math.min(size.width * 0.36, 178 * size.unit);
    const dip = now => {
      const age = (now - bounced) / 1000;
      return (18 + 16 * Math.exp(-age * 3.4) * Math.cos(age * 15) + look.sag * 34) * size.unit * Math.min(1, look.drop * 1.2);
    };
    const his = () => 57 * size.unit * look.big;
    const seat = now => ({
      x: size.width / 2,
      y: line() + dip(now) - his() * 0.86 - look.jump * size.unit - (1 - ease.in(clamp(look.drop, 0, 1))) * size.height * 0.75,
    });
    const hope = now => ({
      x: size.width / 2 + Math.sin(now / 1900) * 3 * size.unit,
      y: size.height * (size.wide ? 0.7 : 0.69) - Math.min(ABOVE * size.unit, size.height * HEAD_ROOM) + Math.sin(now / 1400) * 3 * size.unit - look.away * size.height * 0.16,
    });
    const paintHope = (ctx, now) => {
      const shown = look.tiny * (1 - look.away);
      if (shown <= 0.003) return;
      const u = size.unit;
      const at = hope(now);
      for (const side of [-1, 1]) {
        const hand = { x: size.width / 2 + side * (half() - 17 * u), y: line() - 38 * u };
        const cord = Mazal.ink.sagging(hand, { x: at.x + side * 11 * u, y: at.y + 10 * u }, 15 * u);
        const drawn = cord.slice(0, Math.max(2, Math.ceil(cord.length * look.tie)));
        if (look.tie > 0.003) Mazal.ink.thread(ctx, drawn, { width: 1.8 * u, alpha: clamp(1 - look.away * 3, 0, 1), glow: 0 });
      }
      const breath = 1 + Math.sin(now / 900) * 0.045;
      Mazal.ink.glow(ctx, 'ivory', at.x, at.y, 72 * u * breath * ease.back(look.tiny), 0.9 * shown);
      tinyOne(ctx, { ...at, size: 19 * u * breath * ease.back(look.tiny), alpha: shown, now });
    };
    const remove = ink.add(24, (ctx, dt, now) => {
      if (look.alpha <= 0.003 || look.drawn <= 0.003) return;
      const u = size.unit;
      const y = line();
      const middle = size.width / 2;
      const low = y + (look.jump > 4 ? 6 * u : dip(now));
      const spots = [{ x: -30, y: y - 34 * u }, { x: middle - half(), y: y + 6 * u }, { x: middle, y: low }, { x: middle + half(), y: y + 6 * u }, { x: size.width + 30, y: y - 34 * u }];
      const rope = [];
      for (let i = 0; i < 4; i++) {
        for (let k = i ? 1 : 0; k <= 14; k++) {
          const x = k / 14;
          const soft = i === 1 || i === 2 ? ease.soft(x) : x;
          rope.push({ x: mix(spots[i].x, spots[i + 1].x, x), y: mix(spots[i].y, spots[i + 1].y, soft) + (i === 0 || i === 3 ? Math.sin(Math.PI * x) * 14 * u : 0) });
        }
      }
      Mazal.ink.thread(ctx, rope.slice(0, Math.max(2, Math.ceil(rope.length * look.drawn))), { width: 3.4 * u, alpha: look.alpha, glow: 0.6 });
      const settle = ease.back(clamp(look.drawn * 3 - 2, 0, 1));
      const clap = look.cheer * Math.abs(Math.sin(now / 130)) * 7 * u;
      if (settle > 0.01) {
        Mazal.coast.starling(ctx, { x: middle - half(), y: y - 18 * u - clap, size: 30 * u * settle, who: 'him', turn: 0.16 + Math.sin(now / 520) * 0.05, open: true, wave: 0.15 + look.cheer * 0.5 * Math.abs(Math.sin(now / 130)), sad: 0 });
        Mazal.coast.starling(ctx, { x: middle + half(), y: y - 18 * u - clap, size: 31 * u * settle, who: 'her', turn: -0.16 + Math.sin(now / 560) * 0.05, open: look.cheer < 0.5, wave: 0.2 + look.cheer * 0.5 * Math.abs(Math.sin(now / 140)), sad: 0 });
      }
      paintHope(ctx, now);
      if (look.drop <= 0.003) return;
      const at = seat(now);
      const age = (now - bounced) / 1000;
      if (look.shout > 0.05) Mazal.ink.glow(ctx, 'warm', at.x, at.y, 190 * u * look.shout, 0.75 * look.shout * look.alpha);
      baby(ctx, {
        x: at.x + (look.shout > 0.5 && !stage.calm ? Math.sin(now / 26) * 1.6 * u : 0), y: at.y, size: his(),
        turn: Math.sin(now / 640) * 0.06 * (1 - look.shout), squash: look.jump > 4 ? -0.06 : 0.16 * Math.exp(-age * 4) * Math.cos(age * 16),
        joy: look.joy, shout: look.shout, dummy: look.dummy, point: look.point, now,
      });
    });
    return { look, seat: () => seat(stage.clock.now), boing: () => (bounced = stage.clock.now), remove };
  };

  const askHim = (film, scope, swing, label, patience) => scope.task(finish => {
    const { touch, size } = film;
    const inner = film.stage.openScope();
    const go = () => {
      inner.close();
      finish();
    };
    let held = 0;
    inner.defer(touch.on('lift', (state, event) => {
      if (event.type === 'pointerup' && film.distance(state, swing.seat()) < 170 * size.unit) go();
    }));
    inner.each(dt => {
      held = touch.state.down ? held + dt : 0;
      if (held > 1300) go();
    });
    const follow = film.handle(inner, label, go);
    inner.each(() => follow(swing.seat()));
    film.guide(inner, patience, swing.seat);
    film.offer(inner, 13000, go);
    return inner.close;
  });

  const hop = async (scope, swing, high) => {
    const { look } = swing;
    await scope.to(look, { sag: 1 }, 150, ease.out);
    look.sag = 0;
    await scope.to(look, { jump: high }, 230, ease.out);
    await scope.to(look, { jump: 0 }, 230, ease.in);
    swing.boing();
  };

  scenes.nephew = {
    stand: film => {
      film.settle(film.view.open(1.7, 50));
      Object.assign(film.sky.look, { limit: 5.6, milky: 0.75 });
    },
    play: async (film, scope) => {
      const { sky, song, sound, spot, dust, size, text } = film;
      const words = text.nephew;
      const swing = createSwing(film);
      scope.defer(swing.remove);
      const { look } = swing;
      Object.assign(sky.dawn, { alpha: 0, t: 0.1, horizon: HORIZON, sunX: 0.5 });
      sound.pluck();
      scope.to(look, { drawn: 1 }, 1700, ease.inOut);
      let line = film.say(scope, words.open, 'line', spot.high);
      await scope.wait(1300);
      await scope.to(look, { drop: 1 }, 620, ease.linear);
      swing.boing();
      sound.squeeze();
      film.buzz(18);
      await scope.wait(1500);
      const hint = film.say(scope, words.tap, 'hint', spot.hint);

      for (const [i, ask] of words.asks.entries()) {
        await askHim(film, scope, swing, words.tap, i ? 2600 : 1300);
        line.leave();
        if (i === 1) hint.leave();
        line = film.say(scope, ask, 'line', spot.high);
        sound.star(2 + i * 2);
        film.buzz(10 + i * 5);
        scope.to(sky.dawn, { alpha: (i + 1) / 3, t: mix(0.14, 0.42, i / 2) }, 1300, ease.soft);
        scope.to(sky.look, { stars: 1 - (i + 1) * 0.24, milky: 0.5 - i * 0.25 }, 1300, ease.soft);
        scope.to(look, { joy: [0.45, 0.85, 1][i], cheer: [0.4, 0.8, 1][i] }, 500, ease.soft);
        if (i === 0) scope.to(look, { dummy: 0 }, 800, ease.linear);
        if (i === words.asks.length - 1) break;
        await scope.wait(420);
        for (let k = 0; k <= i; k++) {
          sound.squeeze();
          await hop(scope, swing, HOPS[i]);
        }
      }
      hint.leave();

      song.enter(RISE, 0.5);
      await scope.wait(500);
      scope.to(look, { sag: 1.5, big: 0.93 }, 800, ease.soft);
      const clearing = film.branch(scope, async quiet => {
        await quiet.wait(620);
        line.makeWay();
      });
      await song.reaches(scope, DOWNBEAT, 1500);
      clearing.close();
      line.makeWay();
      look.sag = 0;
      sound.sunrise();
      sound.bloom();
      sound.star(8);
      film.buzz([60, 90, 140]);
      scope.to(look, { shout: 1 }, 130, ease.out);
      scope.to(look, { big: 1.32 }, 300, ease.back);
      scope.to(look, { jump: Math.min(LEAP, (size.height / size.unit) * ROOM) }, 340, ease.out);
      const shout = film.say(scope, words.shout, 'shout', spot.high);
      scope.to(sky.look, { stars: 0, milky: 0 }, 900, ease.soft);
      scope.to(sky.dawn, { t: 0.72 }, 1500, ease.out);
      const at = swing.seat();
      dust.burst(at.x, at.y, 34, 300 * size.unit, 'warm');
      await scope.wait(230);
      sound.star(9);
      film.setTone('morning');
      await scope.wait(1900);
      await scope.to(look, { jump: 0 }, 300, ease.in);
      swing.boing();
      sound.squeeze();
      film.buzz(18);
      scope.to(look, { shout: 0, big: 1, joy: 0.7 }, 260, ease.soft);
      await scope.wait(900);
      shout.leave();
      await scope.wait(500);
      scope.to(sky.dawn, { t: 1 }, 5200, ease.inOut);
      await film.read(scope, words.woke, 'line', spot.high, 900);
      look.cheer = 0;
      scope.to(look, { joy: 0.35 }, 500, ease.soft);
      await scope.to(look, { point: 1 }, 520, ease.soft);
      sound.star(6);
      film.buzz(9);
      await scope.to(look, { tiny: 1 }, 900, ease.out);
      const hoping = film.say(scope, words.hope, 'hand', spot.high);
      await scope.to(look, { tie: 1 }, 1300, ease.inOut);
      sound.heartbeat(0.55);
      film.buzz([24, 270, 28]);
      await scope.wait(2700);
      hoping.leave();
      scope.to(look, { point: 0 }, 500, ease.soft);
      scope.to(look, { away: 1 }, 1300, ease.in);
      await scope.wait(300);
      film.settle(film.view.word());
      await scope.to(look, { leave: 1 }, 1100, ease.in);
      swing.remove();
    },
  };
})();
