(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const { TUB, FLAVORS } = Mazal.ours;
  const TURN = Math.PI * 2;
  const SCOOPS = 5;
  const STIRS = 2.4;
  const LOOP = 4700;

  const title = (film, scope, name) => film.say(scope, name, 'small', film.spot.top);

  const createPlane = film => {
    const { ink, size } = film;
    const flight = { alpha: 0, shown: 0, pull: 0, way: 0, away: 0, heart: 0, beat: 0, scale: 1 };
    const heart = () => {
      const radius = Math.min(size.width * 0.36, size.height * 0.19);
      const grown = radius * (1 + flight.beat * 0.07);
      const middle = { x: size.width / 2, y: size.height * (size.wide ? 0.6 : 0.575) };
      return { radius, middle, place: ({ x, y }) => ({ x: middle.x + x * grown, y: middle.y + y * grown }) };
    };
    const rest = () => {
      const { radius, middle } = heart();
      return { x: middle.x, y: middle.y + radius };
    };
    const leaving = x => {
      const from = rest();
      const u = size.unit;
      const corners = [from, { x: from.x, y: from.y + 74 * u }, { x: from.x - size.width * 0.3, y: from.y + 60 * u }, { x: -90 * u, y: from.y - 170 * u }];
      const at = axis => (1 - x) ** 3 * corners[0][axis] + 3 * x * (1 - x) ** 2 * corners[1][axis] + 3 * x * x * (1 - x) * corners[2][axis] + x ** 3 * corners[3][axis];
      return { x: at('x'), y: at('y') };
    };
    const where = () => {
      if (flight.away > 0) return leaving(flight.away);
      const from = rest();
      if (flight.way <= 0) return { x: from.x, y: from.y - flight.pull * 26 * size.unit };
      const points = Mazal.ours.heartTo(flight.way, heart().place);
      const at = points[points.length - 1];
      const settle = 1 - clamp(flight.way * 14, 0, 1);
      return { x: at.x, y: at.y - settle * flight.pull * 26 * size.unit };
    };
    const heading = () => {
      if (flight.away > 0) {
        const from = leaving(Math.max(0, flight.away - 0.01));
        const to = leaving(Math.min(1, flight.away + 0.01));
        return Math.atan2(to.y - from.y, to.x - from.x) + Math.PI / 2;
      }
      if (flight.way <= 0.002) return 0;
      const { place } = heart();
      const behind = Mazal.ours.heartTo(flight.way - 0.012, place);
      const ahead = Mazal.ours.heartTo(flight.way + 0.012, place);
      const from = behind[behind.length - 1];
      const to = ahead[ahead.length - 1];
      return Math.atan2(to.y - from.y, to.x - from.x) + Math.PI / 2;
    };
    let turn = 0;
    const remove = ink.add(20, (ctx, dt) => {
      flight.beat *= Math.exp(-dt / 260);
      if (flight.heart > 0.003 && flight.way > 0.004) {
        const points = Mazal.ours.heartTo(flight.way, heart().place);
        if (points.length > 1) Mazal.ink.thread(ctx, points, { width: 2.7 * size.unit, alpha: flight.heart, glow: 1 + flight.beat });
      }
      const goal = heading();
      turn += Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn)) * (1 - Math.exp(-dt / 70));
      const at = where();
      Mazal.ours.plane(ctx, { ...at, size: 60 * size.unit * flight.scale, turn, alpha: flight.alpha, shown: flight.shown, unit: size.unit });
    });
    return { flight, rest, where, remove };
  };

  const takeOff = (film, scope, craft) => scope.task(finish => {
    const { touch, size, text } = film;
    const { flight } = craft;
    const inner = film.stage.openScope();
    let from = null;
    const go = () => {
      inner.close();
      finish();
    };
    const press = state => {
      from = { x: state.x, y: state.y };
      film.buzz(8);
    };
    if (touch.state.down) press(touch.state);
    inner.defer(touch.on('press', press));
    inner.defer(touch.on('move', state => {
      if (from && from.y - state.y > 64 * size.unit) go();
    }));
    inner.defer(touch.on('lift', (state, event) => {
      if (event.type === 'pointerup' && film.distance(state, craft.where()) < 80 * size.unit) go();
      from = null;
    }));
    inner.each(dt => {
      const goal = from && touch.state.down ? clamp((from.y - touch.state.y) / (64 * size.unit), 0, 1) : 0;
      flight.pull = mix(goal, flight.pull, Math.exp(-dt / 60));
    });
    const follow = film.handle(inner, text.ours.pilots.hint, go);
    inner.each(() => follow(craft.where()));
    film.guide(inner, 1500, x => ({ x: craft.rest().x, y: craft.rest().y - x * 120 * size.unit }));
    film.offer(inner, 14000, go);
    return inner.close;
  });

  const pilots = async (film, scope) => {
    const { sound, spot, dust, size } = film;
    const text = film.text.ours.pilots;
    const craft = createPlane(film);
    scope.defer(craft.remove);
    const { flight } = craft;
    const name = title(film, scope, text.name);
    flight.alpha = 1;
    sound.star(2);
    scope.to(flight, { shown: 1 }, 1700, ease.inOut);
    await scope.wait(700);
    const forecast = film.say(scope, text.forecast, 'line', spot.high);
    await scope.wait(1300);
    const hint = film.say(scope, text.hint, 'hint', spot.hint);
    await takeOff(film, scope, craft);
    hint.leave();
    forecast.leave();
    film.buzz([12, 30, 26]);
    sound.shooting();
    flight.heart = 1;
    const hum = sound.thread(0.35);
    scope.defer(hum.release);
    scope.to(flight, { scale: 0.46 }, 900, ease.inOut);
    film.branch(scope, async talk => {
      await talk.wait(1300);
      await film.read(talk, text.again, 'line', spot.high, 300);
    });
    await scope.to(flight, { way: 1 }, LOOP, ease.linear);
    hum.release();
    const at = craft.rest();
    dust.burst(at.x, at.y, 22, 150 * size.unit, 'warm');
    sound.pluck(0.8);
    sound.star(8);
    flight.beat = 1;
    film.buzz([30, 90, 30]);
    film.branch(scope, async exit => {
      await exit.to(flight, { away: 1 }, 1500, ease.linear);
      flight.alpha = 0;
    });
    await scope.wait(900);
    const love = film.say(scope, text.love, 'hand', spot.high);
    await scope.wait(1300);
    flight.beat = 1;
    sound.heartbeat(0.8);
    film.buzz([30, 270, 34]);
    await scope.wait(3400);
    love.leave();
    name.leave();
    await scope.to(flight, { heart: 0 }, 900, ease.soft);
    craft.remove();
  };

  const createTub = film => {
    const { ink, size } = film;
    const look = { alpha: 1, shown: 0, eaten: 0, last: 0, wrap: 0, shake: 0 };
    const scoops = [];
    const radius = () => Math.min(size.height * 0.053, size.width * 0.14);
    const base = () => ({ x: size.width / 2, y: size.height * 0.83, radius: radius(), alpha: look.alpha, shown: look.shown, eaten: look.eaten, unit: size.unit, shake: look.shake });
    const lean = now => Math.sin(now / 560) * 0.0036 * scoops.length + Math.sin(now / 1330) * 0.0022 * scoops.length;
    const spotOf = (i, now) => Mazal.ours.scoopSpot(base(), i, lean(now));
    const bite = () => {
      const { x, y, radius: r } = base();
      return { x, y: y - r * mix(TUB - 0.9, TUB + 2.1, look.last) };
    };
    const middle = () => {
      const { x, y, radius: r } = base();
      return look.last > 0.4 ? bite() : { x, y: y - r * TUB * 0.5 };
    };
    const label = (ctx, i, now) => {
      const age = clamp((now - scoops[i].since) / 420, 0, 1);
      if (scoops[i].fall < 1) return;
      const at = spotOf(i, now);
      const side = i % 2 ? -1 : 1;
      ctx.font = `500 ${14 * size.unit}px Heebo, Roboto, Arial, sans-serif`;
      ctx.textAlign = side > 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.direction = 'ltr';
      ctx.fillStyle = `rgba(${Mazal.ink.IVORY},${0.84 * look.alpha * scoops[i].alpha * age})`;
      ctx.fillText(FLAVORS[i].name, at.x + side * radius() * (1.2 + 0.25 * (1 - ease.out(age))), at.y);
    };
    const remove = ink.add(20, (ctx, dt, now) => {
      const pint = base();
      if (look.last > 0.003) {
        const at = bite();
        Mazal.ink.glow(ctx, 'warm', at.x, at.y, 128 * size.unit * (1 + 0.08 * Math.sin(now / 300)), 0.75 * look.last * look.alpha);
      }
      Mazal.ours.tubInside(ctx, pint);
      if (look.last > 0.003) {
        const at = bite();
        const grown = pint.radius * 0.94;
        Mazal.ours.lastSpoon(ctx, { ...at, foot: pint.y - pint.radius, radius: grown, alpha: look.alpha });
        Mazal.ours.scoop(ctx, at.x, at.y - grown * 0.3, grown * 0.84, 0, look.alpha, 0);
      }
      scoops.forEach((scoop, i) => {
        const at = spotOf(i, now);
        const age = (now - scoop.since) / 1000;
        const squash = scoop.fall < 1 ? -0.07 : 0.24 * Math.exp(-age * 5) * Math.cos(age * 21);
        const drop = (1 - scoop.fall) * 300 * size.unit;
        Mazal.ours.scoop(ctx, at.x, at.y - drop, pint.radius * scoop.size, i, look.alpha * scoop.alpha, squash);
        label(ctx, i, now);
      });
      Mazal.ours.tub(ctx, pint);
      if (look.wrap > 0.01) Mazal.ours.wrap(ctx, { ...pint, alpha: look.alpha * look.wrap }, look.wrap);
    });
    return { look, scoops, radius, spotOf, middle, remove };
  };

  const tapTub = (film, scope, treat, label, patience) => scope.task(finish => {
    const { touch, size } = film;
    const inner = film.stage.openScope();
    const go = () => {
      inner.close();
      finish();
    };
    const top = () => (treat.scoops.length ? treat.spotOf(treat.scoops.length - 1, film.stage.clock.now).y : treat.middle().y);
    inner.defer(touch.on('lift', (state, event) => {
      const beside = Math.abs(state.x - size.width / 2) < 110 * size.unit;
      if (event.type === 'pointerup' && beside && state.y > top() - 90 * size.unit) go();
    }));
    const follow = film.handle(inner, label, go);
    inner.each(() => follow(treat.middle()));
    film.guide(inner, patience, treat.middle);
    film.offer(inner, 13000, go);
    return inner.close;
  });

  const addScoop = async (film, scope, treat) => {
    const { sound, stage, dust, size } = film;
    const scoop = { fall: 0, alpha: 0, size: 1, since: 0 };
    const i = treat.scoops.push(scoop) - 1;
    scope.to(scoop, { alpha: 1 }, 160, ease.out);
    await scope.to(scoop, { fall: 1 }, 330, ease.in);
    scoop.since = stage.clock.now;
    sound.land();
    sound.star(2 + i * 2);
    film.buzz(16);
    const at = treat.spotOf(i, stage.clock.now);
    dust.burst(at.x, at.y + treat.radius() * 0.6, 7, 110 * size.unit, i % 2 ? 'warm' : 'ivory');
  };

  const eatAll = async (film, scope, treat) => {
    const { sound, stage, dust, size } = film;
    while (treat.scoops.length) {
      const i = treat.scoops.length - 1;
      const at = treat.spotOf(i, stage.clock.now);
      dust.burst(at.x, at.y, 6, 90 * size.unit, 'ivory');
      sound.pluck(0.35);
      film.buzz(9);
      await scope.to(treat.scoops[i], { alpha: 0, size: 0.55 }, 200, ease.out);
      treat.scoops.pop();
      await scope.wait(70);
    }
    for (const [i, goal] of [0.4, 0.7, 1].entries()) {
      sound.pluck(0.3);
      film.buzz(9);
      scope.to(treat.look, { eaten: goal }, 170, ease.out);
      await scope.to(treat.look, { shake: i % 2 ? -0.05 : 0.05 }, 110, ease.out);
      await scope.to(treat.look, { shake: 0 }, 150, ease.soft);
    }
  };

  const iceCream = async (film, scope) => {
    const { sound, spot, dust, size } = film;
    const text = film.text.ours.iceCream;
    const treat = createTub(film);
    scope.defer(treat.remove);
    const name = title(film, scope, text.name);
    sound.star(4);
    scope.to(treat.look, { shown: 1 }, 1500, ease.inOut);
    film.branch(scope, async tie => {
      await tie.wait(1100);
      await tie.to(treat.look, { wrap: 1 }, 700, ease.out);
    });
    await scope.wait(1200);
    const hint = film.say(scope, text.hint, 'hint', spot.hint);
    let count = null;
    for (const [i, message] of text.counts.entries()) {
      await tapTub(film, scope, treat, text.hint, i ? 1700 : 1200);
      hint.leave();
      if (count) count.makeWay();
      const landing = addScoop(film, scope, treat);
      await scope.wait(240);
      count = film.say(scope, message, 'line', spot.reason);
      await landing;
      await scope.wait(160);
    }
    while (treat.scoops.length < SCOOPS) {
      await scope.wait(230);
      await addScoop(film, scope, treat);
    }
    await scope.wait(2300);
    count.leave();
    await eatAll(film, scope, treat);
    scope.to(treat.look, { last: 1 }, 900, ease.soft);
    const love = film.say(scope, text.love, 'hand', spot.high);
    await scope.wait(1500);
    const take = film.say(scope, text.take, 'hint', spot.hint);
    await tapTub(film, scope, treat, text.take, 900);
    take.leave();
    const at = treat.middle();
    dust.burst(at.x, at.y, 40, 260 * size.unit, 'warm');
    sound.bloom();
    film.buzz([14, 40, 24]);
    await scope.to(treat.look, { alpha: 0 }, 260, ease.out);
    treat.remove();
    await scope.wait(1500);
    love.leave();
    name.leave();
    await scope.wait(800);
  };

  const createPan = film => {
    const { ink, size } = film;
    const dish = { alpha: 1, shown: 0, cooked: 0, turn: 0, eggs: [0, 0, 0], spoon: 0 };
    const held = { x: 0.34, y: -0.3 };
    const radius = () => Math.min(size.width * 0.29, size.height * 0.165);
    const middle = () => ({ x: size.width / 2, y: size.height * 0.6 });
    const tip = () => ({ x: middle().x + held.x * radius(), y: middle().y + held.y * radius() });
    const remove = ink.add(20, (ctx, dt, now) => {
      Mazal.ours.pan(ctx, { ...dish, ...middle(), radius: radius(), unit: size.unit }, now);
      const at = tip();
      Mazal.ours.spoon(ctx, at.x, at.y, { unit: size.unit, radius: radius(), alpha: dish.spoon * dish.alpha });
    });
    return { dish, held, radius, middle, tip, remove };
  };

  const stir = (film, scope, stove) => scope.task(finish => {
    const { touch, text, sound } = film;
    const { dish, held } = stove;
    const inner = film.stage.openScope();
    let hum = null;
    let angle = null;
    let last = null;
    let speed = 0;
    let alone = false;
    let popped = 0;

    const quiet = () => {
      if (hum) hum.release();
      hum = null;
      angle = null;
      last = null;
    };
    const mixIn = (swing, way) => {
      dish.turn += swing;
      speed = Math.min(1, speed + Math.abs(swing) * 0.7);
      dish.cooked = Math.min(1, dish.cooked + Math.max(Math.abs(swing) / (STIRS * TURN), way / (stove.radius() * 17)));
    };
    const hold = () => {
      hum = hum || sound.thread(0.2);
      film.buzz(6);
    };
    const move = state => {
      const from = stove.middle();
      const x = (state.x - from.x) / stove.radius();
      const y = (state.y - from.y) / stove.radius();
      const far = Math.hypot(x, y) || 0.001;
      const near = Math.min(far, 0.68) / far;
      Object.assign(held, { x: x * near, y: y * near });
      const now = Math.atan2(y, x);
      const swing = angle === null || far < 0.1 ? 0 : Math.atan2(Math.sin(now - angle), Math.cos(now - angle));
      const way = last ? film.distance(state, last) : 0;
      if (way > 0) mixIn(clamp(swing, -0.6, 0.6), way);
      angle = now;
      last = { x: state.x, y: state.y };
    };
    if (touch.state.down) hold();
    inner.defer(touch.on('press', state => {
      if (alone) return;
      hold();
      move(state);
    }));
    inner.defer(touch.on('move', state => {
      if (!alone && touch.state.down) move(state);
    }));
    inner.defer(touch.on('lift', quiet));
    inner.defer(quiet);
    inner.each(dt => {
      if (alone) {
        const swing = dt / 210;
        const way = Math.atan2(held.y, held.x) + swing;
        Object.assign(held, { x: Math.cos(way) * 0.5, y: Math.sin(way) * 0.5 });
        mixIn(swing, 0);
      }
      speed *= Math.exp(-dt / 260);
      if (hum) hum.set(clamp(0.15 + speed, 0, 1));
      const goal = Math.floor(clamp((dish.cooked - 0.22) / 0.24, 0, 3));
      while (popped < goal) {
        const mine = popped++;
        sound.land();
        sound.star(3 + mine * 3);
        film.buzz(18);
        scope.tween(620, ease.linear, x => (dish.eggs[mine] = x));
      }
      if (dish.cooked < 1) return;
      inner.close();
      finish();
    });
    const stirAlone = () => (alone = true);
    const follow = film.handle(inner, text.ours.shakshuka.hint, stirAlone);
    inner.each(() => follow(stove.middle()));
    film.guide(inner, 1500, x => {
      const from = stove.middle();
      const way = -0.72 + x * TURN;
      return { x: from.x + Math.cos(way) * stove.radius() * 0.5, y: from.y + Math.sin(way) * stove.radius() * 0.5 };
    });
    film.offer(inner, 15000, stirAlone);
    return inner.close;
  });

  const shakshuka = async (film, scope) => {
    const { sound, spot, dust, size } = film;
    const text = film.text.ours.shakshuka;
    const stove = createPan(film);
    scope.defer(stove.remove);
    const { dish } = stove;
    const name = title(film, scope, text.name);
    sound.star(6);
    scope.to(dish, { shown: 1 }, 1700, ease.inOut);
    await scope.wait(1300);
    const aside = film.say(scope, text.aside, 'murmur', { x: 0.5, y: spot.top.y + (size.wide ? 0.06 : 0.047) });
    scope.to(dish, { spoon: 1 }, 700, ease.soft);
    await scope.wait(1100);
    const hint = film.say(scope, text.hint, 'hint', spot.hint);
    await stir(film, scope, stove);
    hint.leave();
    aside.leave();
    scope.to(dish, { spoon: 0 }, 700, ease.soft);
    sound.knot(1);
    film.buzz([16, 40, 16]);
    await scope.wait(900);
    await film.read(scope, text.michelin, 'line', spot.high, 500);

    const medal = Mazal.createComet(film);
    scope.defer(medal.remove);
    const { comet } = medal;
    const goal = () => ({ x: size.width / 2, y: stove.middle().y - stove.radius() * 1.3 });
    const from = { x: size.width * 0.9, y: -30 * size.unit };
    medal.place(from);
    Object.assign(comet, { alpha: 1, size: 3.6, tail: 90 });
    const comfort = film.say(scope, text.star, 'line', spot.high);
    await scope.wait(900);
    await scope.tween(2100, ease.inOut, x => {
      const to = goal();
      const at = { x: mix(from.x, to.x, x), y: mix(from.y, to.y, x) + Math.sin(Math.PI * x) * 60 * size.unit };
      if (x > 0.01 && x < 0.99) comet.angle = Math.atan2(comet.y - at.y, comet.x - at.x);
      medal.place(at);
      comet.tail = 90 * (1 - x);
    });
    scope.each(() => medal.place(goal()));
    dust.burst(comet.x, comet.y, 26, 170 * size.unit, 'warm');
    sound.wish();
    film.buzz([20, 60, 34]);
    scope.to(comet, { aura: 1 }, 900, ease.soft);
    await scope.to(comet, { size: 8 }, 300, ease.out);
    scope.to(comet, { size: 5.2 }, 1500, ease.inOut);
    await scope.wait(1300);
    comfort.leave();
    await scope.wait(620);
    const you = film.say(scope, text.you, 'title', spot.high);
    await scope.wait(3000);
    you.leave();
    name.leave();
    scope.to(comet, { alpha: 0, aura: 0 }, 900, ease.soft);
    await scope.to(dish, { alpha: 0 }, 900, ease.soft);
    stove.remove();
    medal.remove();
  };

  const together = async (film, scope) => {
    const { ink, size, spot, sound, text } = film;
    const all = { alpha: 1, plane: 0, tub: 0, pan: 0, thread: 0 };
    const places = () => {
      const near = size.wide ? 0.16 : 0.31;
      const height = size.height * (size.wide ? 0.6 : 0.56);
      return [
        { x: size.width * (0.5 + near), y: height - 16 * size.unit },
        { x: size.width * 0.5, y: height + 14 * size.unit },
        { x: size.width * (0.5 - near), y: height - 16 * size.unit },
      ];
    };
    const remove = ink.add(20, (ctx, dt, now) => {
      if (all.alpha <= 0.003) return;
      const u = size.unit;
      const [air, sweet, stove] = places();
      const bob = i => Math.sin(now / 1100 + i * 2) * 3 * u;
      const hung = [{ x: size.width + 20, y: air.y - 104 * u }, { x: air.x, y: air.y - 70 * u }, { x: sweet.x, y: sweet.y - 84 * u }, { x: stove.x, y: stove.y - 70 * u }, { x: -20, y: stove.y - 104 * u }];
      const garland = hung.slice(1).flatMap((to, i) => Mazal.ink.sagging(hung[i], to, film.distance(hung[i], to) * 0.13).slice(i ? 1 : 0));
      const drawn = Math.max(2, Math.ceil(garland.length * all.thread));
      if (all.thread > 0.01) Mazal.ink.thread(ctx, garland.slice(0, drawn), { width: 2.5 * u, alpha: all.alpha, glow: 0.9 });
      Mazal.ours.plane(ctx, { x: air.x, y: air.y + bob(0), size: 42 * u, turn: -0.5, alpha: all.alpha, shown: all.plane, unit: u });
      const pint = { x: sweet.x, y: sweet.y + 46 * u + bob(1), radius: 21 * u, alpha: all.alpha, shown: all.tub, eaten: 0, unit: u * 0.8, shake: 0 };
      Mazal.ours.tubInside(ctx, pint);
      for (let i = 0; i < 2; i++) {
        const grown = clamp(all.tub * 4 - 1.4 - i * 0.7, 0, 1);
        const at = Mazal.ours.scoopSpot(pint, i, 0);
        if (grown > 0) Mazal.ours.scoop(ctx, at.x, at.y, pint.radius * ease.back(grown), i, all.alpha * grown, 0);
      }
      Mazal.ours.tub(ctx, pint);
      Mazal.ours.pan(ctx, { x: stove.x - 7 * u, y: stove.y - 4 * u + bob(2), radius: 37 * u, alpha: all.alpha, shown: all.pan, cooked: clamp(all.pan * 2 - 1, 0, 1), turn: now / 5000, eggs: [1, 1, 1].map((x, i) => clamp(all.pan * 4 - 2.6 - i * 0.4, 0, 1)), unit: u * 0.8 }, now);
      ctx.font = `400 ${14.5 * u}px "Frank Ruhl Libre", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [all.plane, all.tub, all.pan].forEach((shown, i) => {
        ctx.fillStyle = `rgba(${Mazal.ink.IVORY},${0.82 * all.alpha * clamp(shown * 2 - 1, 0, 1)})`;
        ctx.fillText(text.ours.names[i], places()[i].x, places()[i].y + (i === 1 ? 72 : 78) * u);
      });
    });
    scope.defer(remove);
    scope.to(all, { thread: 1 }, 2600, ease.inOut);
    for (const [i, key] of ['plane', 'tub', 'pan'].entries()) {
      sound.star(3 + i * 3);
      scope.to(all, { [key]: 1 }, 1500, ease.inOut);
      await scope.wait(620);
    }
    const close = film.say(scope, text.ours.close, 'line', spot.high);
    await scope.wait(5400);
    close.leave();
    await scope.to(all, { alpha: 0 }, 1200, ease.soft);
    remove();
  };

  scenes.ours = {
    stand: film => {
      film.settle(film.view.open(1.1, 52));
    },
    play: async (film, scope) => {
      const { sky, song, spot, text } = film;
      if (!song.state.lulled) song.lull(3);
      film.fly(scope, film.view.open(1.7, 50), 16000, ease.inOut);
      scope.to(sky.look, { limit: 5.6, milky: 0.75 }, 3000, ease.soft);
      await film.read(scope, text.ours.open, 'line', spot.high, 700);
      await pilots(film, scope);
      await iceCream(film, scope);
      await shakshuka(film, scope);
      await together(film, scope);
    },
  };
})();
