(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const SEVENTH = 7;
  const ASTERN = -Math.PI * 0.62;
  const WISH_TIME = 2600;
  const NIGHTS = 14;
  const PULL = 62;
  const JOLTS = [[[1030, 20]], [[1080, 26], [1520, 16]], [[1800, 34], [2610, 18], [3690, 8]]];

  const createComet = film => {
    const { ink, size } = film;
    const comet = { x: 0, y: 0, size: 5, alpha: 0, tail: 0, angle: ASTERN, aura: 0, gather: 0 };

    const drawSparks = (ctx, now) => {
      const reach = comet.tail * size.unit;
      if (reach < 30) return;
      for (let i = 0; i < 16; i++) {
        const way = (now / (900 + (i % 5) * 210) + i * 0.131) % 1;
        const side = Math.sin(i * 12.9) * 11 * size.unit * way;
        const x = comet.x + Math.cos(comet.angle) * reach * way - Math.sin(comet.angle) * side;
        const y = comet.y + Math.sin(comet.angle) * reach * way + Math.cos(comet.angle) * side;
        Mazal.ink.glow(ctx, i % 2 ? 'warm' : 'ivory', x, y, (3 + (i % 4) * 1.6) * size.unit, Math.sin(way * Math.PI) * 0.7 * comet.alpha);
      }
    };

    const drawGathering = (ctx, now) => {
      if (comet.gather <= 0.003) return;
      for (let i = 0; i < 26; i++) {
        const turn = i * 2.4 + now / 2400;
        const way = (now / (1500 + (i % 5) * 170) + i * 0.137) % 1;
        const far = (1 - way) * (74 + (i % 7) * 13) * size.unit;
        const shine = Math.sin(way * Math.PI) * comet.gather * comet.alpha;
        Mazal.ink.glow(ctx, 'warm', comet.x + Math.cos(turn) * far, comet.y + Math.sin(turn) * far, 7 * size.unit, shine * 0.85);
      }
    };

    const remove = ink.add(8, (ctx, dt, now) => {
      if (comet.alpha <= 0.003) return;
      const flow = 1 + 0.05 * Math.sin(now / 90) + 0.04 * Math.sin(now / 37);
      const breath = 1 + 0.07 * Math.sin(now / 420) + comet.gather * 0.6;
      Mazal.ink.tail(ctx, comet.x, comet.y, {
        angle: comet.angle, length: comet.tail * size.unit * flow, width: comet.size * size.unit * 0.95, alpha: comet.alpha,
      });
      drawSparks(ctx, now);
      drawGathering(ctx, now);
      for (let i = 0; i < 2; i++) {
        const wave = (now / 3000 + i / 2) % 1;
        const strength = comet.aura * comet.alpha * (1 - comet.gather) * Math.min(1, wave * 9) * (1 - wave) ** 1.5;
        Mazal.ink.ring(ctx, comet.x, comet.y, (18 + 52 * ease.out(wave)) * size.unit, 0.6 * strength);
      }
      Mazal.ink.glow(ctx, 'warm', comet.x, comet.y, (96 + comet.gather * 90) * size.unit * breath, (0.3 + comet.gather * 0.4) * comet.alpha * Math.max(comet.aura, comet.gather));
      Mazal.ink.star(ctx, comet.x, comet.y, comet.size * size.unit * breath, comet.alpha, 'warm');
    });

    const place = at => Object.assign(comet, { x: at.x, y: at.y });

    return { comet, place, remove };
  };

  const glide = (scope, comet, goal, bend, ms, easing) => {
    const from = { x: comet.x, y: comet.y };
    return scope.tween(ms, easing, x => {
      const to = goal();
      const swing = Math.sin(Math.PI * x) * bend;
      comet.x = mix(from.x, to.x, x) + swing;
      comet.y = mix(from.y, to.y, x);
    });
  };

  const placeBed = (film, scope) => {
    const box = document.createElement('div');
    box.className = 'bed-box';
    box.dataset.ownTouch = '';
    film.part('stage').append(box);
    const bed = Mazal.bed.create(box, { sleeper: film.text.sleeper });
    scope.defer(() => {
      bed.destroy();
      box.remove();
    });
    const lift = { y: 0, alpha: 1 };
    const show = () => {
      box.style.transform = `translate(-50%, -50%) translateY(${lift.y * film.size.height}px)`;
      box.style.opacity = lift.alpha;
    };
    show();
    scope.each(show);
    return { bed, box, lift };
  };

  const centerOf = element => {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };

  const climbFrom = bed => {
    const box = bed.el.getBoundingClientRect();
    return { x: box.left + box.width * 0.95, y: box.top + box.height * 0.88 };
  };

  const tapSleeper = (film, scope, bed, patience) => scope.task(finish => {
    const inner = film.stage.openScope();
    inner.on(bed.sleeper, 'click', finish, false);
    inner.on(bed.sleeper, 'pointerup', finish, false);
    film.guide(inner, patience, () => centerOf(bed.sleeper));
    film.offer(inner, 14000, finish);
    return inner.close;
  });

  const threePushes = async (film, scope, bed) => {
    const { text, spot, sound } = film;
    const hint = film.say(scope, text.touchSleeper, 'hint', spot.hint);
    for (const [i, murmur] of text.murmurs.entries()) {
      await tapSleeper(film, scope, bed, i === 0 ? 1100 : 3600);
      film.buzz([10, 16, 30][i]);
      sound.squeeze();
      if (i < 2) film.branch(scope, async sleepy => {
        await sleepy.wait(260);
        sound.sigh();
      });
      if (i === 1) hint.leave();
      film.branch(scope, async body => {
        let passed = 0;
        for (const [moment, strength] of JOLTS[i]) {
          await body.wait(moment - passed);
          passed = moment;
          film.buzz(strength);
        }
      });
      await scope.until(bed.push(murmur));
    }
    sound.slip();
  };

  const fall = async (film, scope, flyer, bed, lift) => {
    const { comet, place } = flyer;
    const { size, sound, text, spot } = film;
    place(bed.fallPoint());
    Object.assign(comet, { alpha: 0, size: 9, tail: 150, angle: -Math.PI / 2 });
    scope.to(comet, { alpha: 1 }, 160, ease.out);
    scope.to(comet, { size: 4.4 }, 900, ease.inOut);
    film.branch(scope, async streak => {
      await streak.to(comet, { tail: 270, angle: ASTERN }, 1300, ease.out);
      await streak.wait(1100);
      await streak.to(comet, { tail: 128 }, 2100, ease.inOut);
    });
    film.buzz([14, 50, 24]);
    sound.shooting();
    scope.to(lift, { y: -0.75, alpha: 0 }, 1900, ease.inOut);
    film.fly(scope, film.view.open(1.1, 52), 5200, ease.inOut);
    const tellHow = async () => {
      await scope.wait(900);
      await film.read(scope, text.fallingStar, 'line', spot.high, 400);
    };
    const from = { x: comet.x, y: comet.y };
    const sweep = scope.tween(4300, ease.out, x => {
      const swoop = Math.sin(Math.PI * x);
      comet.x = mix(from.x, size.width * 0.5, x) + swoop * size.width * 0.04;
      comet.y = mix(from.y, size.height * 0.6, x) + swoop * size.height * 0.1;
    });
    await Promise.all([tellHow(), sweep]);
  };

  const holdAndWish = (film, scope, flyer) => scope.task(finish => {
    const { comet } = flyer;
    const { touch, size, sound, text } = film;
    const inner = film.stage.openScope();
    const home = { x: comet.x / size.width, y: comet.y / size.height };
    let held = false;
    let glow = null;
    let pulse = 0;
    let full = 0;

    const release = () => {
      if (!held) return;
      held = false;
      if (glow) glow.release();
      glow = null;
      if (full < 0.3) return;
      inner.close();
      finish();
    };
    const hold = () => {
      held = true;
      pulse = 0;
      glow = sound.gather(full);
      film.buzz(12);
    };

    inner.each((dt, now) => {
      full = clamp(full + (held ? dt / WISH_TIME : -dt / 1400), 0, 1);
      comet.gather = ease.soft(full);
      comet.x = home.x * size.width + Math.sin(now / 1700) * 7 * size.unit;
      comet.y = home.y * size.height + Math.sin(now / 1250) * 6 * size.unit;
      if (!held) return;
      if (glow) glow.set(full);
      pulse += dt;
      if (pulse > 950) {
        pulse = 0;
        film.buzz(9);
      }
    });
    inner.defer(touch.on('press', state => {
      if (film.distance(state, comet) < 125 * size.unit) hold();
    }));
    inner.defer(touch.on('lift', release));
    if (touch.state.down && film.distance(touch.state, comet) < 125 * size.unit) hold();
    const wishNow = () => {
      full = 1;
      inner.close();
      finish();
    };
    const follow = film.handle(inner, text.wishStar, wishNow);
    inner.each(() => follow(comet));
    inner.to(comet, { aura: 1, size: 5.6 }, 900, ease.soft);
    film.guide(inner, 3200, () => ({ x: comet.x, y: comet.y }));
    film.offer(inner, 24000, wishNow);
    return inner.close;
  });

  const sendWish = async (film, scope, flyer) => {
    const { comet } = flyer;
    const { size, sound, dust } = film;
    const wish = createComet(film);
    scope.defer(wish.remove);
    wish.place(comet);
    Object.assign(wish.comet, { size: 5, alpha: 1, tail: 40, angle: Math.PI * 0.56 });
    scope.to(wish.comet, { tail: 250 }, 1100, ease.in);
    film.buzz([16, 60, 16, 60, 45]);
    sound.wish();
    dust.burst(comet.x, comet.y, 26, 170 * size.unit, 'warm');
    scope.to(comet, { gather: 0, aura: 0, size: 4.4, tail: 70 }, 1100, ease.out);
    await glide(scope, wish.comet, () => ({ x: size.width * 0.66, y: size.height * 0.1 }), size.width * -0.05, 2300, ease.inOut);
    dust.burst(wish.comet.x, wish.comet.y, 22, 100 * size.unit, 'ivory');
    scope.to(wish.comet, { tail: 0 }, 700, ease.out);
    await scope.to(wish.comet, { size: 9 }, 260, ease.out);
    scope.to(wish.comet, { size: 3.4 }, 1900, ease.inOut);
    return wish.comet;
  };

  const nights = film => {
    const { ink, size } = film;
    const look = { alpha: 0, passed: 0 };
    const remove = ink.add(8, (ctx, dt, now) => {
      if (look.alpha <= 0.003) return;
      const gap = 25 * size.unit;
      const middle = size.height * (size.wide ? 0.86 : 0.8);
      for (let i = 0; i < NIGHTS; i++) {
        const x = size.width / 2 + (3 - (i % 7)) * gap;
        const y = middle + (Math.floor(i / 7) - 0.5) * gap;
        const lit = clamp(look.passed - i, 0, 1);
        const pop = 1 + 1.1 * Math.sin(Math.PI * lit);
        Mazal.ink.ring(ctx, x, y, 4.2 * size.unit, 0.42 * look.alpha * (1 - lit));
        if (lit <= 0) continue;
        Mazal.ink.glow(ctx, 'warm', x, y, 17 * size.unit * pop, 0.5 * lit * look.alpha);
        Mazal.ink.star(ctx, x, y, (2.5 + 0.2 * Math.sin(now / 500 + i)) * size.unit * pop, lit * look.alpha, 'warm');
      }
    });
    return { look, remove };
  };

  const twoWeeks = async (film, scope) => {
    const { text, spot, size, sound } = film;
    const calendar = nights(film);
    scope.defer(calendar.remove);
    const mine = film.say(scope, text.quilt.mine, 'line', spot.high);
    scope.to(calendar.look, { alpha: 1 }, 500, ease.soft);
    await scope.wait(500);
    for (let i = 1; i <= NIGHTS; i++) {
      sound.pluck(0.12 + (i / NIGHTS) * 0.3);
      film.buzz(5);
      await scope.to(calendar.look, { passed: i }, 165, ease.out);
    }
    await scope.wait(500);
    const place = { x: spot.high.x - (70 * size.unit) / size.width, y: spot.high.y + (38 * size.unit) / size.height };
    const aside = film.say(scope, text.quilt.aside, 'aside', place);
    sound.squeeze();
    film.buzz(12);
    await scope.wait(2700);
    mine.leave();
    aside.leave();
    await scope.to(calendar.look, { alpha: 0 }, 600, ease.soft);
  };

  const pullQuilt = (film, scope, bed, patience) => scope.task(finish => {
    const inner = film.stage.openScope();
    const reach = film.size.unit;
    let from = null;
    const done = () => {
      from = null;
      finish();
    };
    const grab = event => {
      from = { x: event.clientX, y: event.clientY, pressed: true };
      bed.sleeper.setPointerCapture(event.pointerId);
      film.buzz(6);
    };
    const drag = event => {
      if (!from && event.buttons) from = { x: event.clientX, y: event.clientY, pressed: false };
      if (!from) return;
      const across = event.clientX - from.x;
      bed.stretch((across * 0.4) / reach);
      if (Math.hypot(across, event.clientY - from.y) > PULL * reach) done();
    };
    inner.on(bed.sleeper, 'pointerdown', grab, false);
    inner.on(bed.sleeper, 'pointermove', drag, false);
    const lift = () => {
      if (from && from.pressed) done();
      from = null;
      bed.stretch(0);
    };
    inner.on(bed.sleeper, 'pointerup', lift, false);
    inner.on(bed.sleeper, 'pointercancel', lift, false);
    inner.on(bed.sleeper, 'click', event => event.detail === 0 && done(), false);
    film.guide(inner, patience, t => bed.pointOn(mix(272, 168, t), 214));
    film.offer(inner, 14000, done);
    return inner.close;
  });

  const threePulls = async (film, scope, bed) => {
    const { text, spot, sound } = film;
    const hint = film.say(scope, text.quilt.hint, 'hint', spot.hint);
    for (const [i, murmur] of text.quilt.murmurs.entries()) {
      await pullQuilt(film, scope, bed, i === 0 ? 1100 : 3200);
      film.buzz([12, 18, 26][i]);
      sound.paper();
      if (i === 1) hint.leave();
      film.branch(scope, async body => {
        if (i < 2) {
          await body.wait(420);
          sound.squeeze();
          return;
        }
        await body.wait(880);
        sound.slip();
        film.buzz([30, 40, 16]);
        await body.wait(1860);
        sound.pluck(0.5);
      });
      await scope.until(bed.pull(murmur));
    }
  };

  const secondBlanket = async (film, scope, bed) => {
    const { text, spot, size, sound, dust } = film;
    await film.read(scope, text.quilt.open, 'line', spot.high, 300);
    const gift = film.say(scope, text.quilt.gift, 'line', spot.high);
    await scope.wait(700);
    sound.paper();
    film.branch(scope, async landing => {
      await landing.wait(1840);
      sound.land();
      film.buzz(16);
    });
    await scope.until(bed.gift());
    gift.leave();
    await scope.wait(500);
    await twoWeeks(film, scope);

    const ask = film.say(scope, text.quilt.ask, 'line', spot.high);
    await scope.wait(1700);
    sound.sigh();
    await scope.until(bed.share(text.quilt.hint));
    await scope.wait(900);
    ask.leave();
    await scope.wait(500);
    const really = film.say(scope, text.quilt.really, 'line', spot.high);
    await threePulls(film, scope, bed);
    await scope.wait(500);
    really.leave();
    await scope.wait(600);

    const warming = scope.until(bed.warm());
    warming.catch(() => {});
    await film.read(scope, text.quilt.thread, 'line', spot.high, 700);
    const middle = bed.pointOn(272, 190);
    sound.knot(0);
    film.buzz([10, 60, 14]);
    dust.burst(middle.x, middle.y, 14, 90 * size.unit, 'warm');
    await film.read(scope, text.quilt.warm, 'line', spot.high, 1100);
    await warming;
  };

  scenes.bed = {
    stand: film => {
      const { chart, sky } = film;
      chart.fill();
      Object.assign(chart.look, { word: 1, signs: 0.85, title: 1 });
      Object.assign(sky.look, { limit: 4.9, milky: 0.7 });
      film.settle(film.view.wheel());
    },
    play: async (film, scope) => {
      const { chart, sky, spot, text, sound, song } = film;
      song.hold(0.35);
      await film.read(scope, text.wait, 'line', spot.above, 500);
      scope.to(chart.look, { signs: 0, title: 0, numerals: 1, thread: 0.42 }, 1300, ease.soft);
      scope.to(sky.look, { limit: 6, milky: 1 }, 2600, ease.soft);
      const about = film.say(scope, text.aboutSeven, 'line', spot.high);
      const dive = film.fly(scope, film.view.star(SEVENTH, 13, 0.55), 3900, ease.inOut);
      await scope.wait(1100);
      scope.to(chart.look, { numerals: 0 }, 600, ease.soft);
      const seven = film.say(scope, text.seven, 'soft', spot.under);
      await dive;
      const { bed, lift } = placeBed(film, scope);
      song.lull(3);
      await scope.wait(500);
      scope.to(chart.look, { word: 0 }, 900, ease.soft);
      about.leave();
      seven.leave();
      await scope.until(bed.appear());
      await threePushes(film, scope, bed);

      const flyer = createComet(film);
      scope.defer(flyer.remove);
      await fall(film, scope, flyer, bed, lift);
      const hurry = film.say(scope, text.makeAWish, 'line', spot.high);
      await scope.wait(1300);
      const how = film.say(scope, text.holdTheStar, 'hint', spot.low);
      await holdAndWish(film, scope, flyer);
      hurry.leave();
      how.leave();
      const wish = await sendWish(film, scope, flyer);
      await film.read(scope, text.wishFlies, 'line', spot.high, 700);
      await film.read(scope, text.wishBelieve, 'line', spot.high, 500);

      scope.to(lift, { y: 0, alpha: 1 }, 2600, ease.inOut);
      scope.to(flyer.comet, { tail: 0 }, 1500, ease.soft);
      const gliding = glide(scope, flyer.comet, () => climbFrom(bed), 26 * film.size.unit, 2700, ease.inOut);
      gliding.catch(() => {});
      await scope.wait(1900);
      const back = film.say(scope, text.climbsBack, 'line', spot.high);
      await gliding;
      scope.to(flyer.comet, { alpha: 0 }, 420, ease.out);
      sound.land();
      await scope.until(bed.climbBack());
      film.buzz(12);
      await scope.wait(2600);
      back.leave();
      scope.to(wish, { alpha: 0 }, 900, ease.soft);
      await scope.wait(500);
      await secondBlanket(film, scope, bed);
      await scope.until(bed.vanish());
    },
  };

  Mazal.createComet = createComet;
})();
