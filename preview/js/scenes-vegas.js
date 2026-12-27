(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const { STOPS, LEVER, knob } = Mazal.vegas;
  const CAUGHT = 0.62;
  const TAPPED = 0.1;

  const pullLever = (film, scope, coast, label) => scope.task(finish => {
    const { touch, sound, stage } = film;
    const { slot } = coast;
    const inner = stage.openScope();
    let from = null;
    let goal = 0;
    let held = 0;
    let alone = false;
    let fresh = false;
    let notch = 0;
    let hum = null;
    const quiet = () => {
      if (hum) hum.release();
      hum = null;
    };
    const done = () => {
      quiet();
      inner.close();
      finish();
    };
    const grab = state => {
      from = state.y - goal * LEVER.reach * coast.far();
      hum = hum || sound.thread(0.15);
      film.buzz(8);
    };
    inner.defer(quiet);
    if (touch.state.down) grab(touch.state);
    inner.defer(touch.on('press', state => {
      fresh = true;
      grab(state);
    }));
    inner.defer(touch.on('move', state => {
      if (from === null) return;
      goal = clamp((state.y - from) / (LEVER.reach * coast.far()), 0, 1);
    }));
    inner.defer(touch.on('lift', () => {
      alone = alone || (fresh && goal < TAPPED);
      from = null;
      held = 0;
      goal = 0;
      quiet();
    }));
    inner.each(dt => {
      held = touch.state.down ? held + dt : 0;
      if (alone || held > 1100) goal = Math.min(1, goal + dt / 420);
      slot.pull = mix(goal, slot.pull, Math.exp(-dt / 55));
      const step = Math.floor(slot.pull * 7);
      if (step !== notch) film.buzz(6);
      notch = step;
      if (hum) hum.set(clamp(0.15 + slot.pull * 0.8, 0, 1));
      if (slot.pull > CAUGHT) done();
    });
    const at = pull => coast.fromStrip(knob(pull));
    const goAlone = () => (alone = true);
    const follow = film.handle(inner, label, goAlone);
    inner.each(() => follow(at(slot.pull)));
    film.guide(inner, 1300, at);
    film.offer(inner, 14000, goAlone);
    return inner.close;
  });

  const spin = async (film, scope, slot) => {
    const { sound } = film;
    const ticking = STOPS.map(() => 0);
    const stop = scope.each(() => slot.spins.forEach((at, k) => {
      const tick = Math.floor(at / 3);
      if (tick !== ticking[k]) sound.pluck();
      ticking[k] = tick;
    }));
    await Promise.all(STOPS.map(async (goal, k) => {
      const reel = { at: 0 };
      const follow = scope.each(() => (slot.spins[k] = reel.at));
      await scope.to(reel, { at: goal }, 1900 + k * 1050, ease.out);
      slot.spins[k] = goal;
      follow();
      sound.knot(k);
      sound.star(3 + k * 3);
      film.buzz([26, 30, 14]);
    }));
    stop();
  };

  Mazal.goToVegas = async (film, scope, coast, words) => {
    const { sound, spot, dust, size, touch } = film;
    const { slot } = coast;
    const name = film.say(scope, words.name, 'place', spot.top);
    await scope.wait(700);
    const opening = film.say(scope, words.open, 'line', spot.high);
    await scope.wait(2300);
    const hint = film.say(scope, words.pull, 'hint', spot.hint);
    await pullLever(film, scope, coast, words.pull);
    hint.leave();
    sound.squeeze();
    film.branch(scope, async down => {
      await down.to(slot, { pull: 1 }, 160, ease.out);
      await down.wait(160);
      await down.to(slot, { pull: 0 }, 520, ease.back);
    });
    await spin(film, scope, slot);

    opening.leave();
    scope.each(() => (slot.finger = touch.state.down ? coast.toStrip(touch.state).x : null));
    sound.sunrise();
    sound.bloom();
    film.buzz([30, 40, 30, 40, 30, 40, 120]);
    scope.to(slot, { win: 1 }, 500, ease.out);
    scope.to(slot, { power: 1 }, 1500, ease.out);
    const middle = coast.fromStrip({ x: 0, y: Mazal.vegas.REEL.y });
    dust.burst(middle.x, middle.y, 46, 330 * size.unit, 'warm');
    await scope.wait(900);
    const luck = film.say(scope, words.luck, 'title', spot.high);
    await scope.wait(4200);
    luck.leave();
    await scope.wait(620);
    const prize = film.say(scope, words.prize, 'hand', spot.high);
    sound.heartbeat(0.8);
    film.buzz([30, 270, 34]);
    dust.burst(coast.car().x, coast.car().y - 40 * size.unit, 14, 110 * size.unit, 'warm');
    await scope.wait(5200);
    scope.to(slot, { power: 0 }, 1800, ease.soft);
    name.leave();
    prize.leave();
  };
})();
