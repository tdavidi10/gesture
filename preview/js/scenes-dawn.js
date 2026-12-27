(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const HORIZON = 0.62;
  const SWELL = 208.694;
  const BEFORE_SUN = 0.42;
  const ENOUGH = 0.55;
  const ARC = (62 * Math.PI) / 180;
  const FIRST_OF_TAV = 6;

  const createSmile = film => {
    const { ink, size, stage } = film;
    const smile = { drawn: 0, alpha: 1, pull: 0, x: 0.5, glow: 1, lift: 0 };
    const broad = () => size.width * (size.wide ? 0.19 : 0.37);
    const depth = () => broad() * 0.58;
    const shape = () => {
      const pull = smile.pull;
      const bent = clamp(pull, 0, 1);
      const half = mix(size.width * 0.56, broad(), ease.soft(bent));
      const base = size.height * (HORIZON + smile.lift) - bent * 20 * size.unit;
      const count = 46;
      const last = Math.round(count * smile.drawn);
      const hum = stage.calm ? 0 : Math.sin(stage.clock.now / 900) * 1.6;
      return Array.from({ length: last + 1 }, (_, i) => {
        const s = 1 - (2 * i) / count;
        const belly = (Math.sqrt(1 - (s * Math.sin(ARC)) ** 2) - Math.cos(ARC)) / (1 - Math.cos(ARC));
        const lean = (smile.x - 0.5) * size.width * belly * 0.5;
        return { x: size.width / 2 + s * half + lean, y: base + belly * (pull * (depth() + 20 * size.unit) + hum) };
      });
    };
    const lowest = () => ({ x: size.width * (0.5 + (smile.x - 0.5) * 0.5), y: size.height * HORIZON + smile.pull * depth() });
    const remove = ink.add(25, ctx => {
      if (smile.drawn <= 0.01 || smile.alpha <= 0.003) return;
      const points = shape();
      Mazal.ink.thread(ctx, points, { width: mix(2.8, 4.2, clamp(smile.pull, 0, 1)) * size.unit, alpha: smile.alpha, glow: smile.glow });
      if (smile.pull < 0.02 && smile.drawn < 1) return;
      const end = clamp(smile.pull * 2, 0, 1);
      if (end <= 0.01) return;
      for (const tip of [points[0], points[points.length - 1]]) Mazal.ink.knot(ctx, tip.x, tip.y, 5.6 * size.unit * end, smile.alpha * end);
    });
    return { smile, depth, lowest, remove };
  };

  const pullIntoSmile = (film, scope, mouth) => scope.task(finish => {
    const { touch, size, sound, sky, text } = film;
    const { smile } = mouth;
    const inner = film.stage.openScope();
    let held = false;
    let from = { y: 0, pull: 0 };
    let hum = null;
    let notch = 0;
    let goal = 0;

    const done = () => {
      if (hum) hum.release();
      inner.close();
      finish();
    };
    inner.each(dt => {
      const keep = Math.exp(-dt / (held ? 45 : 150));
      smile.pull = mix(goal, smile.pull, keep);
      sky.dawn.t = mix(BEFORE_SUN, 0.6, clamp(smile.pull, 0, 1));
    });
    const grab = state => {
      held = true;
      from = { y: state.y, pull: smile.pull };
      hum = sound.thread(0.2);
      film.buzz(8);
    };
    if (touch.state.down) grab(touch.state);
    inner.defer(touch.on('press', grab));
    inner.defer(touch.on('move', state => {
      if (!held) return;
      const way = from.pull + (state.y - from.y) / mouth.depth();
      goal = way < 0 ? way * 0.25 : way > 1 ? 1 + (1 - Math.exp(1 - way)) * 0.22 : way;
      smile.x = clamp(state.x / size.width, 0.2, 0.8);
      if (hum) hum.set(clamp(0.2 + goal * 0.8, 0, 1));
      const step = Math.floor(goal * 8);
      if (step !== notch) film.buzz(7);
      notch = step;
    }));
    inner.defer(touch.on('lift', () => {
      held = false;
      if (hum) hum.release();
      hum = null;
      if (smile.pull > ENOUGH || goal > ENOUGH) {
        done();
        return;
      }
      goal = 0;
      sound.pluck(0.35);
    }));
    const smileAlone = () => {
      goal = 1;
      inner.wait(700).then(done, () => {});
    };
    const place = film.handle(inner, text.pullSmile, smileAlone);
    inner.each(() => place(mouth.lowest()));
    film.guide(inner, 1500, x => ({ x: size.width / 2, y: size.height * HORIZON + x * mouth.depth() * 0.95 }));
    film.offer(inner, 18000, smileAlone);
    return inner.close;
  });

  scenes.smile = {
    stand: film => {
      film.settle(film.view.open(2.2, 46));
    },
    play: async (film, scope) => {
      const { sky, spot, text, sound, song } = film;
      if (!song.sounding() || song.time() < SWELL - 4 || song.time() > SWELL + 20) song.enter(SWELL, 1.2);
      Object.assign(sky.dawn, { alpha: 0, t: 0.02, horizon: HORIZON, sunX: 0.5 });
      sky.moon.alpha = 0;
      scope.to(sky.dawn, { alpha: 1 }, 3200, ease.soft);
      scope.to(sky.look, { stars: 0.3, milky: 0 }, 6500, ease.soft);
      scope.to(sky.dawn, { t: BEFORE_SUN }, 7600, ease.soft);
      const mouth = createSmile(film);
      scope.defer(mouth.remove);
      const { smile } = mouth;
      await scope.wait(2200);
      const melt = film.say(scope, text.whenYouSmile, 'line', spot.high);
      await scope.to(smile, { drawn: 1 }, 2600, ease.inOut);
      await scope.wait(1500);
      let hint = film.say(scope, text.pullSmile, 'hint', spot.hint);
      const plainer = film.branch(scope, async patient => {
        await patient.wait(9000);
        hint.leave();
        hint = film.say(scope, text.pullDown, 'hint', spot.hint);
      });
      await pullIntoSmile(film, scope, mouth);
      plainer.close();
      hint.leave();
      melt.leave();

      film.buzz([20, 40, 20, 40, 60]);
      sound.pluck(0.8);
      sound.sunrise();
      scope.to(smile, { x: 0.5 }, 700, ease.out);
      scope.to(smile, { pull: 1 }, 900, ease.back);
      scope.to(smile, { glow: 0.35 }, 5200, ease.soft);
      scope.to(sky.look, { stars: 0 }, 3000, ease.soft);
      film.branch(scope, async morning => {
        await morning.to(sky.dawn, { t: 0.68 }, 1900, ease.linear);
        await morning.to(sky.dawn, { t: 1 }, 8600, ease.out);
      });
      await scope.wait(3300);
      film.setTone('morning');
      const verse = film.say(scope, text.verse, 'verse', spot.high);
      await scope.wait(1500);
      const source = film.say(scope, text.verseSource, 'small', spot.under);
      await scope.wait(4400);
      verse.leave();
      source.leave();
      await scope.wait(700);
      await film.read(scope, text.smileIsHome, 'line', spot.high, 1500);
      await scope.wait(1400);
      await scope.to(smile, { alpha: 0 }, 1200, ease.soft);
    },
  };

  const morningStand = film => {
    film.settle(film.view.word());
    Object.assign(film.sky.dawn, { alpha: 1, t: 1, horizon: HORIZON, sunX: 0.5 });
    Object.assign(film.sky.look, { stars: 0, milky: 0 });
    film.setTone('morning');
  };

  scenes.letter = {
    score: 0,
    stand: morningStand,
    play: async (film, scope) => {
      const { sky, text, sound, spot, part, size } = film;
      scope.to(sky.dawn, { horizon: 1.3 }, 5200, ease.inOut);
      await scope.wait(1700);
      const box = document.createElement('div');
      box.className = 'letter-box';
      box.style.setProperty('--letter-foot', `${62 * size.unit}px`);
      box.dataset.ownTouch = '';
      part('stage').append(box);
      let hum = null;
      const letter = Mazal.letter.create(box, {
        ...text.letter,
        signature: Mazal.personal.signature || text.letter.signature,
        pullLabel: text.pullThread,
        onPull: progress => {
          if (!hum) {
            hum = sound.thread(0.2);
            film.buzz(8);
          }
          hum.set(clamp(progress, 0, 1));
        },
        onRelease: () => {
          if (hum) hum.release();
          hum = null;
          sound.paper();
          film.buzz([18, 40, 12]);
        },
      });
      scope.defer(() => {
        letter.destroy();
        box.remove();
      });
      await scope.until(letter.appear());
      const hint = film.say(scope, text.pullThread, 'hint', spot.hint);
      const swinging = film.branch(scope, async patient => {
        for (;;) {
          await patient.wait(4200);
          letter.nudge();
        }
      });
      const closeOffer = film.offer(scope, 20000, () => letter.untie());
      await scope.until(letter.opened);
      closeOffer();
      swinging.close();
      hint.leave();
      const pen = sound.pen(24);
      await scope.until(letter.written);
      pen.release();
      await scope.wait(5200);
      const paper = letter.el.querySelector('.mzl-scroll');
      let patience = 24000;
      while (paper.scrollHeight - paper.clientHeight - paper.scrollTop > 24 && patience > 0) {
        await scope.wait(120);
        patience -= 120;
      }
      await film.choose(scope, text.onward);
      await scope.until(letter.dismiss());
    },
  };

  const wordPath = (film, count) => {
    const { chart, sky } = film;
    const visit = [0, 1, 2, 1, 3, 4, 3, 5, 6, 7, 8, 9, 10, 11, 12];
    const spots = visit.map(i => sky.project(chart.word[i].direction));
    const corners = spots.flatMap((spot, k) => (visit[k] === FIRST_OF_TAV
      ? Mazal.ink.sagging(spots[k - 1], spot, film.distance(spots[k - 1], spot) * 0.16).slice(1)
      : [spot]));
    const lengths = corners.slice(1).map((corner, i) => film.distance(corner, corners[i]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    return Array.from({ length: count + 1 }, (_, i) => {
      let left = (total * i) / count;
      let leg = 0;
      while (leg < lengths.length - 1 && left > lengths[leg]) left -= lengths[leg++];
      const x = lengths[leg] ? clamp(left / lengths[leg], 0, 1) : 0;
      return { x: mix(corners[leg].x, corners[leg + 1].x, x), y: mix(corners[leg].y, corners[leg + 1].y, x) };
    });
  };

  const bend = points => {
    const at = (a, b, c, x) => (1 - x) ** 2 * a + 2 * x * (1 - x) * b + x ** 2 * c;
    const curve = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const from = curve[curve.length - 1];
      const to = i === points.length - 2
        ? points[i + 1]
        : { x: (points[i].x + points[i + 1].x) / 2, y: (points[i].y + points[i + 1].y) / 2 };
      for (let k = 1; k <= 10; k++) curve.push({ x: at(from.x, points[i].x, to.x, k / 10), y: at(from.y, points[i].y, to.y, k / 10) });
    }
    return curve;
  };

  const BUTTONS = { fixed: 143, scaled: 45 };
  const TAIL = 84;
  const HAND_HELD = 1800;
  const SAVED_REST = 5000;

  const braceletShape = ({ size, spot }) => {
    const { width, height, unit } = size;
    const roof = spot.under.y * height + 29 * unit;
    const floor = height - BUTTONS.fixed - (BUTTONS.scaled + 14 + TAIL) * unit;
    const tall = Math.max(20 * unit, Math.min(width * 0.155, height * 0.145, (floor - roof) / 2));
    return { y: clamp(height * 0.52, roof + tall, Math.max(roof + tall, floor - tall)), wide: tall * 1.87, tall };
  };

  const createBracelet = film => {
    const { ink, size, stage } = film;
    const ring = { alpha: 0, turn: 0, bow: 0, beat: 0 };
    const COUNT = 144;
    const PIECES = 16;
    const PROMISES = [-0.92, -0.56, 0.56, 0.92];
    const LOOSE = 9;
    let word = null;
    let slack = null;
    let pearls = [];
    const center = () => ({ x: size.width / 2, y: braceletShape(film).y });
    const radius = () => {
      const snug = 1 - 0.07 * ring.beat;
      const { wide, tall } = braceletShape(film);
      return { x: wide * snug, y: tall * snug };
    };

    const onRing = angle => {
      const middle = center();
      const wide = radius();
      const sway = stage.calm ? 0 : Math.sin(stage.clock.now / 1500 + angle) * 1.6 * size.unit;
      return { x: middle.x + Math.cos(angle) * wide.x, y: middle.y + Math.sin(angle) * wide.y + sway };
    };
    const angleOf = i => Math.PI / 2 - (i / COUNT) * Math.PI * 2;

    const bow = ctx => {
      const knot = onRing(Math.PI / 2);
      const u = size.unit * ease.back(clamp(ring.bow, 0, 1));
      const flutter = stage.calm ? 0 : Math.sin(stage.clock.now / 700) * 3;
      const curves = [
        [[0, 0], [-34, -20], [-46, 8], [-26, 15], [0, 0]],
        [[0, 0], [34, -20], [46, 8], [26, 15], [0, 0]],
        [[0, 0], [-10, 18], [-22, 32 + flutter], [-17, 54]],
        [[0, 0], [10, 22], [17 - flutter, 44], [22 - flutter * 1.6, 70]],
      ];
      const alpha = ring.alpha * clamp(ring.bow, 0, 1);
      for (const curve of curves) {
        Mazal.ink.cord(ctx, bend(curve.map(([x, y]) => ({ x: knot.x + x * u, y: knot.y + y * u }))), { width: 3.4 * size.unit, alpha });
      }
      const [endX, endY] = curves[3][3];
      Mazal.ink.knot(ctx, knot.x + endX * u, knot.y + (endY + 9) * u, 3.4 * u, alpha);
      Mazal.ink.pearl(ctx, knot.x + endX * u, knot.y + endY * u, 7.2 * u, alpha);
      Mazal.ink.knot(ctx, knot.x, knot.y, 6.4 * u, ring.alpha);
    };

    const tied = ctx => {
      const shown = clamp(ring.turn * 4 - 3, 0, 1);
      for (const away of PROMISES) {
        const at = onRing(Math.PI / 2 + away);
        Mazal.ink.knot(ctx, at.x, at.y, 5 * size.unit * shown, ring.alpha * shown);
      }
    };

    const remove = ink.add(40, (ctx, dt) => {
      if (ring.alpha <= 0.003 || !word) return;
      ring.beat *= Math.exp(-dt / 260);
      const loose = ease.inOut(clamp(ring.turn * 4, 0, 1));
      const points = word.map((from, i) => {
        const x = ease.inOut(clamp(ring.turn * 1.5 - (i / COUNT) * 0.5, 0, 1));
        const to = onRing(angleOf(i));
        const droop = Math.sin(Math.PI * x) * 26 * size.unit;
        return { x: mix(mix(from.x, slack[i].x, loose), to.x, x), y: mix(mix(from.y, slack[i].y, loose), to.y, x) + droop };
      });
      const step = COUNT / PIECES;
      const pieces = Array.from({ length: PIECES }, (_, k) => ({ k, front: 0.5 + 0.5 * Math.sin(angleOf((k + 0.5) * step)) }));
      pieces.sort((a, b) => a.front - b.front);
      for (const { k, front } of pieces) {
        Mazal.ink.cord(ctx, points.slice(k * step, (k + 1) * step + 1), {
          width: mix(2.6, mix(3, 5.4, front), ring.turn) * size.unit, alpha: ring.alpha * mix(1, mix(0.7, 1, front), ring.turn),
        });
      }
      const left = 1 - ease.soft(clamp(ring.turn * 2.4, 0, 1));
      for (const i of pearls) Mazal.ink.pearl(ctx, points[i].x, points[i].y, Mazal.ink.SEWN * size.unit, ring.alpha * left);
      tied(ctx);
      if (ring.bow > 0.003) bow(ctx);
    });

    const take = () => {
      word = wordPath(film, COUNT);
      slack = word.map((_, i) => {
        const near = word.slice(Math.max(0, i - LOOSE), i + LOOSE + 1);
        const middle = axis => near.reduce((sum, at) => sum + at[axis], 0) / near.length;
        return { x: middle('x'), y: middle('y') };
      });
      pearls = film.chart.word.map(star => {
        const at = film.sky.project(star.direction);
        return word.reduce((best, point, i) => (film.distance(point, at) < film.distance(word[best], at) ? i : best), 0);
      });
    };

    return { ring, take, remove };
  };

  const finale = (film, scope) => {
    const { text, part } = film;
    const box = document.createElement('div');
    box.className = 'finale';
    box.dataset.ownTouch = '';
    const button = (label, className, action) => {
      const made = document.createElement('button');
      made.type = 'button';
      made.className = className;
      made.textContent = label;
      made.addEventListener('click', action);
      return made;
    };
    const keep = button(text.keepSky, 'choice choice--main', async () => {
      keep.disabled = true;
      await Mazal.saveKeepsake(film);
      keep.textContent = text.skySaved;
      film.buzz(18);
      scope.wait(SAVED_REST).then(() => (keep.disabled = false), () => {});
    });
    const again = button(text.again, 'choice', () => film.jump('prologue'));
    box.append(keep, again, Mazal.createBeads(film, Object.keys(text.chapters)));
    part('stage').append(box);
    scope.defer(() => box.remove());
    requestAnimationFrame(() => box.classList.add('shown'));
    scope.wait(1400).then(() => box.classList.add('ready'), () => {});
  };

  const prepareVoice = (song, scope) => {
    const { giveMeYourHand } = Mazal.personal.voice;
    if (!giveMeYourHand) return () => {};
    const voice = new Audio(giveMeYourHand);
    const rise = () => song.soften(1, 2.5);
    voice.preload = 'auto';
    voice.addEventListener('ended', rise);
    scope.defer(() => {
      voice.pause();
      rise();
    });
    return () => {
      voice.muted = song.muted();
      voice.play().then(() => song.soften(0.2, 0.7), () => {});
    };
  };

  scenes.end = {
    score: 36,
    stand: film => {
      morningStand(film);
      film.sky.dawn.horizon = 1.3;
    },
    play: async (film, scope) => {
      const { chart, sky, spot, text, sound, song, touch } = film;
      const speak = prepareVoice(song, scope);
      let over = false;
      let sayGoodbye = () => (over = true);
      song.state.again = false;
      scope.defer(() => (song.state.again = true));
      scope.defer(song.onEnded(() => sayGoodbye()));
      film.settle({ ...film.view.word(), y: braceletShape(film).y / film.size.height });
      chart.fill();
      Object.assign(chart.look, { word: 0, signs: 0, numerals: 0, tie: 0, day: 1, title: 0, pulse: 0, thread: 1 });
      scope.to(sky.dawn, { horizon: 1.12 }, 9000, ease.inOut);
      scope.to(chart.look, { word: 1 }, 2600, ease.soft);
      await scope.wait(900);
      await film.read(scope, text.sunMoonStars, 'line', spot.high, 2300);

      await scope.to(chart.look, { tie: 1 }, 900, ease.inOut);
      const bracelet = createBracelet(film);
      scope.defer(bracelet.remove);
      bracelet.take();
      bracelet.ring.alpha = 1;
      chart.look.word = 0;
      sound.pluck(0.4);
      await scope.to(bracelet.ring, { turn: 1 }, 3600, ease.linear);
      sound.knot(3);
      film.buzz([20, 50, 20]);
      await scope.to(bracelet.ring, { bow: 1 }, 900, ease.linear);
      const hand = film.say(scope, text.giveMeYourHand, 'title', spot.high);
      speak();
      let rest = 0;
      scope.each(dt => {
        rest -= dt;
        if (!touch.state.down || rest > 0) return;
        rest = 950;
        bracelet.ring.beat = 1;
        sound.heartbeat(0.9);
        film.buzz([34, 266, 40]);
      });
      await scope.wait(9000);
      const whisper = film.say(scope, over ? text.songEnded : text.onMyWay, 'small', spot.under);
      sayGoodbye = () => {
        if (over) return;
        over = true;
        whisper.leave();
        film.say(scope, text.songEnded, 'small', spot.under);
      };
      await scope.wait(2600);
      while (touch.state.down || performance.now() - touch.state.last < HAND_HELD) await scope.wait(200);
      finale(film, scope);
      hand.block.classList.add('staying');
      await scope.task(() => () => {});
    },
  };
})();
