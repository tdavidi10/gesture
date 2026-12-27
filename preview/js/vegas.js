(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { mix } = Mazal;
  const TURN = Math.PI * 2;
  const BLOCKY = '"Arial Black", Roboto, Heebo, Arial, sans-serif';
  const HEBREW = '"Frank Ruhl Libre", serif';
  const REEL = { y: -106, step: 66, wide: 58, tall: 64 };
  const LETTERS = ['מ', 'ז', 'ל'];
  const STOPS = [15, 22, 30];
  const LEVER = { x: 136, top: -158, reach: 96 };
  const SPHERE = { x: 176, y: -34, radius: 34 };
  const WHEEL = { x: 168, y: -112, radius: 50 };
  const NEON = ['#ff5fa2', '#ffd36b', '#64e3f0', '#b98bff', '#ff8a5c'];

  const poly = (ctx, points, paint) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = paint;
    ctx.fill();
  };
  const fall = (ctx, top, bottom, stops) => {
    const paint = ctx.createLinearGradient(0, top, 0, bottom);
    stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
    return paint;
  };
  const tube = (ctx, color, width, path) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    path();
    for (const [grow, alpha] of [[5, 0.16], [2.6, 0.32], [1, 1]]) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width * grow;
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = width * 0.35;
    ctx.stroke();
    ctx.restore();
  };
  const sign = (ctx, message, x, y, font, color, glow) => {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.fillStyle = color;
    ctx.fillText(message, x, y);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fillText(message, x, y);
    ctx.restore();
  };
  const heart = (ctx, x, y, size, paint) => {
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.62);
    ctx.bezierCurveTo(x - size * 1.35, y - size * 0.2, x - size * 0.62, y - size * 1.02, x, y - size * 0.34);
    ctx.bezierCurveTo(x + size * 0.62, y - size * 1.02, x + size * 1.35, y - size * 0.2, x, y + size * 0.62);
    ctx.fillStyle = paint;
    ctx.fill();
  };
  const star = (ctx, x, y, size, paint) => {
    poly(ctx, Array.from({ length: 10 }, (_, i) => {
      const far = i % 2 ? size * 0.44 : size;
      const way = -Math.PI / 2 + (i * TURN) / 10;
      return [x + Math.cos(way) * far, y + Math.sin(way) * far];
    }), paint);
  };

  const hotel = (ctx, look) => {
    const { left, wide, tall, body, light, seed } = look;
    const roll = Mazal.coast.dice(seed);
    ctx.fillStyle = fall(ctx, -tall, 0, body);
    ctx.fillRect(left, -tall, wide, tall);
    for (let y = -tall + 7; y < -6; y += 6.4) {
      for (let x = left + 4; x < left + wide - 4; x += 5.6) {
        if (roll() < 0.36) continue;
        ctx.fillStyle = light;
        ctx.globalAlpha = 0.25 + roll() * 0.65;
        ctx.fillRect(x, y, 2.9, 2.9);
      }
    }
    ctx.globalAlpha = 1;
  };

  const eiffel = (ctx, x, tall) => {
    const half = away => 27 * (1 - away) ** 2.1 + 1.4;
    const edge = side => Array.from({ length: 21 }, (_, i) => [x + side * half(i / 20), -tall * (i / 20)]);
    tube(ctx, '#ffc65c', 1.3, () => {
      for (const side of [-1, 1]) edge(side).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      for (let i = 1; i < 15; i++) {
        const [a, b] = [i / 20, (i + 1) / 20];
        ctx.moveTo(x - half(a), -tall * a);
        ctx.lineTo(x + half(b), -tall * b);
        ctx.moveTo(x + half(a), -tall * a);
        ctx.lineTo(x - half(b), -tall * b);
      }
      for (const at of [0.22, 0.46]) {
        ctx.moveTo(x - half(at) - 4, -tall * at);
        ctx.lineTo(x + half(at) + 4, -tall * at);
      }
      ctx.moveTo(x, -tall);
      ctx.lineTo(x, -tall - 14);
    });
  };

  const paintStrip = ctx => {
    poly(ctx, [[-330, 0], [-290, -26], [-240, -48], [-190, -38], [-130, -66], [-60, -52], [20, -70], [96, -58], [160, -76], [226, -50], [290, -30], [330, 0]], fall(ctx, -76, 0, ['#2c2150', '#50335f']));
    hotel(ctx, { left: -304, wide: 44, tall: 74, body: ['#3a2a63', '#241844'], light: '#ffd993', seed: 3 });
    hotel(ctx, { left: -254, wide: 36, tall: 118, body: ['#4a2d68', '#271a48'], light: '#ffb7d0', seed: 5 });
    tube(ctx, '#ff5fa2', 1.2, () => {
      ctx.moveTo(-254, 0);
      ctx.lineTo(-254, -118);
      ctx.lineTo(-218, -118);
      ctx.lineTo(-218, 0);
    });
    hotel(ctx, { left: -216, wide: 42, tall: 88, body: ['#352a6a', '#201646'], light: '#9fe8f5', seed: 9 });
    hotel(ctx, { left: -146, wide: 40, tall: 104, body: ['#51306a', '#2a1a4a'], light: '#ffe0a0', seed: 11 });
    eiffel(ctx, -166, 164);
    hotel(ctx, { left: 104, wide: 38, tall: 122, body: ['#3a2b6c', '#211748'], light: '#ffcf8c', seed: 14 });
    hotel(ctx, { left: 214, wide: 40, tall: 136, body: ['#52305f', '#2a1846'], light: '#ffd993', seed: 17 });
    tube(ctx, '#64e3f0', 1.2, () => {
      ctx.moveTo(214, 0);
      ctx.lineTo(214, -136);
      ctx.quadraticCurveTo(234, -152, 254, -136);
      ctx.lineTo(254, 0);
    });
    hotel(ctx, { left: 258, wide: 44, tall: 70, body: ['#3a2a63', '#241844'], light: '#ffb7d0', seed: 21 });
    ctx.strokeStyle = '#a99ad0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(WHEEL.x, WHEEL.y);
    ctx.lineTo(WHEEL.x - 26, 0);
    ctx.moveTo(WHEEL.x, WHEEL.y);
    ctx.lineTo(WHEEL.x + 26, 0);
    ctx.stroke();

    poly(ctx, [[-122, 0], [-122, -150], [-84, -166], [-84, -190], [84, -190], [84, -166], [122, -150], [122, 0]], fall(ctx, -190, 0, ['#6a2360', '#471a58', '#2a1244']));
    tube(ctx, '#ff5fa2', 1.7, () => {
      ctx.moveTo(-122, 0);
      ctx.lineTo(-122, -150);
      ctx.lineTo(-84, -166);
      ctx.lineTo(-84, -190);
      ctx.lineTo(84, -190);
      ctx.lineTo(84, -166);
      ctx.lineTo(122, -150);
      ctx.lineTo(122, 0);
    });
    sign(ctx, 'LAS VEGAS', 0, -170, `900 23px ${BLOCKY}`, '#ffd36b', 14);
    ctx.fillStyle = '#1a0d30';
    ctx.beginPath();
    ctx.roundRect(-107, -147, 214, 82, 10);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const x = -104 + i * 26;
      ctx.fillStyle = fall(ctx, -44, 0, ['#fff0b8', '#ffb45e', '#c85a52']);
      ctx.beginPath();
      ctx.roundRect(x - 8, -44, 16, 44, [8, 8, 0, 0]);
      ctx.fill();
    }
    tube(ctx, '#64e3f0', 1.4, () => {
      ctx.moveTo(-118, -53);
      ctx.lineTo(118, -53);
    });

    const ball = ctx.createRadialGradient(SPHERE.x - 10, SPHERE.y - 14, 3, SPHERE.x, SPHERE.y, SPHERE.radius);
    ball.addColorStop(0, '#7f8cff');
    ball.addColorStop(0.6, '#4b3fb8');
    ball.addColorStop(1, '#2a1c70');
    ctx.save();
    ctx.shadowColor = '#7d7bff';
    ctx.shadowBlur = 22;
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(SPHERE.x, SPHERE.y, SPHERE.radius, 0, 7);
    ctx.fill();
    ctx.restore();
  };

  const SYMBOLS = [
    (ctx, y) => heart(ctx, 0, y + 1, 17, '#e23b5a'),
    (ctx, y) => star(ctx, 0, y, 20, '#f2ab32'),
    (ctx, y) => {
      ctx.font = `900 40px ${BLOCKY}`;
      ctx.fillStyle = '#d8303c';
      ctx.fillText('7', 0, y + 2);
    },
    (ctx, y) => poly(ctx, [[0, y - 20], [16, y - 4], [0, y + 20], [-16, y - 4]], '#39b7cf'),
    (ctx, y) => {
      ctx.strokeStyle = '#4c8a4a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, y + 6);
      ctx.quadraticCurveTo(-4, y - 12, 7, y - 18);
      ctx.quadraticCurveTo(8, y - 6, 9, y + 4);
      ctx.stroke();
      ctx.fillStyle = '#d42f45';
      for (const [x, away] of [[-9, 10], [9, 8]]) {
        ctx.beginPath();
        ctx.arc(x, y + away, 8, 0, 7);
        ctx.fill();
      }
    },
  ];

  const reels = (ctx, spins, win) => {
    spins.forEach((spin, k) => {
      const x = REEL.step * (1 - k);
      ctx.save();
      ctx.translate(x, REEL.y);
      ctx.beginPath();
      ctx.roundRect(-REEL.wide / 2, -REEL.tall / 2, REEL.wide, REEL.tall, 6);
      ctx.clip();
      ctx.fillStyle = '#fff7e4';
      ctx.fillRect(-REEL.wide / 2, -REEL.tall / 2, REEL.wide, REEL.tall);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const near = Math.round(spin);
      for (let i = near - 1; i <= near + 1; i++) {
        const y = (spin - i) * REEL.tall;
        if (i === STOPS[k]) {
          ctx.font = `500 ${54 + win * 4}px ${HEBREW}`;
          ctx.fillStyle = '#c2203a';
          ctx.fillText(LETTERS[k], 0, y + 1);
        } else SYMBOLS[(((i * 3 + k * 2) % SYMBOLS.length) + SYMBOLS.length) % SYMBOLS.length](ctx, y);
      }
      const curve = ctx.createLinearGradient(0, -REEL.tall / 2, 0, REEL.tall / 2);
      [[0, 'rgba(50,16,44,.62)'], [0.26, 'rgba(50,16,44,0)'], [0.74, 'rgba(50,16,44,0)'], [1, 'rgba(50,16,44,.62)']].forEach(([at, color]) => curve.addColorStop(at, color));
      ctx.fillStyle = curve;
      ctx.fillRect(-REEL.wide / 2, -REEL.tall / 2, REEL.wide, REEL.tall);
      ctx.restore();
    });
  };

  const bulbs = (ctx, now, win) => {
    const [left, right, top, bottom] = [-107, 107, -147, -65];
    const spots = [];
    for (let i = 0; i <= 16; i++) spots.push([mix(left, right, i / 16), top], [mix(right, left, i / 16), bottom]);
    for (let i = 1; i < 6; i++) spots.push([left, mix(bottom, top, i / 6)], [right, mix(top, bottom, i / 6)]);
    const beat = Math.floor(now / mix(260, 90, win));
    spots.forEach(([x, y], i) => {
      const on = (i + beat) % 3 !== 0;
      ctx.fillStyle = on ? '#fff3c4' : 'rgba(255,196,110,.45)';
      ctx.beginPath();
      ctx.arc(x, y, on ? 2.7 : 2, 0, 7);
      ctx.fill();
    });
    if (win > 0.01) Mazal.ink.glow(ctx, 'warm', 0, REEL.y, 190, win * (0.62 + 0.16 * Math.sin(now / 170)));
  };

  const knob = pull => ({ x: LEVER.x + Math.sin(pull * Math.PI) * 9, y: LEVER.top + LEVER.reach * pull });
  const lever = (ctx, pull) => {
    const at = knob(pull);
    ctx.fillStyle = '#d9b26a';
    ctx.beginPath();
    ctx.roundRect(119, REEL.y - 15, 13, 30, 4);
    ctx.fill();
    ctx.lineCap = 'round';
    for (const [color, width] of [['#8d7f9d', 6], ['#efe6f7', 3]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(127, REEL.y);
      ctx.lineTo(at.x, at.y);
      ctx.stroke();
    }
    const ball = ctx.createRadialGradient(at.x - 4, at.y - 5, 1, at.x, at.y, 13);
    ball.addColorStop(0, '#ffd3cf');
    ball.addColorStop(0.35, '#ef4654');
    ball.addColorStop(1, '#9c1530');
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(at.x, at.y, 12.5, 0, 7);
    ctx.fill();
  };

  const lights = (ctx, now, name) => {
    ctx.save();
    ctx.translate(WHEEL.x, WHEEL.y);
    tube(ctx, '#b98bff', 1.6, () => ctx.arc(0, 0, WHEEL.radius, 0, 7));
    for (let i = 0; i < 18; i++) {
      const way = (i / 18) * TURN + now / 16000;
      ctx.strokeStyle = 'rgba(200,180,255,.28)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(way) * WHEEL.radius, Math.sin(way) * WHEEL.radius);
      ctx.stroke();
      ctx.fillStyle = NEON[(i + Math.floor(now / 700)) % NEON.length];
      ctx.beginPath();
      ctx.arc(Math.cos(way) * (WHEEL.radius + 4), Math.sin(way) * (WHEEL.radius + 4), 3.3, 0, 7);
      ctx.fill();
    }
    ctx.restore();
    const beat = 1 + 0.09 * Math.max(0, Math.sin(now / 210)) * Math.max(0, Math.sin(now / 1100));
    if (name) sign(ctx, name, SPHERE.x, SPHERE.y, `500 ${Math.min(20, 74 / name.length)}px ${HEBREW}`, '#ff9fc4', 8);
    else heart(ctx, SPHERE.x, SPHERE.y + 2, 17 * beat, '#ff6f9f');
    const drift = Math.sin(now / 2600) * 4;
    ctx.save();
    ctx.translate(-113, -189 + drift);
    ctx.fillStyle = fall(ctx, -20, 20, ['#5c86ff', '#3c55c9']);
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 1.7;
    for (const wide of [3, 9]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, wide, 15, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(-3.4, 19, 6.8, 5);
    ctx.restore();
    const roll = Mazal.coast.dice(77);
    for (let i = 0; i < 44; i++) {
      const [x, y, tone, beatAt] = [mix(-300, 300, roll()), 5 + roll() * 46, Math.floor(roll() * NEON.length), roll() * 9];
      ctx.strokeStyle = NEON[tone];
      ctx.globalAlpha = 0.16 + 0.3 * Math.max(0, Math.sin(now / 620 + beatAt));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x + 9, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  const fountains = (ctx, power, finger, now) => {
    if (power <= 0.004) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const count = 13;
    for (let i = 0; i < count; i++) {
      const place = (i / (count - 1)) * 2 - 1;
      const x = place * 192;
      const dance = 0.62 + 0.38 * Math.sin(now / 760 + Math.abs(place) * 5.2);
      const called = finger === null ? 0 : Math.exp(-(((x - finger) / 58) ** 2));
      const tall = power * mix(66 + 74 * Math.abs(place), 172, called * 0.85) * mix(dance, 1, called);
      const lean = Math.sin(now / 980 + i * 0.5) * 11 * (1 - called);
      const base = 36;
      const jet = ctx.createLinearGradient(0, base, 0, base - tall);
      jet.addColorStop(0, 'rgba(255,226,170,.75)');
      jet.addColorStop(0.55, i % 2 ? 'rgba(255,170,196,.42)' : 'rgba(190,226,255,.42)');
      jet.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = jet;
      for (const [spread, width] of [[0, 3.6], [-6, 1.7], [6, 1.7], [-12, 1], [12, 1]]) {
        const high = tall * (1 - Math.abs(spread) * 0.024);
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.quadraticCurveTo(x + (lean + spread) * 0.3, base - high * 0.9, x + lean + spread, base - high);
        ctx.quadraticCurveTo(x + (lean + spread) * 1.6, base - high * 0.93, x + (lean + spread) * 1.9, base - high * 0.62);
        ctx.stroke();
      }
      Mazal.ink.glow(ctx, 'warm', x, base - 2, 24, 0.5 * power);
      Mazal.ink.glow(ctx, 'ivory', x + lean, base - tall * 0.92, 20, 0.3 * power);
    }
    ctx.restore();
  };

  const welcome = (ctx, x, y, unit, now) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.strokeStyle = '#cfd6ea';
    ctx.lineWidth = 3;
    for (const at of [-26, 26]) {
      ctx.beginPath();
      ctx.moveTo(at, 0);
      ctx.lineTo(at, -128);
      ctx.stroke();
    }
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-64, -88);
      ctx.quadraticCurveTo(-46, -122, 0, -120);
      ctx.quadraticCurveTo(46, -122, 64, -88);
      ctx.quadraticCurveTo(46, -50, 0, -40);
      ctx.quadraticCurveTo(-46, -50, -64, -88);
      ctx.closePath();
    };
    body();
    ctx.fillStyle = '#fff8e8';
    ctx.fill();
    body();
    ctx.strokeStyle = '#ffb23e';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    const beat = Math.floor(now / 230);
    const corners = [[-64, -88], [-46, -122], [0, -120], [46, -122], [64, -88], [46, -50], [0, -40], [-46, -50], [-64, -88]];
    for (let i = 0; i < 32; i++) {
      const leg = Math.floor(i / 8) * 2;
      const [from, bend, to] = corners.slice(leg, leg + 3);
      const t = (i % 8) / 8;
      const at = [0, 1].map(axis => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * bend[axis] + t * t * to[axis]);
      ctx.fillStyle = (i + beat) % 2 ? '#fffbe0' : '#ff9d3a';
      ctx.beginPath();
      ctx.arc(at[0], at[1], 2.1, 0, 7);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    [...'WELCOME'].forEach((letter, i) => {
      const at = (i - 3) * 13.4;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(at, -126, 7, 0, 7);
      ctx.fill();
      ctx.font = `900 8.6px ${BLOCKY}`;
      ctx.fillStyle = '#d3263a';
      ctx.fillText(letter, at, -125.6);
    });
    ctx.font = 'italic 700 12px Georgia, "Noto Serif", serif';
    ctx.fillStyle = '#2b57b5';
    ctx.fillText('to Fabulous', 0, -104);
    ctx.font = `900 19px ${BLOCKY}`;
    ctx.fillStyle = '#d3263a';
    ctx.fillText('LAS', 0, -88);
    ctx.fillText('VEGAS', 0, -70);
    ctx.font = `900 7.4px ${BLOCKY}`;
    ctx.fillStyle = '#2b57b5';
    ctx.fillText('NEVADA', 0, -54.6);
    star(ctx, 0, -146, 12, '#ff5d4a');
    star(ctx, 0, -146, 6, '#ffe08a');
    ctx.restore();
    Mazal.ink.glow(ctx, 'warm', x, y - 86 * unit, 130 * unit, 0.2);
  };

  const joshua = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a3650';
    const tips = [[0, -74], [-24, -56], [23, -62], [-13, -84], [36, -42]];
    for (const [tipX, tipY] of tips) {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(0, tipY * 0.55, tipX, tipY);
      ctx.stroke();
    }
    ctx.strokeStyle = '#6c7a5e';
    ctx.lineWidth = 2;
    for (const [tipX, tipY] of tips) {
      for (let i = 0; i < 15; i++) {
        const way = (i / 15) * TURN;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + Math.cos(way) * 13, tipY + Math.sin(way) * 11);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const headlights = (ctx, x, y, unit, night) => {
    if (night <= 0.01) return;
    const long = 150 * unit;
    const beam = ctx.createLinearGradient(x, 0, x - long, 0);
    beam.addColorStop(0, `rgba(255,240,190,${0.5 * night})`);
    beam.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = beam;
    for (const share of [1, 0.6, 0.3]) {
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(x, y - 2 * unit);
      ctx.lineTo(x - long, y - 26 * unit * share);
      ctx.lineTo(x - long, y + 24 * unit * share);
      ctx.lineTo(x, y + 2 * unit);
      ctx.fill();
    }
    ctx.restore();
    Mazal.ink.glow(ctx, 'ivory', x, y, 20 * unit, 0.8 * night);
  };

  Mazal.vegas = { STOPS, REEL, LEVER, knob, paintStrip, reels, bulbs, lever, lights, fountains, welcome, joshua, headlights };
})();
