(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { clamp } = Mazal;
  const TURN = Math.PI * 2;
  const WALL = { half: 266, above: 262, below: 12 };
  const DOOR = { x: -95, half: 28, tall: 66 };
  const BENCH = { x: 12, seat: -15 };
  const CLOCK = { x: 115, y: -200, radius: 16 };
  const BLOCKY = '"Arial Black", Roboto, Heebo, Arial, sans-serif';

  const PAPER = [
    { front: '#ffffff', side: '#d5dbe8', ink: '#1f5fb0', label: 'ROSS' },
    { front: '#f8b7ac', side: '#dc8d84', ink: '#ffffff', label: '' },
    { front: '#bfe5da', side: '#8fc3b6', ink: '#ffffff', label: '' },
    { front: '#f6d27e', side: '#d9aa4e', ink: '#ffffff', label: '' },
    { front: '#2f68b8', side: '#1d4684', ink: '#ffffff', label: 'ROSS' },
    { front: '#dcb892', side: '#b88f69', ink: '#8a6446', label: '%' },
    { front: '#d3bdec', side: '#a88cc9', ink: '#ffffff', label: '' },
  ];

  const fall = (ctx, top, bottom, stops) => {
    const paint = ctx.createLinearGradient(0, top, 0, bottom);
    stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
    return paint;
  };
  const area = (ctx, points, paint) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = paint;
    ctx.fill();
  };
  const write = (ctx, message, x, y, font, color) => {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(message, x, y);
  };

  const bag = (ctx, look) => {
    const { x, y, size, tilt, squash, tone } = look;
    const { front, side, ink, label } = PAPER[tone];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(size * (1 + squash * 0.5), size * (1 - squash));
    ctx.lineCap = 'round';
    ctx.strokeStyle = side;
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.ellipse(0, -1.12, 0.19, 0.25, 0, Math.PI, 0);
    ctx.stroke();
    area(ctx, [[-0.34, -1.1], [-0.2, -1.3], [-0.06, -1.13], [0.1, -1.31], [0.22, -1.14], [0.36, -1.24], [0.4, -1.08]], '#fff4ea');
    area(ctx, [[-0.5, -1.13], [0.5, -1.13], [0.46, 0], [-0.46, 0]], front);
    area(ctx, [[0.3, -1.13], [0.5, -1.13], [0.46, 0], [0.3, 0]], side);
    if (label) write(ctx, label, -0.09, -0.56, `900 ${label === '%' ? 0.5 : 0.27}px ${BLOCKY}`, ink);
    else {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-0.1, -0.4);
      ctx.bezierCurveTo(-0.42, -0.62, -0.26, -0.84, -0.1, -0.68);
      ctx.bezierCurveTo(0.06, -0.84, 0.22, -0.62, -0.1, -0.4);
      ctx.fill();
    }
    ctx.restore();
  };

  const garment = (ctx, x, y, size, color, long) => {
    ctx.strokeStyle = 'rgba(96,74,70,.7)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + size * 0.14);
    ctx.stroke();
    area(ctx, [[x - size * 0.2, y + size * 0.16], [x + size * 0.2, y + size * 0.16], [x + size * 0.13, y + size * 0.46], [x + size * 0.34, y + size * long], [x - size * 0.34, y + size * long], [x - size * 0.13, y + size * 0.46]], color);
  };

  const showcase = (ctx, left, right, top, bottom, seed) => {
    ctx.fillStyle = fall(ctx, top, bottom, ['#fff0cd', '#fadcae', '#eec08f']);
    ctx.fillRect(left, top, right - left, bottom - top);
    const roll = Mazal.coast.dice(seed);
    ctx.strokeStyle = 'rgba(110,84,78,.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(left + 3, top + 10);
    ctx.lineTo(right - 3, top + 10);
    ctx.stroke();
    const colors = ['#d9485c', '#f29a8a', '#4f8fc0', '#f4c65e', '#7fb8a4', '#9c7cc0', '#fffaf2', '#e8735f'];
    for (let x = left + 9; x < right - 7; x += 11 + roll() * 3) garment(ctx, x, top + 10, 23, colors[Math.floor(roll() * colors.length)], 1 + roll() * 0.55);
    area(ctx, [[left, top], [left + (right - left) * 0.3, top], [left + (right - left) * 0.08, bottom], [left, bottom]], 'rgba(255,255,255,.2)');
    ctx.strokeStyle = '#3f5674';
    ctx.lineWidth = 2;
    ctx.strokeRect(left, top, right - left, bottom - top);
  };

  const awning = (ctx, left, right, top, tone) => {
    const count = Math.round((right - left) / 11);
    const step = (right - left) / count;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 ? '#fff8ee' : tone;
      ctx.beginPath();
      ctx.moveTo(left + i * step, top);
      ctx.lineTo(left + (i + 1) * step, top);
      ctx.lineTo(left + (i + 1) * step, top + 15);
      ctx.arc(left + (i + 0.5) * step, top + 15, step / 2, 0, Math.PI);
      ctx.fill();
    }
  };

  const tiles = (ctx, left, right, y) => {
    ctx.fillStyle = '#a95642';
    ctx.fillRect(left - 3, y - 7, right - left + 6, 8);
    for (let x = left - 3; x < right + 2; x += 6.4) {
      ctx.fillStyle = Math.round(x / 6.4) % 2 ? '#d2795a' : '#c3694e';
      ctx.beginPath();
      ctx.ellipse(x + 3.2, y - 1, 3.2, 5.6, 0, Math.PI, 0);
      ctx.fill();
    }
  };

  const paintStreet = ctx => {
    ctx.fillStyle = fall(ctx, -134, 0, ['#fbeed6', '#f0d6b2']);
    ctx.fillRect(-262, -134, 74, 134);
    tiles(ctx, -262, -188, -134);
    showcase(ctx, -254, -198, -66, -10, 5);
    awning(ctx, -258, -194, -88, '#8fc9bd');
    write(ctx, 'SHOES', -226, -108, `900 14px ${BLOCKY}`, '#4d7f78');

    ctx.fillStyle = fall(ctx, -128, 0, ['#f9e4cc', '#e9c6a4']);
    ctx.fillRect(150, -128, 114, 128);
    tiles(ctx, 150, 264, -128);
    showcase(ctx, 160, 252, -64, -10, 9);
    awning(ctx, 156, 258, -86, '#ec8b78');
    write(ctx, 'SALE', 205, -106, `900 16px ${BLOCKY}`, '#c4503f');

    ctx.fillStyle = fall(ctx, -190, 0, ['#fffaf0', '#f8ead2', '#ecd3b0']);
    ctx.fillRect(-190, -160, 268, 160);
    ctx.fillRect(-168, -192, 206, 40);
    ctx.fillStyle = '#e3cba9';
    ctx.fillRect(-171, -196, 212, 5);
    ctx.fillRect(-193, -163, 25, 4);
    ctx.fillRect(38, -163, 37, 4);
    write(ctx, 'ROSS', -65, -150, `900 55px ${BLOCKY}`, '#143f7d');
    write(ctx, 'ROSS', -65, -152.4, `900 55px ${BLOCKY}`, '#2466bb');
    ctx.fillStyle = '#2466bb';
    ctx.beginPath();
    ctx.roundRect(-150, -121, 170, 20, 4);
    ctx.fill();
    write(ctx, 'DRESS FOR LESS', -65, -110.4, `900 14px ${BLOCKY}`, '#ffffff');
    ctx.fillStyle = '#2f5f9f';
    ctx.fillRect(-190, -92, 262, 8);
    ctx.fillStyle = 'rgba(74,50,56,.2)';
    ctx.fillRect(-190, -84, 262, 7);
    showcase(ctx, -183, -132, -74, -10, 21);
    showcase(ctx, -55, 62, -74, -10, 34);
    ctx.fillStyle = '#d63f4c';
    ctx.beginPath();
    ctx.arc(-37, -56, 13, 0, 7);
    ctx.fill();
    write(ctx, '-70%', -37, -55.4, `900 9.4px ${BLOCKY}`, '#ffffff');

    ctx.fillStyle = fall(ctx, -DOOR.tall, 0, ['#fff6d8', '#ffe1a6', '#f2bd84']);
    ctx.fillRect(DOOR.x - DOOR.half, -DOOR.tall, DOOR.half * 2, DOOR.tall);
    const roll = Mazal.coast.dice(3);
    const colors = ['#d9485c', '#4f8fc0', '#f4c65e', '#7fb8a4', '#f29a8a', '#9c7cc0'];
    for (const [top, size] of [[-58, 17], [-36, 19]]) {
      ctx.strokeStyle = 'rgba(120,90,80,.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(DOOR.x - 25, top);
      ctx.lineTo(DOOR.x + 25, top);
      ctx.stroke();
      for (let x = -21; x < 24; x += 8.4) garment(ctx, DOOR.x + x, top, size, colors[Math.floor(roll() * colors.length)], 1.02);
    }
    ctx.fillStyle = 'rgba(255,240,205,.3)';
    ctx.fillRect(DOOR.x - DOOR.half, -DOOR.tall, DOOR.half * 2, DOOR.tall);

    ctx.fillStyle = fall(ctx, -236, 0, ['#fff3dd', '#f4dcb8', '#e2bd92']);
    ctx.fillRect(76, -228, 78, 228);
    ctx.fillStyle = 'rgba(120,76,66,.12)';
    ctx.fillRect(136, -228, 18, 228);
    area(ctx, [[70, -227], [115, -258], [160, -227]], '#c3694e');
    area(ctx, [[115, -258], [160, -227], [138, -227]], '#a95642');
    ctx.fillStyle = '#a95642';
    ctx.fillRect(70, -229, 90, 4);
    ctx.fillStyle = '#d7583f';
    ctx.fillRect(76, -174, 78, 24);
    write(ctx, 'OUTLET', 115, -161.4, `900 16px ${BLOCKY}`, '#fffaf0');
    ctx.fillStyle = '#8a5a52';
    ctx.beginPath();
    ctx.roundRect(97, -76, 36, 76, [18, 18, 0, 0]);
    ctx.fill();
    ctx.fillStyle = fall(ctx, -70, 0, ['#fbd9a4', '#e5a978']);
    ctx.beginPath();
    ctx.roundRect(101, -72, 28, 72, [14, 14, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(CLOCK.x, CLOCK.y, CLOCK.radius, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#8a5a52';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) {
      const way = (i / 12) * TURN;
      ctx.beginPath();
      ctx.moveTo(CLOCK.x + Math.cos(way) * 12, CLOCK.y + Math.sin(way) * 12);
      ctx.lineTo(CLOCK.x + Math.cos(way) * 13.8, CLOCK.y + Math.sin(way) * 13.8);
      ctx.stroke();
    }

    ctx.fillStyle = fall(ctx, -5, 9, ['#f7ebd8', '#d9bf9f']);
    ctx.beginPath();
    ctx.roundRect(-264, -5, 528, 14, 4);
    ctx.fill();
    for (const at of [-196, -124]) {
      ctx.fillStyle = '#c9785c';
      ctx.beginPath();
      ctx.roundRect(at - 7, -13, 14, 12, 2);
      ctx.fill();
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = ['#7f9c5e', '#93b06c', '#ee7f93'][i % 3];
        ctx.beginPath();
        ctx.arc(at - 7 + (i % 5) * 3.5, -16 - Math.floor(i / 5) * 5 - (i % 2) * 2, 3.8, 0, 7);
        ctx.fill();
      }
    }

    ctx.strokeStyle = '#6b7684';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BENCH.x + 40, 0);
    ctx.lineTo(BENCH.x + 40, -74);
    ctx.stroke();
    ctx.fillStyle = '#2466bb';
    ctx.beginPath();
    ctx.roundRect(BENCH.x + 28, -92, 24, 34, 3.4);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
    write(ctx, 'P', BENCH.x + 40, -80.6, `900 17px ${BLOCKY}`, '#ffffff');
    write(ctx, 'בעלים', BENCH.x + 40, -64.4, '700 8.6px Heebo, Roboto, Arial, sans-serif', '#ffffff');

    ctx.fillStyle = '#6d4a42';
    for (const at of [-24, 20]) ctx.fillRect(BENCH.x + at, BENCH.seat, 4, -BENCH.seat);
    for (const [y, tone] of [[-33, '#c98a63'], [-26, '#bb7a55'], [BENCH.seat - 2, '#d99c72']]) {
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.roundRect(BENCH.x - 29, y, 58, 4.8, 2);
      ctx.fill();
    }
  };

  const build = (unit, ratio) => {
    const sheet = document.createElement('canvas');
    const scale = unit * ratio;
    sheet.width = Math.ceil(WALL.half * 2 * scale);
    sheet.height = Math.ceil((WALL.above + WALL.below) * scale);
    const ctx = sheet.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, WALL.half * scale, WALL.above * scale);
    paintStreet(ctx);
    return { sheet, left: WALL.half * unit, top: WALL.above * unit, wide: WALL.half * 2 * unit, tall: (WALL.above + WALL.below) * unit };
  };

  const doors = (ctx, open) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(DOOR.x - DOOR.half, -DOOR.tall, DOOR.half * 2, DOOR.tall);
    ctx.clip();
    for (const side of [-1, 1]) {
      const left = DOOR.x + (side < 0 ? -DOOR.half : 0) + side * DOOR.half * 0.88 * open;
      ctx.fillStyle = 'rgba(190,220,232,.42)';
      ctx.fillRect(left, -DOOR.tall, DOOR.half, DOOR.tall);
      area(ctx, [[left + 5, -DOOR.tall], [left + 14, -DOOR.tall], [left + 6, 0], [left - 3, 0]], 'rgba(255,255,255,.3)');
      ctx.strokeStyle = '#3f5674';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(left + 0.9, -DOOR.tall, DOOR.half - 1.8, DOOR.tall);
    }
    ctx.restore();
    ctx.strokeStyle = '#2f4d78';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(DOOR.x - DOOR.half, -DOOR.tall, DOOR.half * 2, DOOR.tall);
  };

  const hands = (ctx, hour) => {
    ctx.strokeStyle = '#4a2f36';
    ctx.lineCap = 'round';
    for (const [turn, long, width] of [[hour / 12, 7.6, 2.2], [hour, 11.4, 1.3]]) {
      const way = turn * TURN - Math.PI / 2;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(CLOCK.x, CLOCK.y);
      ctx.lineTo(CLOCK.x + Math.cos(way) * long, CLOCK.y + Math.sin(way) * long);
      ctx.stroke();
    }
  };

  const evening = (ctx, late) => {
    if (late <= 0.01) return;
    Mazal.ink.glow(ctx, 'warm', -65, -110, 190, 0.16 * late);
    Mazal.ink.glow(ctx, 'warm', DOOR.x, -30, 74, 0.5 * late);
    Mazal.ink.glow(ctx, 'warm', 4, -40, 84, 0.3 * late);
    Mazal.ink.glow(ctx, 'warm', 205, -36, 70, 0.4 * late);
  };

  const pigeon = (ctx, x, y, size, flap, now) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.strokeStyle = '#e07a6a';
    ctx.lineWidth = 0.08;
    for (const at of [-0.08, 0.14]) {
      ctx.beginPath();
      ctx.moveTo(at, -0.3);
      ctx.lineTo(at, 0);
      ctx.stroke();
    }
    area(ctx, [[0.3, -0.62], [1, -0.42], [0.94, -0.26], [0.25, -0.34]], '#6f7a8b');
    ctx.fillStyle = '#9aa6b6';
    ctx.beginPath();
    ctx.ellipse(0.05, -0.54, 0.52, 0.33, 0.12, 0, 7);
    ctx.fill();
    const peck = Math.sin(now / 340) > 0.82 ? 0.1 : 0;
    ctx.fillStyle = '#7d93a0';
    ctx.beginPath();
    ctx.ellipse(-0.36, -0.84 + peck, 0.17, 0.27, 0.3, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#8794a6';
    ctx.beginPath();
    ctx.arc(-0.42, -1.06 + peck, 0.2, 0, 7);
    ctx.fill();
    area(ctx, [[-0.59, -1.09 + peck], [-0.84, -1 + peck], [-0.58, -0.97 + peck]], '#e9a24f');
    ctx.fillStyle = '#2c2630';
    ctx.beginPath();
    ctx.arc(-0.47, -1.09 + peck, 0.045, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(0, -0.64);
    ctx.rotate(-flap * 1.5);
    area(ctx, [[-0.24, 0], [0.24, -0.12 - flap * 0.3], [0.72, 0.1], [0.2, 0.22]], '#7f8b9d');
    ctx.restore();
    ctx.restore();
  };

  const LOADED = [
    { x: 22, y: -31, size: 15, tilt: -0.05, tone: 0 }, { x: 37, y: -23, size: 16, tilt: 0.09, tone: 1 }, { x: 52, y: -19, size: 15, tilt: -0.04, tone: 4 },
    { x: 30, y: -45, size: 14, tilt: 0.1, tone: 3 }, { x: 45, y: -38, size: 14, tilt: -0.1, tone: 2 }, { x: 37, y: -57, size: 12, tilt: 0.05, tone: 6 },
  ];

  const load = (ctx, count, tied) => {
    LOADED.slice(0, count).forEach(item => bag(ctx, { ...item, squash: 0 }));
    if (tied <= 0.003) return;
    const rope = [[14, -33], [22, -50], [31, -64], [39, -66], [48, -54], [57, -38], [60, -20]];
    for (const [i, lift] of [[0, 0], [1, 15]]) {
      const points = rope.map(([x, y]) => ({ x, y: y + lift * Math.sin(clamp((x - 14) / 46, 0, 1) * Math.PI) }));
      Mazal.ink.thread(ctx, points.slice(0, Math.max(2, Math.ceil(points.length * clamp(tied * 2 - i, 0, 1)))), { width: 1.9, alpha: clamp(tied * 2 - i, 0, 1), glow: 0 });
    }
  };

  Mazal.outlet = { DOOR, BENCH, LOADED, build, doors, hands, evening, bag, pigeon, load };
})();
