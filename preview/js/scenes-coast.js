(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const scenes = (Mazal.scenes = Mazal.scenes || {});
  const { BOX, PLACES, DREAM } = Mazal.coast;
  const HORIZON = 0.62;
  const CRUISE = 0.27;
  const ROLLS_ON = 0.42;
  const BLANKET = 0.29;
  const DAY = [[-1, 1, 0.5], [0, 1.44, 0.82], [1, 0.88, 0.24], [2, 1.24, 0.8], [3, 1.13, 0.5], [4, 1.05, 0.77], [5, 1, 0.72], [6, 0.87, 0.5]];
  const INN = 1;
  const MATADOR = 3;
  const OUTLET = 5;
  const DUSK = 0.905;
  const DIEGO = 6;
  const ASIDE = 2200;
  const VEGAS = 7;
  const SUNSET = 0.735;
  const NIGHT = 0.3;
  const GOLDEN = 0.83;
  const ASLEEP = 0.34;
  const HUMPS = [[1.463, 0.153, 1], [1.688, 0.1125, 0.6], [1.8365, 0.063, 0.22]];
  const CREST = 1.454;
  const AGAIN = 1.634;
  const LANDED = 1.859;
  const TICKET = 1900;
  const BRUSH = 50;
  const PAINTED = 0.62;

  const dayAt = (at, late) => {
    const i = clamp(Math.floor(at) + 1, 0, DAY.length - 2);
    const [from, to] = [DAY[i], DAY[i + 1]];
    const x = clamp((at - from[0]) / (to[0] - from[0]), 0, 1);
    const hour = point => (point[0] === OUTLET ? mix(point[1], DUSK, late) : point[1]);
    return { t: mix(hour(from), hour(to), x), sunX: mix(from[2], to[2], x) };
  };

  const blend = (from, to, x) => {
    const read = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    const [a, b] = [read(from), read(to)];
    return `rgb(${a.map((value, i) => Math.round(mix(value, b[i], x))).join(',')})`;
  };

  const FAR = { pier: 1.2, birds: 1.35 };

  const MIDDLE = [
    { place: 0, x: 96, y: 0.052, paint: (ctx, x, y, unit, now) => Mazal.coast.pier(ctx, x, y, unit * 0.92, now) },
    { place: 2, x: 128, y: 0.074, paint: (ctx, x, y, unit, now) => Mazal.coast.surfer(ctx, x + Math.sin(now / 4200) * 16 * unit, y, unit, now) },
    { place: 2, x: -62, y: 0.044, paint: (ctx, x, y, unit) => Mazal.coast.longPier(ctx, x, y, unit) },
    { place: 3.5, x: 0, y: 0.034, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit * 1.1, now, ['#fffaf0', '#f4cdb4']) },
    { place: 2.5, x: 0, y: 0.03, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit, now, ['#ffffff', '#f6e3cb']) },
    { place: 6, x: -148, y: 0.022, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit * 0.8, now + 700, ['#fff1dc', '#f5b9a0']) },
    { place: 6, x: -92, y: 0.04, paint: (ctx, x, y, unit, now) => Mazal.coast.sail(ctx, x, y, unit * 1.15, now, ['#fff6e6', '#f2a48f']) },
    { place: 6, x: 128, y: 0.062, paint: (ctx, x, y, unit, now) => Mazal.coast.seaLions(ctx, x, y, unit * 0.95, now) },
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
    { place: 2, x: -146, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.boards(ctx, x, y, unit) },
    { place: 2, x: 226, y: 0, palm: 2 },
    { place: 2.4, x: 0, y: 0, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit) },
    { place: 2.62, x: 0, y: 0, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit * 0.8) },
    { place: 3.42, x: 0, y: 0, palm: 2 },
    { place: 3.6, x: 0, y: 0, palm: 1 },
    { place: 4, x: -128, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.agave(ctx, x, y, unit * 1.05) },
    { place: 4.35, x: 0, y: 0, palm: 1 },
    { place: 4.52, x: 0, y: 0, palm: 0 },
    { place: 5, x: -272, y: 0, palm: 2 },
    { place: 5, x: 300, y: 0, palm: 1 },
    { place: 5.62, x: 0, y: 0.004, paint: (ctx, x, y, unit) => Mazal.coast.lifeguard(ctx, x, y, unit * 1.1) },
    { place: 6, x: 246, y: 0, palm: 0 },
  ];

  const NEON = [
    { place: 6.4, x: 0, paint: (ctx, x, y, unit) => Mazal.vegas.joshua(ctx, x, y, unit * 1.1) },
    { place: 6.52, x: 0, paint: (ctx, x, y, unit) => Mazal.vegas.joshua(ctx, x, y, unit * 0.8) },
    { place: 6.68, x: 0, paint: (ctx, x, y, unit, now) => Mazal.vegas.welcome(ctx, x, y, unit * 1.15, now) },
  ];

  const PALMS = [[232, 0.1, 5], [204, -0.09, 21], [262, 0.05, 9]];

  const createCoast = film => {
    const { ink, size, sky, stage } = film;
    const look = { at: -1, speed: 0, rise: 0, alpha: 1, riders: 1, sitters: 0, kite: 0, string: 1, roll: 0, warm: 0, lines: 0, dream: 0, whole: 0, stroll: 0, seated: 1, park: 0, late: 0, bags: 0, tied: 0, night: 0, hills: 0, thrill: 0, scare: 0, sleep: 0, wink: 0 };
    const slot = { pull: 0, spins: [0, 1, 3], win: 0, power: 0, finger: null };
    const roll = Mazal.coast.dice(41);
    const specks = Array.from({ length: 54 }, () => ({ x: roll(), y: roll(), size: 0.7 + roll() * 1.6, tone: Math.floor(roll() * 4) }));
    let sheets = [];
    let palms = [];
    let street = null;
    let inn = null;
    let scale = 0;

    const unit = () => size.unit * (size.wide ? 1.2 : 1);
    const grand = () => unit() * (size.wide ? 1.05 : 1.24);
    const lodge = () => Math.min(grand(), (size.height * (HORIZON + 0.162 - (size.wide ? 0.24 : 0.28)) - 40 * size.unit) / 300);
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
        street = null;
        inn = null;
      }
      if (i === PLACES.length + PALMS.length) {
        street = street || Mazal.outlet.build(grand(), ratio);
        return;
      }
      if (i === PLACES.length + PALMS.length + 1) {
        inn = inn || Mazal.inn.build(lodge(), ratio);
        return;
      }
      if (i < PLACES.length) sheets[i] = sheets[i] || Mazal.coast.develop(PLACES[i], scale, ratio);
      else palms[i - PLACES.length] = palms[i - PLACES.length] || Mazal.coast.growPalm(PALMS[i - PLACES.length][0] * unit(), PALMS[i - PLACES.length][1], PALMS[i - PLACES.length][2], ratio);
    };
    const getReady = async scope => {
      const count = PLACES.length + PALMS.length + 2;
      await Promise.race([Mazal.inn.prepare(), scope.wait(1200)]);
      for (let i = 0; i < count; i++) {
        develop((i + PLACES.length) % count);
        await scope.wait(90);
      }
    };

    const slide = (place, pace) => size.width / 2 + (look.at - place) * gap() * pace;
    const seen = (x, reach) => x > -reach && x < size.width + reach;
    const ground = () => look.at * gap() * 1.75;

    const placeOn = x => look.at - (x - size.width / 2) / (gap() * 1.75);
    const steep = () => Math.min(132 * unit(), size.height * 0.15) * (stage.calm ? 0.45 : 1);
    const hump = place => HUMPS.reduce((sum, [middle, half, tall]) => {
      const away = (place - middle) / half;
      return Math.abs(away) < 1 ? sum + tall * Math.cos((away * Math.PI) / 2) ** 2 : sum;
    }, 0);
    const lift = x => (look.hills > 0.003 ? hump(placeOn(x)) * steep() * look.hills : 0);
    const flatY = x => {
      const far = (x - ground()) / unit();
      return base() + sunk() + size.height * 0.187 + (Math.sin(far / 88) * 3 + Math.sin(far / 41 + 1) * 1.1) * unit();
    };
    const roadY = x => flatY(x) - lift(x);
    const carX = () => size.width * ((size.wide ? 0.56 : 0.65) + 0.155 * look.park);
    const car = () => ({ x: carX(), y: (roadY(carX() - 30 * unit()) + roadY(carX() + 30 * unit())) / 2 });
    const pace = () => {
      if (look.hills < 0.5 || stage.calm) return 1;
      const here = placeOn(carX());
      const climb = (hump(here + 0.02) - hump(here - 0.02)) / 0.04;
      return climb > 0 ? 1 - 0.56 * Math.min(1, climb / 6) : 1 + 0.75 * Math.min(1, -climb / 6);
    };
    const onCar = ({ x, y }) => ({ x: car().x + x * unit(), y: car().y + (y - 11) * unit() });
    const seat = who => onCar(Mazal.coast.SEATS[who]);
    const storeAt = () => ({ x: slide(OUTLET, 1.75), y: floor() });
    const innAt = () => ({ x: slide(INN, 1.75), y: floor() });
    const bright = () => 0.8 * look.night * mix(1, 0.7, look.sleep);
    let paintGuests = () => {};
    let innLook = () => ({ neon: 0, lamps: 0, room: 0, flip: 0 });
    let paintPeople = ctx => {
      ctx.save();
      ctx.translate(storeAt().x, storeAt().y);
      ctx.scale(grand(), grand());
      Mazal.outlet.doors(ctx, 0);
      Mazal.outlet.hands(ctx, 14);
      ctx.restore();
    };
    const sitters = () => ({ x: size.width * (size.wide ? 0.4 : BLANKET), y: floor() + 1 * unit() });

    const mask = document.createElement('canvas');
    const canvas = document.createElement('canvas');
    mask.width = BOX.half;
    mask.height = (BOX.above + BOX.below) / 2;
    const brush = mask.getContext('2d');
    const cells = [];
    for (let x = -190; x <= 190; x += 38) for (let y = -172; y <= 50; y += 37) cells.push({ x, y, done: false });
    const toVision = at => ({ x: (at.x - slide(MATADOR, 1)) / wide(), y: (at.y - base()) / wide() });
    const fromVision = ({ x, y }) => ({ x: slide(MATADOR, 1) + x * wide(), y: base() + y * wide() });
    const stamp = ({ x, y }) => {
      for (let i = 0; i < 3; i++) {
        const near = { x: (x + BOX.half + (roll() - 0.5) * 34) / 2, y: (y + BOX.above + (roll() - 0.5) * 34) / 2 };
        const radius = (BRUSH * (0.7 + roll() * 0.6)) / 2;
        const wash = brush.createRadialGradient(near.x, near.y, radius * 0.2, near.x, near.y, radius);
        wash.addColorStop(0, 'rgba(0,0,0,.5)');
        wash.addColorStop(0.7, 'rgba(0,0,0,.3)');
        wash.addColorStop(1, 'rgba(0,0,0,0)');
        brush.fillStyle = wash;
        brush.fillRect(near.x - radius, near.y - radius, radius * 2, radius * 2);
      }
      for (const cell of cells) if (Math.hypot(cell.x - x, cell.y - y) < BRUSH * 0.88) cell.done = true;
    };
    const paint = (from, to) => {
      const [a, b] = [toVision(from), toVision(to)];
      const steps = Math.max(1, Math.ceil(film.distance(a, b) / 11));
      for (let i = 1; i <= steps; i++) stamp({ x: mix(a.x, b.x, i / steps), y: mix(a.y, b.y, i / steps) });
      return cells.filter(cell => cell.done).length / cells.length;
    };

    const paintVision = (ctx, x, u) => {
      const place = [x - BOX.half * u, base() - BOX.above * u, BOX.half * 2 * u, (BOX.above + BOX.below) * u];
      const sheet = sheets[MATADOR];
      if (look.whole >= 1) {
        ctx.drawImage(sheet, ...place);
        return;
      }
      if (canvas.width !== sheet.width || canvas.height !== sheet.height) Object.assign(canvas, { width: sheet.width, height: sheet.height });
      const wet = canvas.getContext('2d');
      wet.globalCompositeOperation = 'source-over';
      wet.clearRect(0, 0, canvas.width, canvas.height);
      wet.drawImage(mask, 0, 0, canvas.width, canvas.height);
      if (look.whole > 0) {
        const reach = canvas.width * 0.75 * look.whole * 1.4;
        const bloom = wet.createRadialGradient(canvas.width / 2, canvas.height * 0.6, Math.max(0, reach - canvas.width * 0.3), canvas.width / 2, canvas.height * 0.6, reach);
        bloom.addColorStop(0, '#000');
        bloom.addColorStop(1, 'rgba(0,0,0,0)');
        wet.fillStyle = bloom;
        wet.fillRect(0, 0, canvas.width, canvas.height);
      }
      wet.globalCompositeOperation = 'source-in';
      wet.drawImage(sheet, 0, 0);
      ctx.drawImage(canvas, ...place);
    };

    const paintOutlines = ctx => {
      const shown = look.lines * (1 - look.whole);
      if (shown <= 0.003) return;
      DREAM.forEach((line, i) => {
        const drawn = clamp(look.lines * (DREAM.length * 0.55 + 1) - i * 0.55, 0, 1);
        const points = line.slice(0, Math.ceil(line.length * drawn)).filter((point, k) => k % 3 === 0).map(([x, y]) => fromVision({ x, y }));
        if (points.length > 1) Mazal.ink.thread(ctx, points, { width: 1.7 * wide(), alpha: 0.85 * (1 - look.whole), glow: 0 });
      });
    };

    const paintLight = (ctx, now) => {
      const strength = look.whole * clamp(1 - Math.abs(look.at - MATADOR) * 3, 0, 1);
      if (strength <= 0.003) return;
      const u = wide();
      const sun = { x: size.width * sky.dawn.sunX, y: base() - size.height * 0.03 };
      const breath = 1 + (stage.calm ? 0 : Math.sin(now / 1300) * 0.06);
      ctx.globalCompositeOperation = 'lighter';
      for (const [lean, wideness, power] of [[-0.62, 0.1, 0.1], [-0.3, 0.16, 0.13], [0, 0.22, 0.17], [0.27, 0.14, 0.13], [0.56, 0.1, 0.09]]) {
        const long = 250 * u;
        const ray = ctx.createLinearGradient(sun.x, sun.y, sun.x + lean * long, sun.y + long);
        ray.addColorStop(0, 'rgba(255,206,140,0)');
        ray.addColorStop(0.16, 'rgba(255,206,140,0)');
        ray.addColorStop(0.42, `rgba(255,206,140,${power * 0.42 * strength * breath})`);
        ray.addColorStop(1, 'rgba(255,190,130,0)');
        ctx.fillStyle = ray;
        for (const share of [1.25, 1, 0.76, 0.52, 0.3]) {
          ctx.beginPath();
          ctx.moveTo(sun.x - 7 * u * share, sun.y);
          ctx.lineTo(sun.x + (lean - wideness * share) * long, sun.y + long);
          ctx.lineTo(sun.x + (lean + wideness * share) * long, sun.y + long);
          ctx.lineTo(sun.x + 7 * u * share, sun.y);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      Mazal.ink.glow(ctx, 'ivory', sun.x, sun.y, 120 * u * breath, 0.3 * strength);
    };

    const paintStroll = (ctx, now) => {
      if (look.stroll <= 0.003) return;
      const u = unit();
      const from = car();
      const x = ease.inOut(clamp(look.stroll, 0, 1));
      const goal = { x: size.width * (size.wide ? 0.44 : 0.33), y: beach() + 9 * u };
      const step = Math.abs(Math.sin(look.stroll * Math.PI * 5)) * 7 * u * (look.stroll < 1 ? 1 : 0);
      for (let i = 1; i <= 8; i++) {
        const way = i / 9;
        if (way > x) break;
        ctx.fillStyle = `rgba(122,74,66,${0.26 * clamp((x - way) * 6, 0, 1)})`;
        ctx.beginPath();
        ctx.ellipse(mix(from.x - 8 * u, goal.x + 16 * u, way), mix(from.y - 6 * u, goal.y + 19 * u, way) + (i % 2 ? 2.4 : -2.4) * u, 3 * u, 1.5 * u, 0, 0, 7);
        ctx.fill();
      }
      const spots = [{ who: 'him', away: 0, size: 18, open: true, beat: 0 }, { who: 'her', away: 43, size: 19, open: false, beat: 1.4 }].map(star => ({
        ...star,
        x: mix(seat(star.who).x, goal.x + star.away * u, x),
        y: mix(seat(star.who).y, goal.y, x) - Math.sin(Math.PI * Math.min(1, look.stroll * 4)) * 12 * u,
      }));
      const foot = 20 * u;
      ctx.save();
      ctx.globalAlpha = 0.2 * x;
      for (const star of spots) {
        ctx.save();
        ctx.translate(star.x, star.y + foot * 1.9);
        ctx.scale(1, -0.8);
        Mazal.coast.starling(ctx, { x: 0, y: 0, size: star.size * u, who: star.who, turn: 0, open: star.open, wave: 0.2 });
        ctx.restore();
      }
      ctx.restore();
      for (const star of spots) {
        const nod = Math.sin(now / 800 + star.beat) * 0.06 + Math.sin(look.stroll * Math.PI * 10 + star.beat) * 0.12 * (look.stroll < 1 ? 1 : 0);
        Mazal.coast.starling(ctx, { x: star.x, y: star.y - step, size: star.size * u, who: star.who, turn: nod, open: star.open, wave: star.who === 'her' ? 0.35 : 0.15 });
      }
      if (x > 0.3) {
        const [him, her] = spots;
        Mazal.ink.thread(ctx, Mazal.ink.sagging({ x: him.x + 16 * u, y: him.y - step - 4 * u }, { x: her.x - 17 * u, y: her.y - step - 4 * u }, 7 * u), { width: 2 * u, alpha: clamp((x - 0.3) * 4, 0, 1), glow: 0 });
      }
    };

    const paintFar = (ctx, now) => {
      const u = wide();
      PLACES.forEach((place, i) => {
        const x = slide(i, 1);
        if (!seen(x, BOX.half * u)) return;
        develop(i);
        if (i === VEGAS) return;
        if (i === MATADOR) {
          paintVision(ctx, x, u);
          return;
        }
        ctx.globalAlpha = look.alpha;
        ctx.drawImage(sheets[i], x - BOX.half * u, base() - BOX.above * u, BOX.half * 2 * u, (BOX.above + BOX.below) * u);
        ctx.globalAlpha = 1;
      });
      const flock = slide(4, FAR.birds) + (Math.sin(now / 9000) * 40 + 20) * u;
      if (seen(flock, 160 * u)) {
        for (let i = 0; i < 7; i++) {
          const rank = Math.ceil(i / 2);
          const side = i % 2 ? 1 : -1;
          const flap = Math.sin(now / 420 - rank * 0.7) * 0.5 + 0.1;
          Mazal.coast.gull(ctx, flock + (rank * 21 * side + rank * 7) * u, base() - (190 - rank * 9 - Math.sin(now / 1900) * 5) * u, 10.5 * u, flap, 'rgba(74,60,76,.85)');
        }
      }
      for (const [place, away, height, span, beat] of [[-1, 60, 96, 11, 0], [-1, 104, 84, 8, 2], [0, 84, 158, 8, 1], [2, -120, 150, 10, 3], [2, -88, 168, 7, 5], [3.4, -30, 150, 9, 2], [3.5, 10, 162, 7, 4], [5.3, 0, 150, 8, 3], [6, -60, 128, 9, 4], [6, -24, 142, 7, 1]]) {
        const x = slide(place, FAR.birds) + (away + Math.sin(now / 5200 + beat) * 22) * u;
        if (seen(x, 30 * u)) Mazal.coast.gull(ctx, x, base() - (height + Math.sin(now / 2300 + beat) * 6) * u, span * u, Math.sin(now / 330 + beat) * 0.4 * (0.5 + 0.5 * Math.sin(now / 2600 + beat)), 'rgba(58,60,78,.6)');
      }
      for (const item of MIDDLE) {
        const x = slide(item.place, FAR.pier) + item.x * u;
        if (seen(x, 150 * u)) item.paint(ctx, x, base() + size.height * item.y, u, now);
      }
    };

    const fromStrip = ({ x, y }) => ({ x: slide(VEGAS, 1) + x * wide(), y: base() + y * wide() });
    const toStrip = at => ({ x: (at.x - slide(VEGAS, 1)) / wide(), y: (at.y - base()) / wide() });
    const paintNight = (ctx, now) => {
      if (look.night <= 0.003) return;
      const u = wide();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(24,16,54,${bright()})`;
      ctx.fillRect(0, 0, size.width, size.height);
      ctx.globalCompositeOperation = 'source-over';
      if (inn && seen(innAt().x, 290 * lodge())) {
        ctx.save();
        ctx.translate(innAt().x, innAt().y);
        ctx.scale(lodge(), lodge());
        Mazal.inn.lights(ctx, inn, { ...innLook(), now });
        ctx.restore();
      }
      const x = slide(VEGAS, 1);
      if (seen(x, BOX.half * u)) {
        ctx.drawImage(sheets[VEGAS], x - BOX.half * u, base() - BOX.above * u, BOX.half * 2 * u, (BOX.above + BOX.below) * u);
        ctx.save();
        ctx.translate(x, base());
        ctx.scale(u, u);
        Mazal.vegas.lights(ctx, now, Mazal.personal.herName);
        Mazal.vegas.bulbs(ctx, now, slot.win);
        Mazal.vegas.reels(ctx, slot.spins, slot.win);
        Mazal.vegas.lever(ctx, slot.pull);
        Mazal.vegas.fountains(ctx, slot.power, slot.finger, now);
        ctx.restore();
      }
      for (const item of NEON) {
        const at = slide(item.place, 1.75) + item.x * unit();
        if (seen(at, 150 * unit())) item.paint(ctx, at, floor(), unit(), now);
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

    const paintNear = (ctx, now) => {
      const u = unit();
      const store = storeAt();
      if (seen(store.x, 290 * grand())) {
        develop(PLACES.length + PALMS.length);
        ctx.drawImage(street.sheet, store.x - street.left, store.y - street.top, street.wide, street.tall);
        paintPeople(ctx, now);
      }
      if (seen(innAt().x, 290 * lodge())) {
        develop(PLACES.length + PALMS.length + 1);
        ctx.drawImage(inn.sheet, innAt().x - inn.left, innAt().y - inn.top, inn.wide, inn.tall);
      }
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

    const paintTrestle = ctx => {
      if (look.hills <= 0.003) return;
      const u = unit();
      const step = 21 * u;
      const from = ground() - Math.ceil((ground() + step) / step) * step;
      ctx.lineCap = 'round';
      const posts = [];
      for (let x = from; x <= size.width + step * 2; x += step) posts.push({ x, top: roadY(x), foot: flatY(x) + 2 * u, tall: lift(x) });
      const beam = (a, b) => {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      };
      for (const [color, width, shift] of [['rgba(120,64,66,.3)', 2.1, 1.1], ['#fff4e2', 1.7, 0]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width * u;
        ctx.beginPath();
        posts.forEach((post, i) => {
          const next = posts[i + 1];
          if (post.tall > 3 * u) beam({ x: post.x + shift * u, y: post.top }, { x: post.x + shift * u, y: post.foot });
          if (!next || Math.max(post.tall, next.tall) < 12 * u) return;
          for (let level = 0; level < 9; level++) {
            const y = post.foot - (level + 1) * step;
            const [low, high] = [Math.max(y + step, i % 2 ? next.top : post.top), Math.max(y, i % 2 ? post.top : next.top)];
            if (low > post.foot + 1 || y + step < Math.min(post.top, next.top)) break;
            beam({ x: (i % 2 ? next : post).x + shift * u, y: low }, { x: (i % 2 ? post : next).x + shift * u, y: high });
          }
        });
        ctx.stroke();
      }
      const rail = [];
      for (let x = -20; x <= size.width + 20; x += 8) if (lift(x) > 2 * u) rail.push({ x, y: roadY(x) + 5.5 * u });
      if (rail.length > 1) Mazal.ink.thread(ctx, rail, { width: 1.7 * u, alpha: 0.75, glow: 0 });
    };

    const paintUs = (ctx, now) => {
      const u = unit();
      const road = [];
      for (let x = -20; x <= size.width + 20; x += look.hills > 0.003 ? 6 : 12) road.push({ x, y: roadY(x) });
      paintTrestle(ctx);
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
        const [him, her] = [seat('him'), seat('her')];
        const x = clamp(look.sitters, 0, 1);
        Mazal.coast.starling(ctx, { x: mix(him.x, spot.x - 20 * u, x), y: mix(him.y, spot.y - 18 * u, x) - hop, size: mix(16, 20, x) * u, who: 'him', turn: 0.12 + nod, open: true, wave: 0.15 });
        Mazal.coast.starling(ctx, { x: mix(her.x, spot.x + 13 * u, x), y: mix(her.y, spot.y - 18 * u, x) - hop * 1.2, size: mix(17, 21.5, x) * u, who: 'her', turn: -0.14 + nod, open: false, wave: 0.55 });
      }
      const wind = clamp(look.speed / CRUISE, 0, 1);
      const at = car();
      Mazal.coast.car(ctx, {
        ...at, unit: u, pitch: Math.atan2(roadY(at.x + 30 * u) - roadY(at.x - 30 * u), 60 * u), roll: look.roll,
        wind, riders: look.sitters > 0.003 || look.stroll > 0.003 ? 0 : look.seated, now, bags: look.bags, tied: look.tied, bounce: wind * Math.sin(now / 64) * 0.7,
        air: clamp(lift(at.x) / (24 * u), 0, 1), thrill: look.thrill, scare: look.scare,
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
      paintOutlines(ctx);
      paintBeach(ctx, now);
      paintLight(ctx, now);
      paintNear(ctx, now);
      paintNight(ctx, now);
      Mazal.vegas.headlights(ctx, car().x - 64 * unit(), car().y - 21 * unit(), unit(), Math.max(look.night * (1 - look.sleep), look.wink));
      paintUs(ctx, now);
      paintGuests(ctx, now);
      paintStroll(ctx, now);
      if (look.warm > 0.01) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(255,132,98,${0.12 * look.warm * (1 - look.night)})`;
        ctx.fillRect(0, 0, size.width, size.height);
        ctx.globalCompositeOperation = 'source-over';
      }
    });
    return { look, slot, pace, along: () => placeOn(carX()), far: wide, fromStrip, toStrip, car, unit, grand, lodge, onCar, seat, storeAt, sitters, kitePath, getReady, paint, fromVision, stand: people => (paintPeople = people), innAt, board: (guests, light) => {
      paintGuests = guests;
      innLook = light;
    }, remove };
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
      const wanted = going ? Math.min(CRUISE * coast.pace(), left * 1.9 + 0.014) : 0;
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

  const upAndDown = async (film, start, coast, show, ride) => {
    const { sound, stage } = film;
    const { look } = coast;
    const reach = async place => {
      while (coast.along() < place) await start.wait(30);
    };
    const mood = (thrill, scare, ms) => {
      start.to(look, { thrill }, ms, ease.soft);
      start.to(look, { scare }, ms, ease.soft);
    };
    await show(ride.open, 'line');
    for (let i = 0; i < 4; i++) {
      await reach(mix(1.328, 1.427, i / 3));
      sound.star(i + 1);
      film.buzz(8);
    }
    await reach(CREST);
    mood(1, 1, 200);
    if (!stage.calm) sound.slip();
    film.buzz([30, 40, 60]);
    await reach(AGAIN);
    mood(1, 0, 320);
    await show(ride.ticket, 'line');
    sound.star(5);
    await reach(LANDED);
    mood(0, 0, 700);
    sound.squeeze();
    film.buzz(14);
  };

  const imagine = (film, scope, coast, label) => scope.task(finish => {
    const { touch, sound, dust, size } = film;
    const { look } = coast;
    const inner = film.stage.openScope();
    let last = null;
    let hum = null;
    let share = 0;
    let note = 0;
    let spent = 0;

    const quiet = () => {
      if (hum) hum.release();
      hum = null;
      last = null;
    };
    const done = () => {
      quiet();
      inner.close();
      finish();
    };
    const draw = at => {
      share = coast.paint(last || at, at);
      last = at;
      if (hum) hum.set(clamp(share / PAINTED, 0, 1));
      const goal = Math.floor((share / PAINTED) * 6);
      if (goal > note) {
        note = goal;
        sound.star(1 + goal);
        film.buzz(9);
      }
      if (share >= PAINTED) done();
    };
    const press = state => {
      hum = hum || sound.gather(0.1);
      film.buzz(6);
      draw({ x: state.x, y: state.y });
    };
    inner.defer(quiet);
    inner.defer(touch.on('press', press));
    inner.defer(touch.on('move', state => {
      if (!touch.state.down) return;
      if (!hum) press(state);
      else draw({ x: state.x, y: state.y });
    }));
    inner.defer(touch.on('lift', quiet));
    inner.each(dt => {
      look.dream = mix(clamp(share / PAINTED, 0, 1) * 0.6, look.dream, Math.exp(-dt / 500));
      spent += dt;
      if (!last || !touch.state.down || spent < 90) return;
      spent = 0;
      dust.burst(last.x, last.y, 2, 60 * size.unit, 'warm');
    });
    const middle = () => coast.fromVision({ x: 0, y: -60 });
    const follow = film.handle(inner, label, done);
    inner.each(() => follow(middle()));
    film.guide(inner, 1400, x => coast.fromVision({ x: mix(-150, 150, x), y: -70 - Math.sin(x * Math.PI * 2) * 50 }));
    film.offer(inner, 15000, done);
    return inner.close;
  });

  const dreamUp = async (film, scope, coast, stop) => {
    const { sound, spot, dust, size } = film;
    const { look } = coast;
    const { dream } = stop;
    const opening = film.say(scope, dream.open, 'line', spot.high);
    await scope.wait(2600);
    await scope.to(look, { lines: 1 }, 2200, ease.inOut);
    const hint = film.say(scope, dream.paint, 'hint', spot.hint);
    await imagine(film, scope, coast, dream.paint);
    hint.leave();
    opening.leave();
    sound.sunrise();
    film.buzz([20, 40, 20, 40, 60]);
    scope.to(look, { dream: 1 }, 2600, ease.soft);
    await scope.to(look, { whole: 1 }, 2200, ease.soft);
    const sun = coast.fromVision({ x: 0, y: -28 });
    dust.burst(sun.x, sun.y, 30, 210 * size.unit, 'warm');
    const name = film.say(scope, stop.name, 'place', spot.top);
    sound.land();
    await scope.to(look, { stroll: 1 }, 3000, ease.linear);
    const love = film.say(scope, dream.love, 'hand', spot.high);
    await scope.wait(4300);
    love.leave();
    await scope.wait(650);
    const real = film.say(scope, dream.real, 'title', spot.high);
    sound.bloom();
    sound.heartbeat(0.8);
    film.buzz([30, 270, 34]);
    await scope.wait(ASIDE);
    const aside = film.say(scope, dream.aside, 'aside', { x: spot.high.x - (84 * size.unit) / size.width, y: spot.high.y + (50 * size.unit) / size.height });
    sound.squeeze();
    film.buzz(12);
    await scope.wait(3600);
    await scope.to(look, { stroll: 0 }, 1500, ease.linear);
    return [name, real, aside];
  };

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
      const day = scope.each(() => {
        const hour = dayAt(look.at, look.late);
        const near = look.dream * clamp(1 - Math.abs(look.at - MATADOR) * 1.5, 0, 1);
        Object.assign(sky.dawn, { t: mix(mix(hour.t, GOLDEN, near), ASLEEP, look.sleep), sunX: mix(hour.sunX, 0.5, near) });
      });

      scope.to(look, { rise: 1 }, 2600, ease.out);
      await scope.wait(1300);
      const opening = film.say(scope, text.remember, 'line', spot.high);
      await scope.wait(2700);
      sea.set(1);
      let leaving = [opening];

      for (const [i, stop] of text.stops.entries()) {
        const hint = film.say(scope, stop.drive, 'hint', spot.hint);
        if (stop.ride) scope.to(look, { hills: 1 }, 900, ease.back);
        const setOff = film.branch(scope, async start => {
          while (look.speed < 0.04) await start.wait(60);
          hint.leave();
          if (stop.ride) {
            const show = async (message, kind) => {
              await film.makeWay(start, leaving);
              leaving = [film.say(scope, message, kind, spot.high)];
            };
            await upAndDown(film, start, coast, show, stop.ride);
            return;
          }
          leaving.forEach(line => line.leave());
          if (i) return;
          await start.wait(800);
          leaving = [film.say(scope, text.greeting, 'hand', spot.high)];
        });
        await drive(film, scope, coast, i, stop.drive);
        if (stop.ride) await scope.wait(TICKET);
        setOff.close();
        hint.leave();
        if (stop.ride) scope.to(look, { hills: 0, thrill: 0, scare: 0 }, 900, ease.inOut);
        leaving.forEach(line => line.leave());
        sound.star(Math.min(13, 3 + i * 2));
        film.buzz([14, 50, 14]);
        await scope.wait(350);
        if (stop.dream) {
          leaving = await dreamUp(film, scope, coast, stop);
          continue;
        }
        if (stop.inn) {
          leaving = await Mazal.stayAtInn(film, scope, coast, stop);
          continue;
        }
        if (stop.shop) {
          leaving = await Mazal.goShopping(film, scope, coast, stop);
          continue;
        }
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
      await scope.to(look, { string: 0 }, 1100, ease.soft);
      look.kite = 0;
      sound.squeeze();
      await scope.to(look, { sitters: 0 }, 760, ease.inOut);
      sound.land();

      const { vegas } = text;
      const evening = scope.each(() => {
        const x = ease.soft(clamp((look.at - DIEGO) / 0.72, 0, 1));
        sky.dawn.t = mix(SUNSET, NIGHT, x);
        sky.look.stars = 0.75 * x;
        look.night = x;
        if (x > 0.42) film.setTone('night');
      });
      const hint = film.say(scope, vegas.drive, 'hint', spot.hint);
      const setOff = film.branch(scope, async start => {
        while (look.speed < 0.04) await start.wait(60);
        hint.leave();
        sea.set(0.2);
      });
      await drive(film, scope, coast, VEGAS, vegas.drive);
      setOff.close();
      hint.leave();
      evening();
      sound.star(10);
      film.buzz([14, 50, 14]);
      await scope.wait(300);
      await Mazal.goToVegas(film, scope, coast, vegas);
      sea.set(0);
      scope.to(sky.dawn, { t: 0.48 }, 4600, ease.inOut);
      scope.to(sky.look, { stars: 0.5 }, 4600, ease.in);
      await scope.to(sky.dawn, { horizon: 1.45 }, 4600, ease.inOut);
      sea.release();
      coast.remove();
    },
  };
})();
