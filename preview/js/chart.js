(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ink, space, mix, clamp, ease } = Mazal;

  const PLACES = [
    [0.548, 0.338], [0.418, -0.112], [0.588, -0.352], [0.252, 0.09], [0.088, 0.335], [0.108, -0.344],
    [-0.1, -0.35], [-0.092, 0.205], [-0.182, 0.322], [-0.5, 0.33], [-0.47, -0.03], [-0.492, -0.274], [-0.618, -0.344],
  ];
  const PARENTS = [null, 0, 1, 1, 3, 3, 5, 6, 7, 8, 9, 10, 11];
  const SLACK_LINK = 6;
  const NUMERALS = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב'];
  const ASIDE = { x: 25, y: 22 };
  const TOP_LONGITUDE = 85;
  const LABEL_GAP = 8;

  const wheelTurn = () => space.facing(Mazal.astro.northEclipticPole, Mazal.astro.eclipticToUnit(TOP_LONGITUDE, 0));

  const onSphere = (turn, [x, y]) => {
    const [r, u, f] = space.rows(turn);
    const r2 = x * x + y * y;
    const k = 1 / (1 + r2);
    return space.plus(space.plus(space.scaleBy(r, 2 * x * k), space.scaleBy(u, 2 * y * k)), space.scaleBy(f, (1 - r2) * k));
  };

  const labelBelow = stars => {
    const { northEclipticPole, eclipticToUnit } = Mazal.astro;
    const lowest = Math.min(...stars.map(star => Math.asin(space.dot(star, northEclipticPole))));
    const middle = stars.reduce(space.plus);
    const longitude = Math.atan2(space.dot(middle, eclipticToUnit(90, 0)), space.dot(middle, eclipticToUnit(0, 0)));
    return eclipticToUnit((longitude * 180) / Math.PI, (lowest * 180) / Math.PI - LABEL_GAP);
  };

  const onPlane = (turn, direction) => {
    const [x, y, z] = space.apply(turn, direction);
    return [x / (1 + z), y / (1 + z)];
  };

  const createChart = () => {
    const turn = wheelTurn();
    const signs = Mazal.zodiac.map(sign => {
      const stars = sign.stars.map(([ra, dec]) => Mazal.astro.toUnit(ra, dec));
      return {
        name: sign.name,
        shown: 0,
        label: labelBelow(stars),
        lines: sign.lines.map(line => line.map(([ra, dec]) => Mazal.astro.toUnit(ra, dec))),
        stars,
      };
    });
    const landmarks = signs.flatMap(sign => [
      { at: onPlane(turn, sign.label), room: [26, 14] },
      ...sign.stars.map(star => ({ at: onPlane(turn, star), room: [8, 8] })),
    ]);
    const word = PLACES.map((place, i) => ({
      direction: onSphere(turn, place),
      parent: PARENTS[i],
      lit: 0,
      link: 0,
      shake: 0,
      since: 0,
      numeral: NUMERALS[i],
    }));
    const look = { signs: 0, names: 1, word: 0, numerals: 1, thread: 1, tie: 0.75, title: 0, day: 0, pulse: 0 };

    const reachFor = (width, height, unit) => {
      const scale = Math.min(...landmarks.flatMap(({ at, room }) => [
        (width / 2 - room[0] * unit) / Math.abs(at[0]),
        (height / 2 - room[1] * unit) / Math.abs(at[1]),
      ]));
      return (Math.atan(Math.min(width, height) / 2 / scale) * 360) / Math.PI;
    };

    const paintSigns = (ctx, project, unit) => {
      if (look.signs <= 0.003) return;
      const tone = look.day ? '255,255,255' : ink.IVORY;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const sign of signs) {
        if (sign.shown <= 0.003) continue;
        const alpha = look.signs * Math.min(1, sign.shown * 2);
        ctx.strokeStyle = `rgba(${tone},${0.46 * alpha})`;
        ctx.lineWidth = 0.8 * unit;
        for (const line of sign.lines) {
          const points = line.map(project);
          const reach = sign.shown * (points.length - 1);
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            const part = clamp(reach - (i - 1), 0, 1);
            if (part <= 0) break;
            ctx.lineTo(mix(points[i - 1].x, points[i].x, part), mix(points[i - 1].y, points[i].y, part));
          }
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${tone},${0.9 * alpha})`;
        for (const direction of sign.stars) {
          const at = project(direction);
          ctx.beginPath();
          ctx.arc(at.x, at.y, 1.2 * unit, 0, 7);
          ctx.fill();
        }
        const named = look.names * clamp(sign.shown * 2 - 0.8, 0, 1) * look.signs;
        if (named > 0.01) {
          const at = project(sign.label);
          ctx.font = `400 ${13.5 * unit}px "Frank Ruhl Libre", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = `rgba(${tone},${0.82 * named})`;
          ctx.fillText(sign.name, at.x, at.y);
        }
      }
    };

    const linkPoints = (i, places, now, unit) => {
      const to = places[i];
      const from = places[word[i].parent];
      if (i === SLACK_LINK) return ink.sagging(from, to, Math.hypot(to.x - from.x, to.y - from.y) * 0.16);
      const age = (now - word[i].since) / 1000;
      const bow = word[i].shake * Math.sin(age * 46) * Math.exp(-age * 3.6) * unit;
      return ink.straight(from, to, bow);
    };

    const kin = word.map((star, i) => word.flatMap((other, j) => (j === star.parent || other.parent === i ? [j] : [])));
    const openSide = (places, i) => {
      const { x, y } = places[i];
      const ways = kin[i].map(j => Math.atan2(places[j].y - y, places[j].x - x)).sort((a, b) => a - b);
      const gaps = ways.map((way, k) => ({ way, wide: (k + 1 < ways.length ? ways[k + 1] : ways[0] + 2 * Math.PI) - way }));
      const { way, wide } = gaps.reduce((best, gap) => (gap.wide > best.wide ? gap : best));
      return way + wide / 2;
    };

    const paintWord = (ctx, project, unit, now) => {
      if (look.word <= 0.003) return;
      const places = word.map(star => project(star.direction));
      word.forEach((star, i) => {
        if (star.parent === null || star.link <= 0.003) return;
        const points = linkPoints(i, places, now, unit);
        const last = Math.max(2, Math.ceil(points.length * star.link));
        ink.thread(ctx, points.slice(0, last), {
          width: 2.5 * unit, alpha: look.word * look.thread * (i === SLACK_LINK ? look.tie : 1), glow: (look.day ? 0 : 1) * (1 + look.pulse),
        });
      });
      word.forEach((star, i) => {
        if (star.lit <= 0.003) return;
        const at = places[i];
        const lit = Math.min(1, star.lit);
        const grown = unit * ease.out(lit);
        const breath = 1 + 0.08 * Math.sin(now / 900 + i * 1.7);
        if (look.day) ink.pearl(ctx, at.x, at.y, ink.SEWN * grown, look.word * lit);
        else ink.star(ctx, at.x, at.y, (3.1 + look.pulse * 0.9) * grown * breath, look.word * lit, i ? 'ivory' : 'warm');
        if (star.numeral && look.numerals > 0.01) {
          ctx.font = `400 ${16 * unit}px "Frank Ruhl Libre", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = `rgba(${ink.IVORY},${0.78 * look.numerals * look.word * star.lit})`;
          const free = openSide(places, i);
          ctx.fillText(star.numeral, at.x + Math.cos(free) * ASIDE.x * unit, at.y + Math.sin(free) * ASIDE.y * unit);
        }
      });
    };

    const nameplate = onSphere(turn, [0, -0.55]);
    const paintTitle = (ctx, project, unit) => {
      if (look.title <= 0.01) return;
      const at = project(nameplate);
      ctx.font = `400 ${19 * unit}px "Frank Ruhl Libre", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(${ink.IVORY},${0.95 * look.title * look.word})`;
      ctx.fillText(Mazal.text.you, at.x, at.y);
    };

    const paint = (ctx, project, unit, now) => {
      paintSigns(ctx, project, unit);
      paintWord(ctx, project, unit, now);
      paintTitle(ctx, project, unit);
    };

    const fill = () => {
      signs.forEach(sign => (sign.shown = 1));
      word.forEach(star => {
        star.lit = 1;
        star.link = 1;
        star.shake = 0;
      });
    };

    const empty = () => {
      signs.forEach(sign => (sign.shown = 0));
      word.forEach(star => {
        star.lit = 0;
        star.link = 0;
      });
    };

    return { turn, signs, word, look, reachFor, paint, fill, empty };
  };

  Mazal.createChart = createChart;
})();
