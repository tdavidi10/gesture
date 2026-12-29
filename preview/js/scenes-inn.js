(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix } = Mazal;
  const { SIGN, ROOM } = Mazal.inn;
  const HITCH = -106;
  const POST = { x: -15, y: -27 };
  const NOSE = { x: -62, y: -4 };
  const PERCH = { him: { x: SIGN.x - 24, y: SIGN.top - 15 }, her: { x: SIGN.x + 22, y: SIGN.top - 16 } };

  const arc = (from, to, x, lift) => ({ x: mix(from.x, to.x, x), y: mix(from.y, to.y, x) - Math.sin(Math.PI * x) * lift });

  const createInn = (film, coast) => {
    const look = { neon: 0, lamps: 0, room: 0, flip: 0, inside: 0, view: 0, up: 0, home: 0, hitch: 0, tether: 0 };

    const toScreen = ({ x, y }) => {
      const at = coast.innAt();
      return { x: at.x + x * coast.lodge(), y: at.y + y * coast.lodge() };
    };
    const local = ({ x, y }) => {
      const at = coast.innAt();
      return { x: (x - at.x) / coast.lodge(), y: (y - at.y) / coast.lodge() };
    };
    const guest = who => {
      const seat = local(coast.seat(who));
      const door = { x: ROOM.x + (who === 'her' ? 5 : -5), y: ROOM.y + 5 };
      const small = coast.unit() / coast.lodge();
      const full = (who === 'her' ? 17.5 : 15.5) * small;
      const spot = arc(arc(arc(seat, door, look.inside, 46), PERCH[who], look.up, 34), seat, look.home, 60);
      const size = mix(mix(mix(full, 6, look.inside), who === 'her' ? 18 : 17, look.up), full, look.home);
      return { ...spot, size };
    };

    const paintGuests = (ctx, now) => {
      if (look.hitch > 0.003) {
        const car = coast.car();
        const u = coast.unit();
        const foot = { x: car.x + HITCH * u, y: car.y + 1 * u };
        ctx.save();
        ctx.translate(foot.x, foot.y);
        ctx.scale(u * 1.15, u * 1.15);
        Mazal.inn.rail(ctx, look.hitch);
        ctx.restore();
        if (look.tether > 0.003) {
          const [from, to] = [coast.onCar(NOSE), { x: foot.x + POST.x * u, y: foot.y + POST.y * u }];
          const rope = Mazal.ink.sagging(from, to, 15 * u);
          Mazal.ink.thread(ctx, rope.slice(0, Math.max(2, Math.ceil(rope.length * look.tether))), { width: 2.3 * u, alpha: 1, glow: 0 });
          if (look.tether >= 1) {
            for (const lean of [-0.5, 0.5]) {
              const loop = Array.from({ length: 13 }, (_, i) => {
                const way = (i / 12) * Math.PI * 2;
                return { x: to.x + (Math.sin(way) * 5.4 + lean * 5) * u, y: to.y + (Math.cos(way) * 4.2) * u };
              });
              Mazal.ink.thread(ctx, loop, { width: 2 * u, alpha: 1, glow: 0 });
            }
          }
        }
      }
      if (look.inside <= 0 || look.home >= 1) return;
      const at = coast.innAt();
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.scale(coast.lodge(), coast.lodge());
      Mazal.inn.bedroom(ctx, { grown: look.view, now, him: 1 });
      if (look.inside < 1 || look.up > 0) {
        const [him, her] = [guest('him'), guest('her')];
        const nod = Math.sin(now / 900) * 0.06;
        if (look.up >= 1 && look.home <= 0) {
          Mazal.ink.thread(ctx, Mazal.ink.sagging({ x: him.x + 15, y: him.y - 2 }, { x: her.x - 16, y: her.y - 2 }, 6), { width: 2.2, alpha: 1, glow: 0 });
        }
        Mazal.coast.starling(ctx, { ...him, who: 'him', turn: 0.08 + nod, open: true, wave: 0.2, sad: 0 });
        Mazal.coast.starling(ctx, { ...her, who: 'her', turn: -0.1 + nod, open: look.up < 1, wave: 0.35, sad: 0 });
      }
      ctx.restore();
    };
    coast.board(paintGuests, () => look);

    return { look, toScreen };
  };

  const askForLight = (film, scope, inn, label) => scope.task(finish => {
    const { touch } = film;
    const inner = film.stage.openScope();
    let held = 0;
    const done = () => {
      inner.close();
      finish();
    };
    const middle = () => inn.toScreen({ x: SIGN.x, y: (SIGN.top + SIGN.bottom) / 2 });
    inner.defer(touch.on('press', done));
    inner.each(dt => {
      held = touch.state.down ? held + dt : 0;
      if (held > 700) done();
    });
    const follow = film.handle(inner, label, done);
    inner.each(() => follow(middle()));
    film.guide(inner, 1500, middle);
    film.offer(inner, 13000, done);
    return inner.close;
  });

  const stayAtInn = async (film, scope, coast, stop) => {
    const { sound, spot, dust, size, sky, stage } = film;
    const { inn: words } = stop;
    const inn = createInn(film, coast);
    const { look } = inn;
    let tone = 'morning';
    const nightfall = scope.each(() => {
      const { sleep } = coast.look;
      coast.look.night = sleep;
      sky.look.stars = 0.75 * sleep;
      const wanted = sleep > 0.42 ? 'night' : 'morning';
      if (wanted !== tone) film.setTone(wanted);
      tone = wanted;
    });
    let line = null;
    const say = async (message, kind) => {
      if (line) await film.makeWay(scope, [line]);
      line = film.say(scope, message, kind, spot.high);
    };

    const name = film.say(scope, stop.name, 'place', spot.top);
    await say(words.open, 'line');
    scope.to(coast.look, { park: 1 }, 1100, ease.inOut);
    await scope.wait(900);
    await scope.to(coast.look, { sleep: 1 }, 2300, ease.inOut);

    const hint = film.say(scope, words.tap, 'hint', spot.hint);
    await askForLight(film, scope, inn, words.tap);
    hint.leave();
    sound.pluck();
    film.buzz([12, 60, 12, 40, 40]);
    scope.to(look, { lamps: 1 }, 900, ease.soft);
    for (const [neon, ms] of stage.calm ? [[1, 700]] : [[0.8, 60], [0.15, 90], [0.9, 70], [0.35, 110], [1, 160]]) await scope.to(look, { neon }, ms, ease.linear);
    sound.bloom();
    const lit = inn.toScreen({ x: SIGN.x, y: SIGN.top });
    dust.burst(lit.x, lit.y, 14, 130 * size.unit, 'warm');
    await scope.wait(1100);

    sound.squeeze();
    await scope.to(look, { flip: 1 }, 460, ease.inOut);
    film.buzz(12);
    await say(words.truth, 'line');
    await scope.wait(2100);

    await scope.to(look, { hitch: 1 }, 460, ease.back);
    sound.land();
    await scope.to(look, { tether: 1 }, 520, ease.inOut);
    sound.pluck();
    film.buzz(14);
    await say(words.tied, 'line');
    await scope.wait(900);
    for (let i = 0; i < 2; i++) {
      await scope.to(coast.look, { wink: 1 }, 90, ease.out);
      sound.squeeze();
      await scope.to(coast.look, { wink: 0 }, 190, ease.in);
    }
    await scope.wait(1500);

    coast.look.seated = 0;
    sound.squeeze();
    scope.to(look, { room: 1 }, 900, ease.soft);
    await scope.to(look, { inside: 1 }, 950, ease.inOut);
    sound.star(4);
    await say(words.room, 'line');
    await scope.wait(1500);
    sound.squeeze();
    await scope.to(look, { view: 1 }, 620, ease.back);
    film.buzz(16);
    await say(words.bed, 'line');
    await scope.wait(3000);

    await scope.to(look, { view: 0 }, 420, ease.in);
    sound.squeeze();
    scope.to(look, { room: 0.35 }, 900, ease.soft);
    await scope.to(look, { up: 1 }, 950, ease.inOut);
    sound.land();
    dust.burst(lit.x, lit.y - 14 * size.unit, 18, 130 * size.unit, 'warm');
    await say(words.rating, 'hand');
    sound.heartbeat(0.8);
    film.buzz([30, 270, 34]);
    await scope.wait(3500);
    await say(words.love, 'line');
    await scope.wait(2000);

    scope.to(look, { lamps: 0, neon: 0, room: 0 }, 1900, ease.inOut);
    await scope.to(coast.look, { sleep: 0 }, 2300, ease.inOut);
    await scope.to(look, { home: 1 }, 850, ease.inOut);
    coast.look.seated = 1;
    sound.land();
    film.buzz(12);
    await scope.to(look, { tether: 0 }, 300, ease.in);
    scope.to(look, { hitch: 0 }, 340, ease.in);
    await scope.to(coast.look, { park: 0 }, 900, ease.inOut);
    nightfall();
    Object.assign(coast.look, { night: 0, sleep: 0 });
    sky.look.stars = 0;
    film.setTone('morning');
    return [name, line];
  };

  Mazal.stayAtInn = stayAtInn;
})();
