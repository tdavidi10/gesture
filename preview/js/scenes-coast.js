(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const { BOX, PLACES } = Mazal.coast;
  const HORIZON = 0.62;
  const CRUISE = 0.27;
  const ROLLS_ON = 0.42;
  const BLANKET = 0.29;
  const DAY = [[-1, 1, 0.5], [0, 1.44, 0.82], [1, 1.24, 0.8], [2, 1.05, 0.77], [3, 0.87, 0.5]];

  const dayAt = at => {
    const i = clamp(Math.floor(at) + 1, 0, DAY.length - 2);
    const [from, to] = [DAY[i], DAY[i + 1]];
    const x = clamp((at - from[0]) / (to[0] - from[0]), 0, 1);
    return { t: mix(from[1], to[1], x), sunX: mix(from[2], to[2], x) };
  };

  const blend = (from, to, x) => {
    const read = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    const [a, b] = [read(from), read(to)];
    return `rgb(${a.map((value, i) => Math.round(mix(value, b[i], x))).join(',')})`;
  };

  const FAR = { pier: 1.2, birds: 1.35 };

  const MIDDLE = [
    { place: 0, x: 96, y: 0.052, paint: (ctx, x, y, unit, now) => Mazal.coast.pier(ctx, x, y, unit * 0.92, now) },
    { place: 1, x: 128, y: 0.074, paint: (ctx, x, y, unit, now) => Mazal.coast.surfer(ctx, x + Math.sin(now / 4200) * 16 * unit, y, unit, now) },
    { place: 1.5, x: 0, y: 0.03, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit, now, ['#ffffff', '#f6e3cb']) },
    { place: 3, x: -148, y: 0.022, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit * 0.8, now + 700, ['#fff1dc', '#f5b9a0']) },
    { place: 3, x: -92, y: 0.04, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit * 1.15, now, ['#fff6e6', '#f2a48f']) },
    { place: 3, x: 128, y: 0.062, paint: (ctx, x, y, unit, now) => Mazal.coast.seaLions(ctx, x, y, unit * 0.95, now) },
  ];

  const NEAR = [
    { place: -1, x: -160, y: 0, palm: 0 },
    { place: -0.62, x: 0, y: 0, palm: 1 },
    { place: -0.45, x: 0, y: 0, palm: 2 },
    { place: -0.25, x: 0, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.lifeguard(ctx, x, y, unit * 1.1) },
    { place: 0, x: -196, y: 0, palm: 1 },
    { place: 0, x: -262, y: 0, palm: 2 },
    { place: 0.28, x: 0, y: 0, palm: 0 },
    { place: 0.5, x: 0, y: 0, palm: 1 },
    { place: 0.6, x: 0, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.umbrella(ctx, x, y, unit) },
    { place: 1, x: -146, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.boards(ctx, x, y, unit) },
    { place: 1, x: 226, y: 0, palm: 2 },
    { place: 1.4, x: 0, y: 0, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit) },
    { place: 1.62, x: 0, y: 0, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit * 0.8) },
    { place: 2, x: -128, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit * 1.05) },
    { place: 2.35, x: 0, y: 0, palm: 1 },
    { place: 2.52, x: 0, y: 0, palm: 0 },
    { place: 2.7, x: 0, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.lifeguard(ctx, x, y, unit * 1.1) },
    { place: 3, x: 246, y: 0, palm: 0 },
  ];

  const PALMS = [[232, 0.1, 5], [204, -0.09, 21], [262, 0.05, 9]];

  const createCoast = film => {
    const { ink, size, sky, stage } = film;
    const look = { at: -1, speed: 0, rise: 0, alpha: 1, riders: 1, sitters: 0, kite: 0, string: 1, roll: 0, warm: 0 };
    const roll = Mazal.coast.dice(41);
    const specks = Array.from({ length: 54 }, () => ({ x: roll(), y: roll(), size: 0.7 + roll() * 1.6, tone: Math.floor(roll() * 4) }));
    let sheets = [];
    let palms = [];
    let scale = 0;

    const unit = () => size.unit * (size.wide ? 1.2 : 1);
    const wide = () => Math.min(unit(), (size.height * 0.342 - 84.4 * size.unit - 8) / 178);
    const gap = () => Math.max(640 * wide(), size.width / 2 + BOX.half * wide());
    const sunk = () => (1 - look.rise) * size.height * 0.34;
    const base = () => size.height * sky.dawn.horizon;
    const beach = () => base() + size.height * 0.12 + sunk();
    const floor = () => base() + size.height * 0.162 + sunk();
    const ratio = Math.min(devicePixelRatio, 2);

    const develop = i => {
      if (scale !== wide()) {
        scale = wide();
        sheets = [];
        palms = [];
      }
      if (i < PLACES.length) sheets[i] = sheets[i] || Mazal.coast.develop(PLACES[i], scale, ratio);
      else palms[i - PLACES.length] = palms[i - PLACES.length] || Mazal.coast.growPalm(PALMS[i - PLACES.length][0] * unit(), PALMS[i - PLACES.length][1], PALMS[i - PLACES.length][2], ratio);
    };
    const getReady = async scope => {
      for (let i = 0; i < PLACES.length + PALMS.length; i++) {
        develop([4, 5, 6, 0, 1, 2, 3][i]);
        await scope.wait(90);
      }
    };

    const slide = (place, pace) => size.width / 2 + (look.at - place) * gap() * pace;
    const seen = (x, reach) => x > -reach && x < size.width + reach;
    const ground = () => look.at * gap() * 1.75;

    const roadY = x => {
      const far = (x - ground()) / unit();
      return base() + sunk() + size.height * 0.187 + (Math.sin(far / 88) * 3 + Math.sin(far / 41 + 1) * 1.1) * unit();
    };
    const carX = () => size.width * (size.wide ? 0.56 : 0.65);
    const car = () => ({ x: carX(), y: roadY(carX()) });
    const sitters = () => ({ x: size.width * (size.wide ? 0.4 : BLANKET), y: floor() + 1 * unit() });

    const paintFar = (ctx, now) => {
      const u = wide();
      PLACES.forEach((place, i) => {
        const x = slide(i, 1);
        if (!seen(x, BOX.half * u)) return;
        develop(i);
        ctx.globalAlpha = look.alpha;
        ctx.drawImage(sheets[i], x - BOX.half * u, base() - BOX.above * u, BOX.half * 2 * u, (BOX.above + BOX.below) * u);
        ctx.globalAlpha = 1;
      });
      const flock = slide(2, FAR.birds) + (Math.sin(now / 9000) * 40 + 20) * u;
      if (seen(flock, 160 * u)) {
        for (let i = 0; i < 7; i++) {
          const rank = Math.ceil(i / 2);
          const side = i % 2 ? 1 : -1;
          const flap = Math.sin(now / 420 - rank * 0.7) * 0.5 + 0.1;
          Mazal.coast.gull(ctx, flock + (rank * 21 * side + rank * 7) * u, base() - (190 - rank * 9 - Math.sin(now / 1900) * 5) * u, 10.5 * u, flap, 'rgba(74,60,76,.85)');
        }
      }
      for (const [place, away, height, span, beat] of [[-1, 60, 96, 11, 0], [-1, 104, 84, 8, 2], [0, 84, 158, 8, 1], [1, -120, 150, 10, 3], [1, -88, 168, 7, 5], [3, -60, 128, 9, 4], [3, -24, 142, 7, 1]]) {
        const x = slide(place, FAR.birds) + (away + Math.sin(now / 5200 + beat) * 22) * u;
        if (seen(x, 30 * u)) Mazal.coast.gull(ctx, x, base() - (height + Math.sin(now / 2300 + beat) * 6) * u, span * u, Math.sin(now / 330 + beat) * 0.4 * (0.5 + 0.5 * Math.sin(now / 2600 + beat)), 'rgba(58,60,78,.6)');
      }
      for (const item of MIDDLE) {
        const x = slide(item.place, FAR.pier) + item.x * u;
        if (seen(x, 150 * u)) item.paint(ctx, x, base() + size.height * item.y, u, now);
      }
    };

    const shore = (now, away, height, beat) => {
      const u = unit();
      const points = [];
      for (let x = -24; x <= size.width + 24; x += 14) {
        const far = (x - ground()) / u;
        points.push({ x, y: beach() + away + (Math.sin(far / 74 + beat) * 5 + Math.sin(far / 31 + beat * 2.3 + now / 2100) * 2.2 + height) * u });
      }
      return points;
    };
    const fillBelow = (ctx, points, paint) => {
      ctx.beginPath();
      ctx.moveTo(-30, size.height + 10);
      points.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.lineTo(size.width + 30, size.height + 10);
      ctx.closePath();
      ctx.fillStyle = paint;
      ctx.fill();
    };

    const paintBeach = (ctx, now) => {
      const u = unit();
      const top = beach();
      if (top > size.height + 60 * u) return;
      const warm = look.warm;
      const breath = stage.calm ? 0 : Math.sin(now / 1500);
      const water = shore(now, 0, breath * 6 - 1, 0);
      const wet = shore(now, 0, 9, 0);
      const dry = shore(now, 0, 21, 0.6);

      const shallow = ctx.createLinearGradient(0, top - 46 * u, 0, top + 14 * u);
      shallow.addColorStop(0, 'rgba(150,214,216,0)');
      shallow.addColorStop(1, warm > 0.5 ? 'rgba(246,190,168,.62)' : 'rgba(164,226,222,.66)');
      ctx.fillStyle = shallow;
      ctx.fillRect(-10, top - 46 * u, size.width + 20, 62 * u);
      fillBelow(ctx, wet, blend('#d8bd93', '#b98372', warm));
      ctx.save();
      ctx.beginPath();
      ctx.rect(-10, top - 30 * u, size.width + 20, 60 * u);
      ctx.clip();
      const shine = ctx.createLinearGradient(0, top - 12 * u, 0, top + 18 * u);
      shine.addColorStop(0, warm > 0.5 ? 'rgba(243,186,166,.9)' : 'rgba(166,226,222,.9)');
      shine.addColorStop(1, warm > 0.5 ? 'rgba(250,214,190,.5)' : 'rgba(210,240,232,.5)');
      ctx.beginPath();
      ctx.moveTo(-30, top - 40 * u);
      water.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.lineTo(size.width + 30, top - 40 * u);
      ctx.closePath();
      ctx.fillStyle = shine;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      foam(ctx, water, 4.6 * u, 0.95);
      foam(ctx, shore(now, 0, breath * 4 - 15, 1.7), 2.4 * u, 0.55);
      foam(ctx, shore(now, 0, breath * 2.4 - 28, 3.1), 1.5 * u, 0.36);

      const sand = ctx.createLinearGradient(0, top, 0, size.height);
      sand.addColorStop(0, blend('#f8ead0', '#efc3a0', warm));
      sand.addColorStop(0.35, blend('#f3ddb6', '#e3ab8a', warm));
      sand.addColorStop(1, blend('#e9c994', '#c98a78', warm));
      fillBelow(ctx, dry, sand);
      const span = size.width + 60;
      const tones = ['rgba(255,250,236,.85)', 'rgba(170,128,92,.4)', 'rgba(240,150,130,.6)', 'rgba(140,104,82,.32)'];
      for (const speck of specks) {
        const x = (((speck.x * span + ground()) % span) + span) % span - 30;
        ctx.fillStyle = tones[speck.tone];
        ctx.beginPath();
        ctx.ellipse(x, top + (32 + speck.y * 210) * u, speck.size * 1.5 * u, speck.size * 0.8 * u, speck.x * 3, 0, 7);
        ctx.fill();
      }
    };
    const foam = (ctx, points, width, alpha) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(255,253,247,${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };

    const paintNear = ctx => {
      const u = unit();
      for (const item of NEAR) {
        const x = slide(item.place, 1.75) + item.x * u;
        if (!seen(x, 140 * u)) continue;
        const y = floor() + item.y * size.height;
        if (item.palm === undefined) {
          item.paint(ctx, x, y, u);
          continue;
        }
        develop(PLACES.length + item.palm);
        const { sheet, half, tall } = palms[item.palm];
        ctx.fillStyle = 'rgba(96,66,60,.2)';
        ctx.beginPath();
        ctx.ellipse(x + 13 * u, y + 1 * u, 26 * u, 3.4 * u, 0, 0, 7);
        ctx.fill();
        ctx.drawImage(sheet, x - half, y - tall + 3 * u, half * 2, tall);
      }
    };

    const kitePath = now => {
      const u = unit();
      const from = sitters();
      const wind = stage.calm ? 0 : 1;
      const radius = 40 * u;
      const middle = {
        x: size.width * (size.wide ? 0.54 : 0.63) + Math.sin(now / 1700) * 7 * u * wind,
        y: base() - size.height * 0.132 + Math.sin(now / 1250) * 5 * u * wind,
      };
      const lean = 0.16 + Math.sin(now / 1500) * 0.07 * wind;
      const place = ({ x, y }) => ({
        x: middle.x + (x * Math.cos(lean) - y * Math.sin(lean)) * radius,
        y: middle.y + (x * Math.sin(lean) + y * Math.cos(lean)) * radius,
      });
      const string = clamp(look.kite / 0.45, 0, 1);
      const tip = place({ x: 0, y: 1 });
      const hand = { x: from.x + 29 * u, y: from.y - 25 * u };
      const cord = Mazal.ink.sagging(hand, tip, film.distance(hand, tip) * 0.13);
      const points = cord.slice(0, Math.max(2, Math.ceil(cord.length * string)));
      const heart = clamp((look.kite - 0.45) / 0.55, 0, 1);
      return { points, heart: heart > 0.004 ? Mazal.ours.heartTo(heart, place) : [] };
    };

    const paintUs = (ctx, now) => {
      const u = unit();
      const road = [];
      for (let x = -20; x <= size.width + 20; x += 12) road.push({ x, y: roadY(x) });
      Mazal.ink.thread(ctx, road, { width: 3.1 * u, alpha: look.alpha, glow: 0 });

      if (look.sitters > 0.003) {
        const spot = sitters();
        ctx.save();
        ctx.translate(spot.x - 4 * u, spot.y + 2 * u);
        ctx.scale(-1, 1);
        ctx.globalAlpha = clamp(look.sitters, 0, 1);
        Mazal.coast.umbrella(ctx, 0, 0, u * 1.08);
        ctx.restore();
        const nod = Math.sin(now / 900) * 0.05;
        const hop = Math.sin(Math.PI * clamp(look.sitters, 0, 1)) * 26 * u;
        const from = car();
        const x = clamp(look.sitters, 0, 1);
        Mazal.coast.starling(ctx, { x: mix(from.x - 6 * u, spot.x - 20 * u, x), y: mix(from.y - 36 * u, spot.y - 18 * u, x) - hop, size: mix(16, 20, x) * u, who: 'him', turn: 0.12 + nod, open: true, wave: 0.15 });
        Mazal.coast.starling(ctx, { x: mix(from.x + 21 * u, spot.x + 13 * u, x), y: mix(from.y - 36 * u, spot.y - 18 * u, x) - hop * 1.2, size: mix(17, 21.5, x) * u, who: 'her', turn: -0.14 + nod, open: false, wave: 0.55 });
      }
      const wind = clamp(look.speed / CRUISE, 0, 1);
      const at = car();
      Mazal.coast.car(ctx, {
        ...at, unit: u, pitch: Math.atan2(roadY(at.x + 30 * u) - roadY(at.x - 30 * u), 60 * u), roll: look.roll,
        wind, riders: look.sitters > 0.003 ? 0 : 1, now, bounce: wind * Math.sin(now / 64) * 0.7,
      });
      if (look.kite > 0.003) {
        const { points, heart } = kitePath(now);
        Mazal.ink.thread(ctx, points, { width: 2.2 * u, alpha: look.string, glow: 0 });
        if (heart.length > 1) Mazal.ink.thread(ctx, heart, { width: 4 * u, alpha: look.string, glow: 0.5 });
      }
    };

    const remove = ink.add(20, (ctx, dt, now) => {
      if (look.alpha <= 0.003) return;
      look.roll -= (look.speed * gap() * 1.75 * dt) / 1000 / (11 * unit());
      look.warm = clamp((1.16 - sky.dawn.t) / 0.28, 0, 1);
      paintFar(ctx, now);
      paintBeach(ctx, now);
      paintNear(ctx);
      paintUs(ctx, now);
      if (look.warm > 0.01) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(255,132,98,${0.12 * look.warm})`;
        ctx.fillRect(0, 0, size.width, size.height);
        ctx.globalCompositeOperation = 'source-over';
      }
    });
    return { look, car, sitters, kitePath, getReady, remove };
  };

  const drive = (film, scope, coast, goal, label) => scope.task(finish => {
    const { touch, sound } = film;
    const { look } = coast;
    const inner = film.stage.openScope();
    const from = look.at;
    let alone = false;
    let hum = null;
    const set = () => {
      if (hum) return;
      hum = sound.thread(0.1);
      film.buzz(10);
    };
    inner.defer(() => hum && hum.release());
    inner.each(dt => {
      const seconds = Math.min(dt, 60) / 1000;
      const left = goal - look.at;
      const going = touch.state.down || alone || (look.at - from) / (goal - from) > ROLLS_ON;
      if (going) set();
      const wanted = going ? Math.min(CRUISE, left * 1.9 + 0.014) : 0;
      look.speed = mix(wanted, look.speed, Math.exp(-seconds / (wanted > look.speed ? 0.6 : 0.3)));
      look.at = Math.min(goal, look.at + look.speed * seconds);
      if (hum) hum.set(clamp(0.1 + (0.5 * look.speed) / CRUISE, 0, 1));
      if (goal - look.at > 0.002) return;
      Object.assign(look, { at: goal, speed: 0 });
      inner.close();
      finish();
    });
    const goAlone = () => (alone = true);
    const follow = film.handle(inner, label, goAlone);
    const middle = () => ({ x: coast.car().x, y: coast.car().y - 16 * film.size.unit });
    inner.each(() => follow(middle()));
    film.guide(inner, 1500, middle);
    film.offer(inner, 15000, goAlone);
    return inner.close;
  });

  scenes.coast = {
    score: 0,
    stand: film => Mazal.morningStand(film),
    play: async (film, scope) => {
      const { sky, sound, spot, size, dust } = film;
      const text = film.text.coast;
      const coast = createCoast(film);
      scope.defer(coast.remove);
      const { look } = coast;
      const page = () => ({ x: 0.5, y: size.wide ? 0.27 : 0.278 });
      film.branch(scope, coast.getReady);
      const sea = sound.sea(0.5);
      scope.defer(sea.release);
      const day = scope.each(() => Object.assign(sky.dawn, dayAt(look.at)));

      scope.to(look, { rise: 1 }, 2600, ease.out);
      await scope.wait(1300);
      const opening = film.say(scope, text.remember, 'line', spot.high);
      await scope.wait(2700);
      sea.set(1);
      let leaving = [opening];

      for (const [i, stop] of text.stops.entries()) {
        const hint = film.say(scope, stop.drive, 'hint', spot.hint);
        const setOff = film.branch(scope, async start => {
          while (look.speed < 0.04) await start.wait(60);
          hint.leave();
          leaving.forEach(line => line.leave());
          if (i) return;
          await start.wait(800);
          leaving = [film.say(scope, text.greeting, 'hand', spot.high)];
        });
        await drive(film, scope, coast, i, stop.drive);
        setOff.close();
        hint.leave();
        leaving.forEach(line => line.leave());
        sound.star(3 + i * 2);
        film.buzz([14, 50, 14]);
        await scope.wait(350);
        const name = film.say(scope, stop.name, 'place', spot.top);
        await scope.wait(900);
        const letter = film.say(scope, stop.letter, 'page', page());
        const pen = sound.pen((letter.count * 85) / 1000);
        scope.defer(pen.release);
        await scope.wait(1500 + letter.count * 265);
        leaving = [name, letter];
      }
      leaving.forEach(line => line.leave());

      day();
      scope.to(sky.dawn, { t: 0.735 }, 7600, ease.soft);
      await scope.wait(500);
      sound.squeeze();
      await scope.to(look, { sitters: 1 }, 760, ease.inOut);
      sound.land();
      film.buzz(18);
      await scope.wait(700);
      const hum = sound.thread(0.3);
      scope.defer(hum.release);
      await scope.to(look, { kite: 1 }, 3600, ease.inOut);
      hum.release();
      sound.bloom();
      const { heart } = coast.kitePath(film.stage.clock.now);
      dust.burst(heart[0].x, heart[0].y, 18, 130 * size.unit, 'warm');
      film.buzz([30, 270, 34]);
      const closing = film.say(scope, text.closing, 'hand', spot.high);
      await scope.wait(2300);
      const signature = film.say(scope, Mazal.personal.signature || text.signature, 'murmur', spot.under);
      await scope.wait(5600);
      closing.leave();
      signature.leave();
      sea.set(0);
      scope.to(look, { string: 0 }, 1500, ease.soft);
      scope.to(sky.dawn, { t: 1 }, 5200, ease.inOut);
      await scope.to(sky.dawn, { horizon: 1.3 }, 5200, ease.inOut);
      sea.release();
      coast.remove();
    },
  };
})();
