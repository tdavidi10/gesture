(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { space, ease, mix, clamp, STOPPED } = Mazal;

  const SHARPEST = 2;
  const SOFTEST = 1.25;
  const SLOW_FRAME = 24;
  const PACE = { title: 210, line: 130, hand: 95, soft: 45, vow: 80, murmur: 90, verse: 260, hint: 45, small: 60, aside: 70, place: 120, page: 85, blaze: 230, shout: 1 };
  const CLOSE_ROLL = (155 * Math.PI) / 180;
  const LEAN = { 8: -0.1 };
  const PAUSE = 1200;
  const GUIDE_CYCLE = 2800;

  const createFilm = root => {
    const part = name => root.querySelector(`[data-part="${name}"]`);
    const text = Mazal.text;
    const catalog = Mazal.starCatalog();
    const stage = Mazal.createStage();
    const sky = Mazal.createSky(part('sky'), { catalog, keep: false, dawnShare: 0.6, nightShare: 0.5 });
    const ink = Mazal.ink.createInk(part('ink'));
    const chart = Mazal.createChart();
    const words = Mazal.createWords(part('words'), part('reader'));
    const sound = Mazal.sound.create({ tonic: Mazal.song.tonic, scale: Mazal.song.scale });
    const song = Mazal.createSong(Mazal.song, sound, stage);
    const touch = Mazal.createTouch(root);
    const dust = Mazal.ink.createDust();
    const size = { width: 1, height: 1, unit: 1, wide: false };
    const lean = { x: 0, y: 0, goalX: 0, goalY: 0, beta: null, gamma: null };
    const spark = { alpha: 0, size: 3.2, x: 0.5, y: 0.57, home: 0, waves: 0, aura: 0 };
    const sharp = { limit: SHARPEST, checked: 0, before: null, settled: false };
    let stale = true;

    const fit = () => {
      stale = false;
      size.width = root.clientWidth;
      size.height = root.clientHeight;
      size.unit = clamp(Math.min(size.width / 412, size.height / 780), 0.78, 1.7);
      size.wide = size.width > size.height * 1.05;
      const ratio = Math.min(devicePixelRatio, sharp.limit);
      sky.resize(size.width, size.height, ratio);
      ink.resize(size.width, size.height, ratio);
      root.style.setProperty('--u', `${size.unit}px`);
      root.classList.toggle('wide', size.wide);
    };

    const keepSmooth = now => {
      if (sharp.settled || now - sharp.checked < 3500) return;
      sharp.checked = now;
      const { frame } = stage.clock;
      if (sharp.limit > SOFTEST) {
        if (frame < SLOW_FRAME) return;
        sharp.before = sharp.before || frame;
        sharp.limit = Math.max(SOFTEST, Math.min(sharp.limit, devicePixelRatio) - 0.35);
        stale = true;
        return;
      }
      sharp.settled = true;
      if (frame < sharp.before * 0.9) return;
      sharp.limit = SHARPEST;
      stale = true;
    };

    const spot = {
      get high() { return { x: 0.5, y: size.wide ? 0.24 : 0.28 }; },
      get above() { return size.wide ? { x: 0.845, y: 0.42 } : { x: 0.5, y: 0.165 }; },
      get below() { return size.wide ? { x: 0.845, y: 0.6 } : { x: 0.5, y: 0.845 }; },
      get top() { return { x: 0.5, y: size.wide ? 0.09 : 0.105 }; },
      get reason() { return { x: 0.5, y: size.wide ? 0.21 : 0.225 }; },
      get aside() { return { x: 0.5, y: size.wide ? 0.315 : 0.318 }; },
      get under() { return { x: 0.5, y: size.wide ? 0.335 : 0.355 }; },
      get middle() { return { x: 0.5, y: size.wide ? 0.57 : 0.55 }; },
      get vow() { return { x: 0.5, y: size.wide ? 0.53 : 0.51 }; },
      get more() { return { x: 0.5, y: size.wide ? 0.725 : 0.665 }; },
      get low() { return { x: 0.5, y: size.wide ? 0.82 : 0.79 }; },
      get hint() { return { x: 0.5, y: size.wide ? 0.9 : 0.885 }; },
    };

    const say = (scope, message, kind, place) => {
      const line = words.say(message, { kind, x: place.x, y: place.y, pace: stage.calm ? 0 : PACE[kind] });
      scope.defer(line.leave);
      return line;
    };

    const read = async (scope, message, kind, place, extra) => {
      const line = say(scope, message, kind, place);
      await scope.wait(1300 + line.count * (PACE[kind] + 210) + extra);
      line.leave();
      await scope.wait(620);
    };

    const makeWay = async (scope, lines) => {
      for (const line of lines) line.makeWay();
      await scope.wait(300);
    };

    let lingering = null;
    const hush = () => {
      if (lingering) lingering.leave();
      lingering = null;
    };
    const linger = (message, kind, place) => {
      hush();
      lingering = words.say(message, { kind, x: place.x, y: place.y, pace: stage.calm ? 0 : PACE[kind] });
    };

    const branch = (scope, run) => {
      const child = stage.openScope();
      scope.defer(child.close);
      run(child).catch(reason => {
        if (reason !== STOPPED) throw reason;
      });
      return child;
    };

    const zoomOf = reach => Math.log(space.halfTangent(reach));
    const reachOf = zoom => (Math.atan(Math.exp(zoom)) * 360) / Math.PI;

    const blink = async (scope, change) => {
      const layers = [part('sky'), part('ink')];
      const fade = x => layers.forEach(layer => (layer.style.opacity = x));
      scope.defer(() => fade(''));
      await scope.tween(450, ease.soft, x => fade(1 - x));
      change();
      await scope.tween(700, ease.soft, fade);
    };

    let flight = null;

    const fly = (scope, goal, ms, easing) => {
      if (flight) flight.close();
      const mine = (flight = stage.openScope());
      scope.defer(mine.close);
      const { camera } = sky;
      const from = { x: camera.x, y: camera.y, zoom: zoomOf(camera.reach) };
      const path = space.between(camera.turn, goal.turn);
      const place = x => {
        camera.turn = path(x);
        camera.reach = reachOf(mix(from.zoom, zoomOf(goal.reach), x));
        camera.x = mix(from.x, goal.x, x);
        camera.y = mix(from.y, goal.y, x);
      };
      const landing = stage.calm ? blink(mine, () => place(1)) : mine.tween(ms, easing, place);
      landing.catch(() => {});
      return landing;
    };

    const settle = goal => {
      if (flight) flight.close();
      Object.assign(sky.camera, goal);
    };

    const brightestAzimuth = (frame, altitude) => {
      const bright = [];
      for (let i = 0; i < catalog.count; i++) {
        if (catalog.mag[i] > 3) continue;
        const direction = space.apply(frame, catalog.dir.subarray(i * 3, i * 3 + 3));
        bright.push({ direction, weight: 2.512 ** -Math.max(0, catalog.mag[i]) });
      }
      const score = azimuth => {
        const view = lookingAt(azimuth, altitude);
        return bright.reduce((sum, star) => sum + (space.dot(view, star.direction) > 0.84 ? star.weight : 0), 0);
      };
      return Array.from({ length: 36 }, (_, i) => i * 10).reduce((best, azimuth) => (score(azimuth) > score(best) ? azimuth : best));
    };

    const lookingAt = (azimuth, altitude) => {
      const a = (azimuth * Math.PI) / 180;
      const b = (altitude * Math.PI) / 180;
      return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
    };

    const skyOver = (when, place) => {
      const frame = Mazal.astro.horizontal(when, place.lat, place.lon);
      const home = space.transpose(frame);
      const altitude = 58;
      const azimuth = brightestAzimuth(frame, altitude);
      return {
        turn: space.facing(space.apply(home, lookingAt(azimuth, altitude)), space.apply(home, [0, 1, 0])),
        reach: size.wide ? 34 : 27,
        x: 0.5,
        y: 0.5,
      };
    };

    const herPlace = () => {
      const year = new Date().getFullYear();
      const offsets = [new Date(year, 0, 1), new Date(year, 6, 1)].map(date => -date.getTimezoneOffset());
      return Mazal.astro.place(Intl.DateTimeFormat().resolvedOptions().timeZone, Math.min(...offsets));
    };

    const isNight = () => {
      const { lat, lon } = herPlace();
      return Mazal.astro.sunAltitude(Date.now(), lat, lon) < -4;
    };

    const closeUp = tilt => space.rows(space.roll(chart.turn, CLOSE_ROLL + tilt))[1];

    const view = {
      tonight: () => skyOver(Date.now(), herPlace()),
      wheel: () => ({ turn: chart.turn, reach: chart.reachFor(size.width, size.height, size.unit), x: 0.5, y: 0.5 }),
      word: () => ({ turn: chart.turn, reach: size.wide ? 92 : 78, x: 0.5, y: 0.5 }),
      pair: i => {
        const from = chart.word[chart.word[i].parent].direction;
        const to = chart.word[i].direction;
        const angle = Math.acos(clamp(space.dot(from, to), -1, 1));
        return {
          turn: space.facing(space.plus(from, to), closeUp(LEAN[i] ?? Math.sin(i * 1.9) * 0.24)),
          reach: clamp((Math.atan(Math.tan(angle / 4) / (size.wide ? 0.4 : 0.54)) * 360) / Math.PI, 24, 56),
          x: 0.5,
          y: size.wide ? 0.58 : 0.6,
        };
      },
      star: (i, reach, y) => ({ turn: space.facing(chart.word[i].direction, space.rows(chart.turn)[1]), reach, x: 0.5, y }),
      open: (azimuth, reach) => {
        const [right, up, forward] = space.rows(chart.turn);
        const side = space.plus(space.scaleBy(right, Math.cos(azimuth)), space.scaleBy(up, Math.sin(azimuth)));
        return { turn: space.facing(space.plus(side, space.scaleBy(forward, 0.35)), forward), reach, x: 0.5, y: 0.5 };
      },
    };

    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    const handle = (scope, label, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'handle';
      button.setAttribute('aria-label', label);
      button.addEventListener('click', action);
      part('handles').append(button);
      scope.defer(() => button.remove());
      return at => (button.style.transform = `translate(${at.x}px, ${at.y}px)`);
    };

    const tap = (scope, label, where, radius) => scope.task(finish => {
      const inner = stage.openScope();
      const follow = handle(inner, label, () => finish());
      inner.each(() => follow(where()));
      inner.defer(touch.on('lift', (state, event) => {
        if (event.type === 'pointerup' && distance(state, where()) < radius * size.unit) finish();
      }));
      return inner.close;
    });

    const idleSince = opened => (touch.state.down ? 0 : performance.now() - Math.max(touch.state.last, opened));

    const guide = (scope, patience, path) => {
      const opened = performance.now();
      let spent = 0;
      const remove = ink.add(90, (ctx, dt) => {
        if (idleSince(opened) < patience) {
          spent = 0;
          return;
        }
        spent = (spent + dt) % GUIDE_CYCLE;
        const t = spent / GUIDE_CYCLE;
        const press = ease.soft(clamp((t - 0.12) / 0.1, 0, 1)) * (1 - ease.soft(clamp((t - 0.76) / 0.08, 0, 1)));
        const alpha = ease.soft(clamp(t / 0.12, 0, 1)) * (1 - ease.soft(clamp((t - 0.84) / 0.14, 0, 1)));
        const at = path(ease.inOut(clamp((t - 0.24) / 0.48, 0, 1)));
        Mazal.ink.touchRing(ctx, at.x, at.y, press, alpha * 0.9);
      });
      scope.defer(remove);
      return remove;
    };

    const onward = part('onward');
    const offer = (scope, patience, action) => {
      const inner = stage.openScope();
      scope.defer(inner.close);
      const opened = performance.now();
      const show = visible => {
        onward.classList.toggle('shown', visible);
        onward.tabIndex = visible ? 0 : -1;
      };
      inner.each(() => {
        const idle = idleSince(opened);
        const lost = performance.now() - opened > patience * 2;
        if (idle > patience || (lost && idle > PAUSE)) show(true);
      });
      inner.on(onward, 'click', () => {
        inner.close();
        action();
      }, false);
      inner.defer(() => show(false));
      return inner.close;
    };

    const choose = (scope, label) => scope.task(finish => {
      const inner = stage.openScope();
      const show = visible => {
        onward.classList.toggle('shown', visible);
        onward.tabIndex = visible ? 0 : -1;
      };
      onward.setAttribute('aria-label', label);
      show(true);
      inner.on(onward, 'click', finish, false);
      inner.defer(() => show(false));
      return inner.close;
    });

    const buzz = pattern => {
      if (navigator.vibrate) navigator.vibrate(pattern);
    };

    const stayAwake = () => {
      if (!navigator.wakeLock || document.hidden) return;
      navigator.wakeLock.request('screen').catch(() => {});
    };

    const fillScreen = () => {
      const { documentElement } = document;
      if (document.fullscreenElement || !matchMedia('(pointer: coarse)').matches || !documentElement.requestFullscreen) return;
      documentElement.requestFullscreen({ navigationUI: 'hide' })
        .then(() => screen.orientation.lock('portrait'))
        .catch(() => {});
    };

    let guarded = false;
    const guardBack = () => {
      if (guarded) return;
      guarded = true;
      history.pushState({ film: true }, '');
    };

    const stayInFilm = () => {
      fillScreen();
      guardBack();
    };

    let begun = false;
    const begin = () => {
      if (begun) return;
      begun = true;
      root.classList.add('begun');
      sound.ready();
      song.start();
      stage.always(() => sound.follow(song.key()));
      stayAwake();
      document.addEventListener('visibilitychange', stayAwake);
      fillScreen();
      guardBack();
      root.addEventListener('pointerup', stayInFilm);
      addEventListener('popstate', () => (guarded = false));
    };

    const setTone = tone => (root.dataset.tone = tone);

    const reset = () => {
      Object.assign(sky.look, { bright: 1, milky: 1, bluish: 0, stars: 1, limit: 6, twinkle: 1, front: 9 });
      Object.assign(sky.dawn, { alpha: 0, t: 0, horizon: 0.62, sunX: 0.5 });
      Object.assign(sky.moon, { alpha: 0, x: 0.5, y: 0.3, phase: 0.06, tilt: 0, halo: 1, warmth: 0.6 });
      Object.assign(chart.look, { signs: 0, names: 1, word: 0, numerals: 0, thread: 1, tie: 0.1, title: 0, day: 0, pulse: 0 });
      Object.assign(spark, { alpha: 0, size: 3.2, home: 0, waves: 0, aura: 0 });
      chart.empty();
      hush();
      setTone('night');
    };

    const sparkAt = () => {
      const free = { x: spark.x * size.width, y: spark.y * size.height };
      if (spark.home <= 0) return free;
      const star = sky.project(chart.word[0].direction);
      return { x: mix(free.x, star.x, spark.home), y: mix(free.y, star.y, spark.home) };
    };

    ink.add(2, (ctx, dt, now) => chart.paint(ctx, sky.project, size.unit, now));
    ink.add(4, (ctx, dt, now) => {
      if (spark.alpha <= 0.003) return;
      const at = sparkAt();
      const breath = 1 + (0.12 + 0.08 * spark.aura) * Math.sin(now / 620);
      for (let i = 0; i < 2; i++) {
        const wave = (now / 3200 + i / 2) % 1;
        const strength = spark.waves * spark.alpha * Math.min(1, wave * 9) * (1 - wave) ** 1.5;
        if (strength <= 0.003) continue;
        ctx.strokeStyle = `rgba(${Mazal.ink.IVORY},${0.62 * strength})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(at.x, at.y, (16 + 58 * ease.out(wave)) * size.unit, 0, 7);
        ctx.stroke();
      }
      if (spark.aura > 0.003) Mazal.ink.glow(ctx, 'warm', at.x, at.y, 128 * size.unit * breath, 0.42 * spark.aura * spark.alpha);
      Mazal.ink.star(ctx, at.x, at.y, spark.size * size.unit * breath, spark.alpha, 'warm');
    });
    ink.add(60, (ctx, dt) => dust.draw(ctx, dt));

    addEventListener('deviceorientation', event => {
      if (event.beta === null || event.gamma === null) return;
      lean.beta = lean.beta === null ? event.beta : mix(lean.beta, event.beta, 0.012);
      lean.gamma = lean.gamma === null ? event.gamma : mix(lean.gamma, event.gamma, 0.012);
      lean.goalX = clamp((event.gamma - lean.gamma) / 26, -1, 1) * 0.05;
      lean.goalY = clamp((event.beta - lean.beta) / 26, -1, 1) * 0.05;
    });

    const sway = (dt, now) => {
      if (touch.state.hover) {
        lean.goalX = (touch.state.x / size.width - 0.5) * 0.03;
        lean.goalY = (0.5 - touch.state.y / size.height) * 0.03;
      }
      const keep = Math.exp(-dt / 420);
      lean.x = mix(lean.goalX, lean.x, keep);
      lean.y = mix(lean.goalY, lean.y, keep);
      const life = stage.calm ? 0 : 0.011;
      sky.look.swayX = lean.x + Math.sin(now / 9100) * life;
      sky.look.swayY = lean.y + Math.cos(now / 7300) * life;
    };

    new ResizeObserver(() => (stale = true)).observe(root);
    stage.paint((dt, now) => {
      keepSmooth(now);
      if (stale) fit();
      sway(dt, now);
      sky.look.pulse = mix(sky.look.pulse, song.level(), 1 - Math.exp(-dt / 160));
      sky.render(now / 1000);
      ink.render(dt, now);
    });
    fit();

    return {
      root, part, text, stage, sky, ink, chart, words, sound, song, touch, dust, size, spark, spot, view,
      say, read, makeWay, linger, hush, branch, fly, settle, blink, handle, tap, guide, offer, choose, buzz, begin, setTone, reset, sparkAt, distance, isNight,
    };
  };

  Mazal.createFilm = createFilm;
})();
