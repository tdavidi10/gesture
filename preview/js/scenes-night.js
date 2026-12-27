(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const SNAP = 46;
  const DRUMS = 140.5;
  const PULL_BACK = 6600;
  const BROWSER_NOTICE = 4300;
  const FIRST_QUESTION = 3100;
  const scenes = (Mazal.scenes = Mazal.scenes || {});

  scenes.prologue = {
    stand: film => {
      film.settle(film.view.tonight());
      Object.assign(film.sky.look, { front: 0, originX: film.spark.x, originY: film.spark.y });
    },
    play: async (film, scope) => {
      const { text, spark, spot } = film;
      const talk = film.branch(scope, async talking => {
        await talking.wait(700);
        await film.read(talking, text.prologue, 'line', spot.high, 400);
        film.say(talking, film.isNight() ? text.getReadyByNight : text.getReadyByDay, 'line', spot.high);
      });
      Mazal.offerReturn(film, scope);
      await scope.wait(FIRST_QUESTION);
      scope.to(spark, { alpha: 1, waves: 1, aura: 1, size: 5.4 }, 2600, ease.soft);
      film.guide(scope, 9000, film.sparkAt);
      await film.tap(scope, text.touchTheStar, film.sparkAt, 120);
      talk.close();
      film.song.enter(0, 2.5);
      film.begin();
      film.buzz(14);
      film.sound.bloom();
    },
  };

  scenes.sky = {
    stand: film => {
      film.settle(film.view.tonight());
      film.spark.alpha = 1;
      Object.assign(film.sky.look, { front: 0, originX: film.spark.x, originY: film.spark.y });
    },
    play: async (film, scope) => {
      const { sky, spark, spot, text } = film;
      scope.to(spark, { alpha: 1, waves: 0 }, 500, ease.out);
      scope.to(spark, { aura: 0 }, 2600, ease.soft);
      film.branch(scope, async flare => {
        await flare.to(spark, { size: 13 }, 420, ease.out);
        await flare.to(spark, { size: 3.4 }, 2600, ease.inOut);
      });
      scope.to(sky.look, { front: 2.6 }, 5200, ease.soft);
      await scope.wait(BROWSER_NOTICE);
      await film.read(scope, text.title, 'title', spot.high, 1700);
      sky.look.front = 9;
      await film.read(scope, film.isNight() ? text.skyByNight : text.skyByDay, 'line', spot.high, 900);
    },
  };

  const showSigns = async (film, scope, gap) => {
    for (const [i, sign] of film.chart.signs.entries()) {
      scope.to(sign, { shown: 1 }, 1300, ease.out);
      if (i % 3 === 0) film.sound.star(i);
      await scope.wait(gap);
    }
  };

  scenes.wheel = {
    stand: film => {
      film.settle(film.view.tonight());
      film.spark.alpha = 1;
    },
    play: async (film, scope) => {
      const { sky, chart, spark, spot, text } = film;
      chart.look.signs = 1;
      scope.to(sky.look, { limit: 4.9, milky: 0.6 }, 5000, ease.soft);
      scope.to(spark, { home: 1, size: 2.4 }, 5600, ease.inOut);
      const arrival = film.fly(scope, film.view.wheel(), 5600, ease.inOut);
      film.branch(scope, async drawing => {
        await drawing.wait(3300);
        await showSigns(film, drawing, 210);
      });
      await scope.wait(4200);
      await film.read(scope, text.twelve, 'line', spot.above, 900);
      await arrival;
      scope.to(spark, { waves: 1, size: 3 }, 1400, ease.soft);
      await film.read(scope, text.notOnAnyMap, 'line', spot.above, 1100);
    },
  };

  const createHand = film => {
    const { ink, chart, sky, size, touch, stage } = film;
    const rope = Mazal.ink.createRope(24);
    const hand = { alpha: 0, held: false, slack: 0, from: 0, to: 0, slide: 1, end: null, goal: null, beacon: 0, near: 0, now: 0 };

    const anchor = () => {
      const a = sky.project(chart.word[hand.from].direction);
      const b = sky.project(chart.word[hand.to].direction);
      return { x: mix(a.x, b.x, hand.slide), y: mix(a.y, b.y, hand.slide) };
    };
    const goalAt = () => sky.project(chart.word[hand.goal].direction);
    const tip = () => rope.points[rope.points.length - 1];

    const remove = ink.add(3, (ctx, dt, now) => {
      hand.now = now;
      if (hand.alpha <= 0.003) return;
      const root = anchor();
      if (hand.held) {
        const keep = Math.exp(-dt / 38);
        const loose = hand.end || { x: tip().x, y: tip().y };
        hand.end = { x: mix(touch.state.x, loose.x, keep), y: mix(touch.state.y, loose.y, keep) };
      } else {
        hand.end = null;
      }
      const reach = hand.goal === null ? 90 * size.unit : film.distance(root, goalAt());
      const room = film.spot.hint.y * size.height - root.y - 50 * size.unit;
      const rest = Math.min(104 * size.unit, reach * 0.48, Math.max(38 * size.unit, room)) * hand.slack;
      const length = hand.end ? Math.max(rest, film.distance(root, hand.end) * 1.015) : rest;
      if (hand.slack > 0.01) {
        rope.step(dt, root, hand.end, Math.max(4, length), stage.calm ? 0 : Math.sin(now / 1300) * 90 + Math.sin(now / 470) * 34);
        Mazal.ink.thread(ctx, rope.points, { width: 2.7 * size.unit, alpha: hand.alpha, glow: 1 });
        Mazal.ink.knot(ctx, tip().x, tip().y, 4.4 * size.unit, hand.alpha);
      }
      if (hand.goal === null || hand.beacon <= 0.003) return;
      const at = goalAt();
      const wave = (now % 1900) / 1900;
      ctx.strokeStyle = `rgba(${Mazal.ink.IVORY},${0.5 * hand.beacon * (1 - wave) ** 1.4})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(at.x, at.y, (9 + 25 * ease.out(wave)) * size.unit, 0, 7);
      ctx.stroke();
      const breath = 1 + 0.14 * Math.sin(now / 380) + hand.near * 0.7;
      Mazal.ink.star(ctx, at.x, at.y, 2.5 * size.unit * breath, hand.beacon * (0.72 + 0.28 * hand.near), 'ivory');
    });

    return { hand, rope, anchor, goalAt, tip, remove, helped: false };
  };

  const joinStar = (film, scope, grip, i) => scope.task(finish => {
    const { touch, size, sound, chart, text } = film;
    const { hand } = grip;
    const inner = film.stage.openScope();
    let hum = null;
    let done = false;

    const join = () => {
      if (done) return;
      done = true;
      hand.held = false;
      if (hum) hum.release();
      inner.close();
      finish();
    };
    const gap = state => film.distance(state, grip.goalAt()) / size.unit;
    const hold = state => {
      hand.held = true;
      hum = hum || sound.thread(0.2);
      if (gap(state) < SNAP) join();
    };

    if (touch.state.down) hold(touch.state);
    inner.defer(touch.on('press', state => {
      hand.end = { x: grip.tip().x, y: grip.tip().y };
      hold(state);
    }));
    inner.defer(touch.on('move', state => {
      if (!hand.held) return;
      const near = clamp(1 - (gap(state) - SNAP) / 110, 0, 1);
      if (near > 0 && hand.near === 0) film.buzz(6);
      hand.near = near;
      if (hum) hum.set(0.2 + 0.8 * near);
      if (gap(state) < SNAP) join();
    }));
    inner.defer(touch.on('lift', () => {
      hand.held = false;
      hand.near = 0;
      if (hum) hum.release();
      hum = null;
    }));
    const follow = film.handle(inner, text.nextStar, join);
    inner.each(() => follow(grip.goalAt()));
    film.guide(inner, i === 1 ? 700 : 5200, x => {
      const from = grip.tip();
      const to = grip.goalAt();
      return { x: mix(from.x, to.x, x), y: mix(from.y, to.y, x) };
    });
    film.offer(inner, grip.helped ? 6000 : 15000, () => {
      grip.helped = true;
      join();
    });
    chart.word[i].lit = 0;
    return inner.close;
  });

  const lightStar = (film, scope, i) => {
    const { chart, dust, sky, sound, size, stage } = film;
    const star = chart.word[i];
    const at = sky.project(star.direction);
    Object.assign(star, { link: 1, shake: 9, since: stage.clock.now });
    scope.to(star, { lit: 1 }, 700, ease.out);
    dust.burst(at.x, at.y, 16, 120 * size.unit, 'warm');
    sound.pluck(0.7);
    sound.star(i);
    film.buzz(18);
  };

  const walkBack = async (film, scope, grip, i) => {
    const { hand } = grip;
    const parent = film.chart.word[i].parent;
    if (parent === i - 1) return;
    Object.assign(hand, { from: i - 1, to: parent, slide: 0 });
    await scope.to(hand, { slide: 1 }, 700, ease.inOut);
  };

  scenes.thread = {
    score: 33,
    stand: film => {
      const { chart, sky, spark } = film;
      film.settle(film.view.wheel());
      chart.fill();
      chart.empty();
      chart.signs.forEach(sign => (sign.shown = 1));
      chart.look.signs = 1;
      Object.assign(spark, { alpha: 1, home: 1, size: 3 });
      Object.assign(sky.look, { limit: 4.9, milky: 0.6 });
    },
    play: async (film, scope) => {
      const { chart, sky, spark, spot, text, song } = film;
      Object.assign(chart.look, { word: 1, thread: 1, tie: 0.75, numerals: 1, pulse: 0 });
      scope.to(chart.look, { signs: 0 }, 2400, ease.soft);
      scope.to(sky.look, { limit: 6, milky: 1 }, 4200, ease.soft);
      scope.to(spark, { waves: 0 }, 900, ease.out);
      const dive = film.fly(scope, film.view.pair(1), 5200, ease.inOut);
      const grip = createHand(film);
      scope.defer(grip.remove);
      const { hand } = grip;
      await scope.wait(1500);
      film.branch(scope, talk => film.read(talk, text.takeThread, 'line', spot.high, 1500));
      await scope.wait(1100);
      chart.word[0].lit = 1;
      spark.alpha = 0;
      grip.rope.lay(grip.anchor(), { x: grip.anchor().x + 2, y: grip.anchor().y + 4 });
      hand.alpha = 1;
      scope.to(hand, { slack: 1 }, 1500, ease.back);
      await dive;
      await scope.wait(900);

      let hint = null;
      let reason = null;
      let aside = null;
      for (let i = 1; i < chart.word.length; i++) {
        hand.goal = i;
        hand.near = 0;
        hand.beacon = 0;
        scope.to(hand, { beacon: 1 }, 700, ease.out);
        if (i === 1) hint = film.say(scope, text.stretchThread, 'hint', spot.hint);
        await joinStar(film, scope, grip, i);
        hand.goal = null;
        lightStar(film, scope, i);
        const last = i === chart.word.length - 1;
        if (last) song.hold(1.6);
        Object.assign(hand, { from: i, to: i, slide: 1, slack: 0 });
        if (hint) {
          hint.leave();
          hint = null;
          film.say(scope, text.why, 'small', spot.top);
        }
        if (reason) await film.makeWay(scope, aside ? [reason, aside] : [reason]);
        if (last) {
          film.linger(text.reasons[i - 1], 'hand', spot.reason);
          break;
        }
        reason = film.say(scope, text.reasons[i - 1], 'hand', spot.reason);
        aside = i === 7 ? film.say(scope, text.backToSeven, 'murmur', spot.aside) : null;
        await scope.wait(500 + reason.count * 170 + (aside ? 700 : 0));
        const at = grip.anchor();
        grip.rope.lay(at, { x: at.x + 1, y: at.y + 3 });
        film.fly(scope, film.view.pair(i + 1), 1700, ease.inOut);
        await walkBack(film, scope, grip, i + 1);
        scope.to(hand, { slack: 1 }, 700, ease.back);
      }
      await scope.wait(2600);
    },
  };

  scenes.reveal = {
    stand: film => {
      const { chart } = film;
      chart.fill();
      Object.assign(chart.look, { word: 1, signs: 0, tie: 0.75, numerals: 1 });
      film.settle(film.view.pair(12));
      film.linger(film.text.reasons[11], 'hand', film.spot.reason);
    },
    play: async (film, scope) => {
      const { chart, sky, spot, text, sound, song, words } = film;
      chart.fill();
      scope.to(chart.look, { numerals: 0 }, 1400, ease.soft);
      scope.to(sky.look, { limit: 4.9, milky: 0.7 }, 5200, ease.soft);
      film.branch(scope, async loosen => {
        await loosen.wait(3600);
        await loosen.to(chart.look, { tie: 0.1 }, 2600, ease.soft);
      });
      song.enter(DRUMS - PULL_BACK / 1000, 1.2);
      sound.reveal();
      await film.fly(scope, film.view.word(), PULL_BACK, ease.inOut);
      await song.reaches(scope, DRUMS, 1500);
      film.buzz([22, 90, 22]);
      words.announce(text.you);
      film.branch(scope, async glow => {
        await glow.to(chart.look, { pulse: 1 }, 700, ease.out);
        await glow.to(chart.look, { pulse: 0.15 }, 2600, ease.inOut);
      });
      await scope.wait(1900);
      film.hush();
      await scope.wait(3300);
      await film.read(scope, text.thisIsMine, 'line', spot.above, 1200);
      scope.to(chart.look, { signs: 0.85, title: 1 }, 3600, ease.soft);
      await film.fly(scope, film.view.wheel(), 4200, ease.inOut);
      await film.read(scope, text.gematria, 'line', spot.above, 1500);
      await scope.wait(3200);
    },
  };
})();
