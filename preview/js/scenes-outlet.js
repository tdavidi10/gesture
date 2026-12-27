(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const { DOOR, BENCH, LOADED } = Mazal.outlet;
  const ROUNDS = 5;
  const OPENS = 14;
  const INSIDE = { x: DOOR.x, y: -20 };
  const FRONT = { x: DOOR.x + 24, y: -19 };
  const BESIDE = { x: BENCH.x - 72, y: -19 };
  const SAT = { x: BENCH.x, y: -33 };
  const HAUL = [
    { round: 0, x: -31, y: 0, size: 21, tilt: -0.04, tone: 0, behind: true },
    { round: 1, x: 30, y: 0, size: 21, tilt: 0.05, tone: 1, behind: true },
    { round: 1, x: -47, y: 3, size: 17, tilt: -0.08, tone: 4, behind: false },
    { round: 2, x: -13, y: 5, size: 22, tilt: 0.03, tone: 2, behind: false },
    { round: 2, x: 12, y: 6, size: 21, tilt: -0.04, tone: 0, behind: false },
    { round: 3, x: -30, y: -23, size: 18, tilt: 0.07, tone: 5, behind: false },
    { round: 3, x: 29, y: -23, size: 18, tilt: -0.07, tone: 4, behind: false },
    { round: 3, x: -17, y: -19, size: 15, tilt: -0.05, tone: 3, behind: false },
    { round: 4, x: 17, y: -17, size: 16, tilt: 0.06, tone: 6, behind: false },
    { round: 4, x: -28, y: -43, size: 15, tilt: -0.1, tone: 1, behind: false },
    { round: 4, x: 2, y: -48, size: 17, tilt: 0.11, tone: 0, behind: false, hat: true },
  ];

  const arc = (from, to, x, lift) => ({ x: mix(from.x, to.x, x), y: mix(from.y, to.y, x) - Math.sin(Math.PI * x) * lift });

  const createShop = (film, coast) => {
    const { size, stage } = film;
    const look = { him: 0, her: 0, out: 1, beside: 0, home: 0, sad: 0, hour: OPENS, perch: 0, fly: 0, rise: 0, open: 0 };
    const bags = [];
    const small = () => coast.unit() / coast.grand();

    const local = ({ x, y }) => {
      const at = coast.storeAt();
      return { x: (x - at.x) / coast.grand(), y: (y - at.y) / coast.grand() };
    };
    const toScreen = ({ x, y }) => {
      const at = coast.storeAt();
      return { x: at.x + x * coast.grand(), y: at.y + y * coast.grand() };
    };
    const his = () => {
      const seat = local(coast.seat('him'));
      const sat = { x: SAT.x, y: SAT.y - look.rise * 21 };
      return arc(arc(seat, sat, look.him, 34), seat, look.home, 40);
    };
    const hers = () => {
      const seat = local(coast.seat('her'));
      const stood = arc(INSIDE, arc(FRONT, BESIDE, look.beside, 12), look.out, 0);
      return arc(arc(seat, stood, look.her, 30), seat, look.home, 34);
    };
    const bagAt = item => {
      const landed = { x: BENCH.x + item.x, y: item.y - (item.hat ? look.rise * 24 : 0) };
      const thrown = arc({ x: FRONT.x + 8, y: -16 }, landed, ease.inOut(item.thrown), 58);
      if (item.loaded <= 0.001) return { ...thrown, size: item.size * mix(0.6, 1, Math.min(1, item.thrown * 2)) };
      const spot = LOADED[Math.min(item.order, LOADED.length - 1)];
      const goal = local(coast.onCar(spot));
      return { ...arc(landed, goal, ease.inOut(item.loaded), 46), size: mix(item.size, spot.size * small(), item.loaded) };
    };

    const paintBag = (ctx, item, now) => {
      if (item.thrown <= 0.001 || item.loaded >= 1) return;
      const age = (now - item.since) / 1000;
      const squash = item.thrown < 1 ? -0.08 : 0.2 * Math.exp(-age * 6) * Math.cos(age * 20);
      const at = bagAt(item);
      const spin = item.thrown < 1 ? (1 - item.thrown) * -1.5 : 0;
      Mazal.outlet.bag(ctx, { x: at.x, y: at.y, size: at.size, tilt: item.tilt + spin, squash, tone: item.tone });
    };

    const paintBehind = (ctx, now) => {
      const at = coast.storeAt();
      const u = coast.grand();
      if (at.x < -290 * u || at.x > size.width + 290 * u) return;
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.scale(u, u);
      const { him, her } = look;
      const away = look.home >= 1;
      const inDoor = her > 0 && !away && look.out < 1;
      const drawHer = () => {
        const spot = hers();
        const bob = Math.sin(now / 420) * 0.8;
        Mazal.coast.starling(ctx, { x: spot.x, y: spot.y + bob, size: mix(17.5 * small(), mix(14.5, 19.5, look.out), clamp(her * 2, 0, 1) * (1 - look.home)), who: 'her', turn: Math.sin(now / 380) * 0.07, open: look.beside < 0.5, wave: 0.2 + 0.25 * look.out, sad: 0 });
      };
      if (inDoor && look.out > 0.02) {
        ctx.save();
        if (look.out < 0.6) {
          ctx.beginPath();
          ctx.rect(DOOR.x - DOOR.half, -DOOR.tall, DOOR.half * 2, DOOR.tall);
          ctx.clip();
        }
        drawHer();
        ctx.restore();
      }
      Mazal.outlet.doors(ctx, look.open);
      if (inDoor && look.out >= 0.6) drawHer();
      Mazal.outlet.hands(ctx, look.hour);
      Mazal.outlet.evening(ctx, coast.look.late);
      if (him > 0 && !away) {
        bags.filter(item => item.behind).forEach(item => paintBag(ctx, item, now));
        const spot = his();
        const sigh = stage.calm ? 0 : Math.sin(now / 1100) * 0.9 * look.sad;
        Mazal.coast.starling(ctx, { x: spot.x, y: spot.y + sigh, size: mix(16.5 * small(), 19, clamp(him * 2, 0, 1) * (1 - look.home)), who: 'him', turn: look.sad * 0.1 + Math.sin(now / 1400) * 0.03, open: true, wave: mix(0.15, -0.35, look.sad), sad: look.sad });
        bags.filter(item => !item.behind).forEach(item => paintBag(ctx, item, now));
        if (look.perch > 0.003 && look.fly < 1) {
          const nest = bags.filter(item => item.round === ROUNDS - 1).some(item => item.thrown > 0.9) ? -68 : SAT.y - 18;
          const land = arc({ x: 150, y: -250 }, { x: BENCH.x + 1, y: nest }, ease.out(look.perch), 0);
          const gone = arc(land, { x: -190, y: -330 }, ease.in(look.fly), 0);
          const flying = look.perch < 1 || look.fly > 0;
          Mazal.outlet.pigeon(ctx, gone.x, gone.y, 13, flying ? Math.sin(now / 45) : 0, now);
        }
        if (look.beside > 0.6 && look.home <= 0) {
          const [him2, her2] = [his(), hers()];
          Mazal.ink.thread(ctx, Mazal.ink.sagging({ x: her2.x + 17, y: her2.y - 3 }, { x: him2.x - 16, y: him2.y - 3 }, 7), { width: 2.2, alpha: clamp((look.beside - 0.6) * 3, 0, 1), glow: 0 });
        }
      }
      if (her > 0 && !away && !inDoor) drawHer();
      ctx.restore();
    };
    coast.stand(paintBehind);

    return { look, bags, toScreen, his, hers };
  };

  const round = async (film, scope, coast, shop, count) => {
    const { sound, stage, dust, size } = film;
    const { look } = shop;
    scope.to(coast.look, { late: (count + 1) / ROUNDS }, 1300, ease.inOut);
    scope.to(look, { hour: OPENS + (count + 1) * 1.4 }, 1300, ease.inOut);
    sound.pluck();
    await scope.to(look, { open: 1 }, 180, ease.out);
    await scope.to(look, { out: 1 }, 240, ease.out);
    const haul = HAUL.filter(item => item.round === count);
    await Promise.all(haul.map(async (item, i) => {
      const bag = { ...item, order: shop.bags.length, thrown: 0, loaded: 0, since: 0 };
      shop.bags.push(bag);
      if (i) await scope.wait(i * 150);
      await scope.to(bag, { thrown: 1 }, 520, ease.linear);
      bag.since = stage.clock.now;
      sound.land();
      sound.star(2 + count * 2 + i);
      film.buzz(12);
      const at = shop.toScreen({ x: BENCH.x + item.x, y: item.y - 6 });
      dust.burst(at.x, at.y, 4, 70 * size.unit, 'warm');
    }));
    scope.to(look, { sad: Math.min(1, count * 0.36) }, 500, ease.soft);
    if (count === 2) scope.to(look, { perch: 1 }, 900, ease.linear);
    if (count === ROUNDS - 1) return;
    await scope.to(look, { out: 0 }, 240, ease.in);
    await scope.to(look, { open: 0 }, 180, ease.in);
  };

  const askAgain = (film, scope, shop, label, eager, giveUp) => scope.task(finish => {
    const { touch } = film;
    const inner = film.stage.openScope();
    let held = 0;
    const go = () => {
      inner.close();
      finish();
    };
    if (eager()) {
      go();
      return inner.close;
    }
    inner.defer(touch.on('press', go));
    inner.each(dt => {
      held = touch.state.down ? held + dt : 0;
      if (held > 700) go();
    });
    const middle = () => shop.toScreen({ x: DOOR.x, y: -DOOR.tall / 2 });
    const follow = film.handle(inner, label, go);
    inner.each(() => follow(middle()));
    film.guide(inner, 1500, middle);
    film.offer(inner, 13000, () => {
      giveUp();
      go();
    });
    return inner.close;
  });

  const goShopping = async (film, scope, coast, stop) => {
    const { sound, spot, dust, size, touch } = film;
    const { shop: words } = stop;
    const shop = createShop(film, coast);
    const { look } = shop;
    const name = film.say(scope, stop.name, 'place', spot.top);
    await scope.to(coast.look, { park: 1 }, 1100, ease.inOut);
    coast.look.seated = 0;
    sound.squeeze();
    scope.to(look, { her: 1 }, 620, ease.inOut);
    scope.to(look, { open: 1 }, 700, ease.inOut);
    await scope.wait(160);
    await scope.to(look, { him: 1 }, 700, ease.inOut);
    sound.land();
    film.buzz(12);
    let line = film.say(scope, words.open, 'line', spot.high);
    await scope.wait(500);
    await scope.to(look, { out: 0 }, 300, ease.in);
    await scope.to(look, { open: 0 }, 200, ease.in);
    await scope.wait(900);

    const hint = film.say(scope, words.tap, 'hint', spot.hint);
    let asked = 0;
    let alone = false;
    const count = touch.on('press', () => asked++);
    scope.defer(count);
    for (let i = 0; i < ROUNDS; i++) {
      await askAgain(film, scope, shop, words.tap, () => alone || asked > i, () => (alone = true));
      asked = Math.max(asked, i + 1);
      if (i === 1) hint.leave();
      line.leave();
      const run = round(film, scope, coast, shop, i);
      await scope.wait(420);
      line = film.say(scope, words.waits[i], 'line', spot.high);
      await run;
      await scope.wait(alone ? 1500 : 650);
    }
    count();
    hint.leave();
    await scope.wait(1500);

    line.leave();
    await scope.to(look, { beside: 1 }, 700, ease.inOut);
    sound.squeeze();
    scope.to(look, { fly: 1 }, 1100, ease.linear);
    scope.to(look, { sad: 0 }, 500, ease.soft);
    await scope.to(look, { rise: 1 }, 620, ease.back);
    const joy = shop.toScreen(shop.his());
    dust.burst(joy.x, joy.y - 14 * size.unit, 16, 130 * size.unit, 'warm');
    const joke = film.say(scope, words.joke, 'line', spot.high);
    sound.bloom();
    film.buzz([18, 50, 18]);
    await scope.wait(3500);
    joke.leave();
    await scope.wait(620);
    const love = film.say(scope, words.love, 'hand', spot.high);
    sound.heartbeat(0.8);
    film.buzz([30, 270, 34]);
    await scope.wait(3700);

    await Promise.all(shop.bags.map(async (bag, i) => {
      await scope.wait((shop.bags.length - 1 - i) * 95);
      await scope.to(bag, { loaded: 1 }, 520, ease.linear);
      coast.look.bags = Math.min(LOADED.length, coast.look.bags + 1);
      sound.star(3 + (i % 6));
      film.buzz(6);
    }));
    await scope.to(coast.look, { tied: 1 }, 600, ease.inOut);
    sound.pluck();
    await scope.to(look, { home: 1 }, 620, ease.inOut);
    coast.look.seated = 1;
    sound.land();
    film.buzz(12);
    await scope.to(coast.look, { park: 0 }, 900, ease.inOut);
    return [name, love];
  };

  Mazal.goShopping = goShopping;
})();
