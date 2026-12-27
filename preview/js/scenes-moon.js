(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const BOAT = Math.PI / 2;
  const CRESCENT = 0.07;
  const PHASES = [CRESCENT, 0.17, 0.27, 0.38, 0.5];
  const KNOTS = [0.7, 0.5, 0.3, 0.1];
  const START = 0.84;
  const READING_PAUSE = 4000;
  const GLIDE = 130;
  const TRAIL = 500;
  const KISS_TIME = 11500;
  const SECOND_BEAT = 300;
  const LAST_BEAT = 0.95;
  const BRIDGE = 156.864;
  const SWELL = 208.694;
  const LAST_NOTE = 205.4;

  const moonRadius = size => 86 * size.unit;

  const createBeadThread = film => {
    const { ink, size, stage } = film;
    const line = { drawn: 0, alpha: 1, bead: START, press: 0, tied: [0, 0, 0, 0], shake: 0, since: 0 };
    const height = () => size.height * (size.wide ? 0.83 : 0.8);
    const at = x => {
      const age = (stage.clock.now - line.since) / 1000;
      const ripple = line.shake * Math.sin(age * 30 - Math.abs(x - line.bead) * 26) * Math.exp(-age * 3 - Math.abs(x - line.bead) * 4);
      return { x: x * size.width, y: height() + Math.sin(Math.PI * x) * 15 * size.unit + ripple * size.unit };
    };

    const drawBead = (ctx, now) => {
      const place = at(line.bead);
      const radius = (12.5 + line.press * 2.5) * size.unit;
      const ready = 0.5 + 0.5 * Math.sin(now / 520);
      Mazal.ink.glow(ctx, 'ivory', place.x, place.y, radius * (3.4 + ready * 0.5), 0.5 * line.alpha);
      Mazal.ink.pearl(ctx, place.x, place.y, radius, line.alpha);
    };

    const remove = ink.add(20, (ctx, dt, now) => {
      if (line.drawn <= 0.003 || line.alpha <= 0.003) return;
      const count = 48;
      const points = [];
      for (let i = 0; i <= count; i++) points.push(at(1.04 - (i / count) * 1.08 * line.drawn));
      Mazal.ink.thread(ctx, points, { width: 2.7 * size.unit, alpha: line.alpha, glow: 0.9 });
      KNOTS.forEach((x, i) => {
        const shown = clamp((line.drawn - (1 - x)) * 8, 0, 1);
        const place = at(x);
        const reached = line.tied[i];
        if (reached > 0) Mazal.ink.glow(ctx, 'warm', place.x, place.y, 30 * size.unit, reached * 0.7 * line.alpha);
        Mazal.ink.knot(ctx, place.x, place.y, (5.4 + reached * 1.2) * size.unit, shown * line.alpha);
      });
      if (line.drawn > 0.19) drawBead(ctx, now);
    });

    return { line, at, height, remove };
  };

  const slideTo = (film, scope, rail, k, pause) => scope.task(finish => {
    const { touch, size, text, sky } = film;
    const { line } = rail;
    const inner = film.stage.openScope();
    const from = line.bead;
    const goal = KNOTS[k];
    const resting = { x: touch.state.x, y: touch.state.y };
    let held = false;
    let offset = 0;

    const arrive = () => {
      line.bead = goal;
      line.press = 0;
      inner.close();
      finish();
    };
    const follow = state => {
      line.bead = clamp(state.x / size.width - offset, goal, Math.min(START, from + 0.03));
      const way = clamp((from - line.bead) / (from - goal), 0, 1);
      sky.moon.phase = mix(PHASES[k], PHASES[k + 1], way);
      if (line.bead - goal < 0.018) arrive();
    };
    const grab = state => {
      if (Math.abs(state.y - rail.height()) > 95 * size.unit) return;
      held = true;
      offset = state.x / size.width - line.bead;
      line.press = 1;
      film.buzz(6);
    };

    const reaches = state => Math.abs(state.x - line.bead * size.width) < 75 * size.unit;
    const stirs = state => film.distance(state, resting) > 12 * size.unit;
    const carryOn = () => {
      if (touch.state.down && !held) grab(touch.state);
    };
    if (reaches(touch.state)) carryOn();
    else inner.wait(pause).then(carryOn, () => {});
    inner.defer(touch.on('press', grab));
    inner.defer(touch.on('move', state => {
      if (!held && (reaches(state) || stirs(state))) grab(state);
    }));
    inner.defer(touch.on('lift', () => {
      held = false;
      line.press = 0;
    }));
    inner.each(dt => {
      if (!held) return;
      offset *= Math.exp(-dt / GLIDE);
      follow(touch.state);
    });
    const slideAlone = async () => {
      const auto = film.stage.openScope();
      inner.defer(auto.close);
      const phase = sky.moon.phase;
      await auto.tween(700, ease.inOut, x => {
        line.bead = mix(from, goal, x);
        sky.moon.phase = mix(phase, PHASES[k + 1], x);
      });
      arrive();
    };
    const place = film.handle(inner, text.bead, () => slideAlone().catch(() => {}));
    inner.each(() => place(rail.at(line.bead)));
    film.guide(inner, k === 0 ? 900 : pause + 2500, x => rail.at(mix(line.bead, goal, x)));
    film.offer(inner, 22000, () => slideAlone().catch(() => {}));
    return inner.close;
  });

  const riseMoon = async (film, scope) => {
    const { sky, size } = film;
    Object.assign(sky.moon, { x: 0.5, y: 0.52, radius: moonRadius(size), phase: CRESCENT, tilt: BOAT, halo: 1, warmth: 0.7 });
    scope.each(() => (sky.moon.radius = moonRadius(size)));
    scope.to(sky.moon, { alpha: 1 }, 1600, ease.soft);
    await scope.to(sky.moon, { y: size.wide ? 0.25 : 0.245, tilt: 0.35 }, 4600, ease.inOut);
  };

  const monthGoesBy = (scope, moon) => scope.tween(3400, ease.inOut, x => {
    moon.phase = (CRESCENT + x) % 1;
  });

  const restAtTheEnd = async (film, scope) => {
    const { song } = film;
    while (!song.sounding() || song.time() < LAST_NOTE) await scope.wait(60);
    song.hold(0.3);
    await scope.wait(6000);
    song.lull(5);
  };

  scenes.moon = {
    stand: film => {
      film.settle(film.view.open(1.1, 52));
    },
    play: async (film, scope) => {
      const { sky, spot, text, sound, song, stage } = film;
      song.enter(BRIDGE, 2.8);
      film.branch(scope, patient => restAtTheEnd(film, patient));
      film.fly(scope, film.view.open(2.2, 46), 9000, ease.inOut);
      scope.to(sky.look, { milky: 0.8, limit: 5.6 }, 3000, ease.soft);
      await riseMoon(film, scope);
      const changes = film.say(scope, text.moonChanges, 'line', spot.middle);
      await scope.wait(700);
      await monthGoesBy(scope, sky.moon);
      changes.leave();
      await scope.wait(650);
      await film.read(scope, text.promisesDoNot, 'line', spot.middle, 700);

      const rail = createBeadThread(film);
      scope.defer(rail.remove);
      scope.to(rail.line, { drawn: 1 }, 1700, ease.inOut);
      const hint = film.say(scope, text.slideBead, 'line', spot.middle);
      await scope.wait(1300);

      let lines = [hint];
      let pause = READING_PAUSE;
      let read = 0;
      for (const [k, [vow, more]] of text.promises.entries()) {
        await slideTo(film, scope, rail, k, pause);
        Object.assign(rail.line, { shake: 7, since: stage.clock.now });
        rail.line.tied[k] = 1;
        sound.knot(k);
        film.buzz([24, 40, 10]);
        scope.to(sky.moon, { phase: PHASES[k + 1] }, 500, ease.out);
        await scope.wait(Math.max(0, read - stage.clock.now));
        await film.makeWay(scope, lines);
        const first = film.say(scope, vow, 'vow', spot.vow);
        lines = [first];
        await scope.wait(600 + first.count * 120);
        const second = film.say(scope, more, 'soft', spot.more);
        lines.push(second);
        pause = READING_PAUSE + second.count * 170;
        read = stage.clock.now + 900 + second.count * 260;
        await scope.wait(900);
      }
      scope.to(sky.moon, { halo: 1.4 }, 1800, ease.soft);
      await scope.wait(4300);
      lines.forEach(line => line.leave());
      await scope.to(rail.line, { alpha: 0 }, 1100, ease.soft);
    },
  };

  const createPair = film => {
    const { ink, size } = film;
    const pair = { alpha: 0, near: 0, beat: 0, second: 0, x: 0.5, y: 0.7, merged: 0 };
    const rings = [];
    const trails = { her: [], him: [] };
    const finger = () => ({ x: pair.x * size.width, y: pair.y * size.height });

    const places = () => {
      const middle = finger();
      const far = { x: size.width * (size.wide ? 0.72 : 0.95) - middle.x, y: -46 * size.unit - middle.y };
      const approach = ease.soft(clamp(pair.near / 0.7, 0, 1));
      const dance = clamp((pair.near - 0.56) / 0.44, 0, 1);
      const gap = mix(Math.hypot(far.x, far.y), 104 * size.unit, approach) * mix(1, 0.14, ease.soft(dance)) * (1 - pair.merged);
      const angle = Math.atan2(far.y, far.x) + dance ** 1.7 * Math.PI * 3.1;
      const share = 0.44 * ease.soft(dance);
      const at = way => ({ x: middle.x + Math.cos(angle) * gap * way, y: middle.y + Math.sin(angle) * gap * way });
      return { her: at(-share), him: at(1 - share), gap, angle, dance };
    };

    const beat = () => {
      pair.beat = 1;
      pair.second = SECOND_BEAT;
      rings.push(0);
    };

    const remember = (trail, at, now) => {
      trail.push({ ...at, now });
      while (now - trail[0].now > TRAIL) trail.shift();
    };

    const remove = ink.add(30, (ctx, dt, now) => {
      if (pair.alpha <= 0.003) return;
      pair.beat *= Math.exp(-dt / 200);
      if (pair.second > 0) {
        pair.second -= dt;
        if (pair.second <= 0) pair.beat = Math.max(pair.beat, 0.7);
      }
      const { her, him, gap, angle, dance } = places();
      const middle = finger();
      for (let i = rings.length - 1; i >= 0; i--) {
        rings[i] += dt / 1500;
        if (rings[i] >= 1) rings.splice(i, 1);
        else Mazal.ink.ring(ctx, middle.x, middle.y, (20 + 128 * ease.out(rings[i])) * size.unit, 0.4 * (1 - rings[i]) ** 1.6 * pair.alpha);
      }
      remember(trails.her, her, now);
      remember(trails.him, him, now);
      const glowing = dance * (1 - pair.merged) * pair.alpha;
      Mazal.ink.ribbon(ctx, trails.her, 9 * size.unit, '255,140,116', 0.55 * glowing);
      Mazal.ink.ribbon(ctx, trails.him, 9 * size.unit, '255,226,186', 0.55 * glowing);

      const slack = mix(gap * 0.11, gap * 0.3, dance) + Math.sin(now / 1100) * 10 * size.unit * (1 - dance) * (1 - pair.near);
      const points = Array.from({ length: 24 }, (_, i) => {
        const x = i / 23;
        const belly = Math.sin(Math.PI * x) * slack;
        return { x: mix(him.x, her.x, x) - Math.sin(angle) * belly, y: mix(him.y, her.y, x) + Math.cos(angle) * belly };
      });
      Mazal.ink.thread(ctx, points, { width: 2.6 * size.unit, alpha: pair.alpha * (1 - pair.merged), glow: 1 + pair.beat });
      const swell = 1 + pair.beat * 0.5 + pair.merged * 0.9;
      Mazal.ink.glow(ctx, 'warm', her.x, her.y, 74 * size.unit * swell, 0.85 * pair.alpha);
      Mazal.ink.glow(ctx, 'ivory', him.x, him.y, 68 * size.unit * swell, 0.85 * pair.alpha);
      const bloom = Math.max(pair.merged, dance * 0.5);
      if (bloom > 0.003) Mazal.ink.glow(ctx, 'warm', middle.x, middle.y, 260 * size.unit * bloom * (1 + pair.beat * 0.3), 0.5 * bloom * pair.alpha);
    });
    return { pair, finger, beat, remove };
  };

  const theKiss = (film, scope, couple) => scope.task(finish => {
    const { touch, size, sound, song, sky, text, spot } = film;
    const { pair } = couple;
    const inner = film.stage.openScope();
    const lines = [
      { at: 0.13, until: 0.3, message: text.timeStops },
      { at: 0.355, until: 0.53, message: text.worldGone },
      { at: 0.69, until: 0.985, message: text.everyBeat },
    ];
    let held = false;
    let alone = false;
    let wait = 0;
    let shown = null;
    let quiet = false;
    let hint = film.say(inner, text.holdFinger, 'hint', spot.hint);

    const tell = () => {
      const line = lines.find(({ at, until }) => pair.near >= at && pair.near < until);
      const message = line ? line.message : null;
      if (shown && shown.message !== message) {
        shown.leave();
        shown = null;
      }
      if (message && !shown) shown = { message, ...film.say(inner, message, 'line', spot.high) };
    };
    const hold = state => {
      held = true;
      wait = 0;
      if (state) Object.assign(pair, { x: clamp(state.x / size.width, 0.12, 0.88), y: clamp(state.y / size.height, 0.45, 0.88) });
      if (hint) hint.leave();
      hint = null;
      if (!quiet) song.hold(1.7);
      quiet = true;
    };
    const letGo = () => {
      if (alone) return;
      held = false;
      if (!hint) hint = film.say(inner, text.holdFinger, 'hint', spot.hint);
      if (quiet && song.time() < LAST_NOTE) song.release(2.2);
      quiet = false;
    };

    inner.each(dt => {
      pair.near = clamp(pair.near + (held ? dt / KISS_TIME : -dt / 5200), 0, 1);
      const dark = ease.soft(clamp(pair.near / 0.5, 0, 1));
      Object.assign(sky.look, { stars: 1 - dark, bright: mix(1, 0.3, dark), milky: 0.8 * (1 - dark) });
      tell();
      wait -= dt;
      if (held && wait <= 0 && pair.near < LAST_BEAT) {
        wait = mix(1080, 780, pair.near);
        const first = Math.round(mix(34, 55, pair.near));
        couple.beat();
        sound.heartbeat(0.75 + 0.25 * pair.near);
        film.buzz([first, SECOND_BEAT - first, Math.round(mix(26, 46, pair.near))]);
      }
      if (pair.near === 1) {
        inner.close();
        finish(held);
      }
    });
    inner.defer(touch.on('press', hold));
    inner.defer(touch.on('move', state => {
      if (held) Object.assign(pair, { x: clamp(state.x / size.width, 0.12, 0.88), y: clamp(state.y / size.height, 0.45, 0.88) });
    }));
    inner.defer(touch.on('lift', letGo));
    if (touch.state.down) hold(touch.state);
    const hideGuide = film.guide(inner, 2200, couple.finger);
    const holdAlone = () => {
      alone = true;
      hideGuide();
      hold(null);
    };
    const follow = film.handle(inner, text.holdFinger, holdAlone);
    inner.each(() => follow(couple.finger()));
    film.offer(inner, 20000, holdAlone);
    return inner.close;
  });

  const waitForLift = (film, scope) => scope.task(finish => {
    const inner = film.stage.openScope();
    if (!film.touch.state.down) {
      const patience = inner.wait(2600);
      patience.then(finish, () => {});
      return inner.close;
    }
    inner.defer(film.touch.on('lift', () => finish()));
    return inner.close;
  });

  const herName = async (film, scope) => {
    if (!Mazal.personal.herName) return;
    await film.read(scope, Mazal.personal.herName, 'title', film.spot.high, 1400);
  };

  scenes.kiss = {
    score: 189.591,
    stand: film => {
      film.settle(film.view.open(2.2, 46));
      Object.assign(film.sky.look, { milky: 0.8, limit: 5.6 });
      Object.assign(film.sky.moon, { alpha: 1, y: 0.245, phase: 0.5, tilt: 0.35, radius: moonRadius(film.size) });
    },
    play: async (film, scope) => {
      const { sky, spot, text, sound, song, touch, size, dust } = film;
      scope.to(sky.moon, { y: -0.28 }, 3600, ease.in);
      await scope.wait(2300);
      const couple = createPair(film);
      scope.defer(couple.remove);
      const { pair } = couple;
      scope.to(pair, { alpha: 1 }, 1800, ease.soft);
      const opening = film.say(scope, text.whenIKiss, 'line', spot.high);
      film.branch(scope, async patient => {
        while (pair.near < 0.07) await patient.wait(80);
        opening.leave();
      });
      await scope.wait(1100);
      await theKiss(film, scope, couple);
      sky.moon.alpha = 0;
      await herName(film, scope);

      scope.to(pair, { merged: 1 }, 1500, ease.inOut);
      sound.heartbeat(1);
      film.buzz([60, SECOND_BEAT - 60, 130]);
      couple.beat();
      await scope.wait(1700);
      const breathe = film.say(scope, text.letGo, 'line', spot.high);
      await waitForLift(film, scope);

      const at = couple.finger();
      Object.assign(sky.look, { originX: pair.x, originY: pair.y, front: 0, stars: 1, twinkle: 1 });
      dust.burst(at.x, at.y, 46, 330 * size.unit, 'warm');
      sound.bloom();
      song.enter(SWELL, 0.6);
      film.buzz(30);
      touch.state.last = performance.now();
      scope.to(sky.look, { front: 2.6 }, 3800, ease.soft);
      scope.to(sky.look, { bright: 1, milky: 1 }, 2600, ease.soft);
      await scope.to(pair, { alpha: 0 }, 1500, ease.soft);
      breathe.leave();
      await scope.wait(1500);
      sky.look.front = 9;
    },
  };
})();
