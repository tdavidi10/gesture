(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { ease, mix, clamp } = Mazal;
  const TURN = Math.PI * 2;
  const BOX = { half: 330, above: 250, below: 100 };

  const dice = seed => {
    let state = seed;
    return () => {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    };
  };

  const crag = (points, amount, seed, rounds) => {
    const roll = dice(seed);
    let line = points;
    for (let round = 0; round < rounds; round++) {
      const power = amount * 0.6 ** round;
      line = line.flatMap((to, i) => {
        if (!i) return [to];
        const from = line[i - 1];
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        return [[(from[0] + to[0]) / 2 + (roll() - 0.5) * power * length, (from[1] + to[1]) / 2 + (roll() - 0.5) * power * length], to];
      });
    }
    return line;
  };

  const trace = (ctx, points) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };

  const shape = (ctx, points, paint) => {
    trace(ctx, points);
    ctx.closePath();
    ctx.fillStyle = paint;
    ctx.fill();
  };

  const downward = (ctx, top, bottom, stops) => {
    const paint = ctx.createLinearGradient(0, top, 0, bottom);
    stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
    return paint;
  };

  const sideways = (ctx, left, right, stops) => {
    const paint = ctx.createLinearGradient(left, 0, right, 0);
    stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
    return paint;
  };

  const chisel = (ctx, outline, box, look) => {
    const roll = dice(look.seed);
    ctx.save();
    trace(ctx, outline);
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < look.count; i++) {
      const x = mix(box[0], box[2], roll());
      const y = mix(box[1], box[3], roll());
      const long = look.long * (0.5 + roll());
      const wide = look.wide * (0.4 + roll());
      const lean = look.lean * (0.6 + roll() * 0.8);
      ctx.fillStyle = `rgba(${roll() < look.balance ? look.light : look.dark},${look.strength * (0.4 + roll() * 0.6)})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + wide, y + long * (0.25 + roll() * 0.3));
      ctx.lineTo(x + lean * long + wide * 0.4, y + long);
      ctx.lineTo(x + lean * long - wide * 0.5, y + long * 0.8);
      ctx.fill();
    }
    ctx.restore();
  };

  const mirror = (ctx, unit, ratio, strength) => {
    const { canvas } = ctx;
    const width = canvas.width;
    const scale = unit * ratio;
    const line = BOX.above * scale;
    const deep = Math.round(62 * scale);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-over';
    const slice = Math.max(1, Math.round(1.6 * scale));
    for (let y = 0; y < deep; y += slice) {
      const from = line - (y + slice) * 1.7;
      if (from < 0) break;
      ctx.globalAlpha = strength * (1 - y / deep) ** 1.4;
      ctx.drawImage(canvas, 0, from, width, slice * 1.7, Math.sin(y * 0.9 / scale) * (1 + (y / scale) * 0.07) * scale, line + y, width, slice);
    }
    ctx.restore();
  };

  const tinyPalm = (ctx, x, y, tall, color) => {
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.7, tall * 0.05);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + tall * 0.05, y - tall * 0.5, x + tall * 0.02, y - tall);
    ctx.stroke();
    ctx.lineWidth = Math.max(0.8, tall * 0.07);
    for (let i = 0; i < 7; i++) {
      const way = -Math.PI * (0.04 + (0.92 * i) / 6);
      const long = tall * 0.3;
      ctx.beginPath();
      ctx.moveTo(x + tall * 0.02, y - tall);
      ctx.quadraticCurveTo(x + Math.cos(way) * long * 0.7, y - tall + Math.sin(way) * long * 0.7, x + Math.cos(way) * long, y - tall + Math.sin(way) * long * 0.35 + tall * 0.09);
      ctx.stroke();
    }
  };

  const losAngeles = ctx => {
    const back = crag([[-330, 0], [-268, -50], [-196, -84], [-128, -108], [-70, -92], [-6, -74], [58, -88], [132, -58], [214, -64], [280, -34], [330, 0]], 0.2, 71, 4);
    shape(ctx, [...back, [330, 2], [-330, 2]], downward(ctx, -108, 0, ['#8fabbd', '#b4c9d2', '#d9e6e6']));
    chisel(ctx, [...back, [330, 2], [-330, 2]], [-330, -108, 330, -10], { seed: 9, count: 210, long: 26, wide: 9, lean: 0.3, light: '255,255,255', dark: '86,120,140', balance: 0.5, strength: 0.13 });
    const hill = crag([[-330, 0], [-262, -36], [-186, -60], [-104, -74], [-44, -72], [8, -50], [58, -24], [104, -9], [150, 0]], 0.13, 23, 4);
    shape(ctx, [...hill, [150, 2], [-330, 2]], downward(ctx, -72, 0, ['#93a883', '#b4c1a0', '#dbe2cf']));
    chisel(ctx, [...hill, [150, 2], [-330, 2]], [-330, -72, 120, -6], { seed: 31, count: 260, long: 17, wide: 7, lean: 0.4, light: '236,232,196', dark: '92,118,88', balance: 0.42, strength: 0.2 });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'ltr';
    [...'HOLLYWOOD'].forEach((letter, i) => {
      const x = -122 + i * 13.4;
      const y = -46 - Math.sin(i * 0.5 + 0.2) * 3.4;
      ctx.font = '800 15.5px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
      ctx.fillStyle = 'rgba(70,92,74,.5)';
      ctx.fillText(letter, x + 1.2, y + 1.1);
      ctx.fillStyle = '#fffefa';
      ctx.fillText(letter, x, y);
    });
    const roll = dice(5);
    const towers = [[52, 15, 40], [70, 13, 58], [84, 17, 74], [103, 15, 63], [119, 19, 92], [140, 14, 70], [155, 18, 104], [175, 15, 60], [191, 13, 46], [206, 16, 36]];
    for (const [x, wide, tall] of towers) {
      const paint = sideways(ctx, x, x + wide, ['#a9c3d1', '#86a5b8', '#7394a9']);
      ctx.fillStyle = paint;
      if (tall === 92) {
        ctx.fillRect(x, -tall + 12, wide, tall);
        ctx.fillRect(x + 2, -tall + 5, wide - 4, 8);
        ctx.fillRect(x + 4.5, -tall, wide - 9, 7);
      } else if (tall === 104) {
        shape(ctx, [[x, 0], [x, -tall + 16], [x + wide * 0.45, -tall + 4], [x + wide, -tall + 9], [x + wide, 0]], paint);
        ctx.fillRect(x + wide * 0.42, -tall - 14, 1.3, 20);
      } else ctx.fillRect(x, -tall, wide, tall);
      ctx.fillStyle = 'rgba(255,255,255,.2)';
      for (let row = -tall + 15; row < -14; row += 5) for (let k = 2.4; k < wide - 2; k += 3.4) if (roll() > 0.34) ctx.fillRect(x + k, row, 1.7, 2.3);
    }
    for (let x = -96; x < 300; x += 5 + roll() * 9) {
      const tall = 5 + roll() * 11 * (x > 20 ? 1.25 : 0.7);
      ctx.fillStyle = ['#c9d8da', '#b9ccd2', '#d8dcd2', '#a9bfc8'][Math.floor(roll() * 4)];
      ctx.fillRect(x, -tall, 6 + roll() * 9, tall);
    }
    const haze = downward(ctx, -46, 1, ['rgba(222,236,238,0)', 'rgba(224,238,238,.62)']);
    ctx.fillStyle = haze;
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillRect(-330, -46, 660, 47);
    ctx.restore();
    for (let i = 0; i < 24; i++) tinyPalm(ctx, -318 + i * 27 + roll() * 15, 1, 15 + roll() * 15, 'rgba(88,122,108,.86)');
    shape(ctx, [[-330, -2.5], [330, -2.5], [330, 2.5], [-330, 2.5]], '#f6ebcf');
  };

  const rock = (ctx, outline, box, seed, tones) => {
    shape(ctx, outline, sideways(ctx, box[0], box[2], tones.body));
    chisel(ctx, outline, box, { seed, count: tones.count, long: tones.long, wide: tones.wide, lean: 0.35, light: tones.light, dark: tones.dark, balance: 0.46, strength: 0.24 });
    ctx.save();
    trace(ctx, outline);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = downward(ctx, box[3] - 34, box[3], ['rgba(50,34,40,0)', 'rgba(44,32,42,.52)']);
    ctx.fillRect(box[0] - 20, box[3] - 34, box[2] - box[0] + 40, 40);
    ctx.restore();
  };

  const surfFoot = (ctx, left, right, y) => {
    const roll = dice(Math.round(left * 7 + 9000));
    for (let i = 0; i < 26; i++) {
      const x = mix(left - 7, right + 7, i / 25);
      ctx.fillStyle = `rgba(255,253,246,${0.36 + roll() * 0.5})`;
      ctx.beginPath();
      ctx.ellipse(x, y + (roll() - 0.4) * 3.4, 4.6 + roll() * 7, 1.1 + roll() * 1.9, 0, 0, 7);
      ctx.fill();
    }
  };

  const malibu = ctx => {
    const back = crag([[-330, 0], [-250, -14], [-170, -36], [-90, -66], [-20, -88], [70, -106], [140, -134], [204, -128], [252, -92], [296, -34], [330, 0]], 0.17, 41, 4);
    shape(ctx, [...back, [330, 2], [-330, 2]], downward(ctx, -146, 0, ['#93a7ab', '#bcc6bf', '#e5e2ce']));
    chisel(ctx, [...back, [330, 2], [-330, 2]], [-330, -146, 330, -8], { seed: 12, count: 260, long: 30, wide: 10, lean: 0.32, light: '255,246,218', dark: '84,108,112', balance: 0.5, strength: 0.15 });
    const front = crag([[-120, 0], [-60, -20], [10, -44], [80, -54], [150, -84], [214, -80], [258, -50], [300, -22], [326, 0]], 0.18, 87, 4);
    shape(ctx, [...front, [330, 2], [-120, 2]], downward(ctx, -96, 0, ['#9ba377', '#c3b98a', '#e9d9ab']));
    chisel(ctx, [...front, [330, 2], [-120, 2]], [-90, -96, 330, -4], { seed: 45, count: 300, long: 20, wide: 8, lean: 0.4, light: '250,232,178', dark: '92,102,66', balance: 0.45, strength: 0.22 });
    const roll = dice(77);
    for (let x = 20; x < 286; x += 13 + roll() * 12) {
      const y = -5 - roll() * 9;
      const wide = 9 + roll() * 9;
      const tall = 6 + roll() * 6;
      ctx.fillStyle = ['#fffaf0', '#f3e6d2', '#e7d7c4'][Math.floor(roll() * 3)];
      ctx.fillRect(x, y - tall, wide, tall + 2);
      ctx.fillStyle = 'rgba(86,112,128,.62)';
      ctx.fillRect(x + 1.5, y - tall + 2, wide - 3, 2.3);
      ctx.fillStyle = 'rgba(120,96,80,.5)';
      for (let k = 1; k < wide; k += 3.4) ctx.fillRect(x + k, y + 2, 0.8, -y - 1);
    }
    shape(ctx, [[-60, -2.5], [330, -3.5], [330, 3], [-60, 1]], '#f4e2bb');
    const tones = { body: ['#7c5a52', '#b98463', '#e4b484'], light: '255,222,170', dark: '78,48,52', count: 150, long: 24, wide: 9 };
    const small = crag([[-218, 25], [-210, 2], [-200, -14], [-188, -24], [-178, -8], [-168, 10], [-162, 25]], 0.24, 3, 3);
    rock(ctx, small, [-218, -26, -162, 26], 8, { ...tones, count: 50 });
    surfFoot(ctx, -218, -162, 25);
  };

  const NEEDLE = crag([[-206, 62], [-203, 20], [-197, -30], [-186, -76], [-172, -106], [-160, -92], [-150, -50], [-142, -2], [-134, 34], [-128, 62]], 0.2, 8, 4);
  const ARCH = crag([[-112, 48], [-109, 4], [-104, -52], [-92, -108], [-74, -154], [-48, -184], [-20, -196], [10, -186], [38, -160], [60, -118], [74, -66], [82, -10], [92, 48]], 0.15, 52, 4);
  const HOLE = crag([[-56, 50], [-56, 6], [-52, -40], [-38, -78], [-12, -96], [16, -86], [34, -52], [40, -6], [44, 50]], 0.12, 4, 4);
  const STUMP = crag([[104, 40], [108, 8], [114, -26], [124, -44], [134, -30], [142, 2], [148, 40]], 0.22, 15, 3);
  const BLUFF = crag([[150, 84], [158, 30], [164, -36], [172, -96], [186, -146], [210, -176], [240, -166], [272, -112], [300, -46], [318, 20], [328, 84]], 0.13, 90, 4);
  const STAIRS = [[196, -158], [176, -120], [194, -90], [174, -56], [192, -26], [168, 6], [186, 36], [162, 70]];

  const elMatador = ctx => {
    const veil = crag([[-330, 0], [-280, -16], [-236, -38], [-206, -30], [-168, -12], [-140, 0]], 0.16, 27, 3);
    shape(ctx, [...veil, [-140, 2], [-330, 2]], downward(ctx, -38, 0, ['rgba(196,142,150,.8)', 'rgba(236,184,166,.6)']));
    const tones = { body: ['#5b3b47', '#8c5550', '#c98662'], light: '255,204,146', dark: '62,34,48', count: 240, long: 34, wide: 11 };

    rock(ctx, STUMP, [104, -46, 148, 41], 33, { ...tones, body: ['#c07c5e', '#8a5450', '#5f3d49'], count: 70, long: 18 });
    surfFoot(ctx, 102, 150, 40);

    const bluff = [...BLUFF];
    shape(ctx, bluff, sideways(ctx, 150, 328, ['#e0a271', '#b67659', '#7d5054', '#5f3f4d']));
    chisel(ctx, bluff, [150, -176, 328, 80], { seed: 71, count: 330, long: 40, wide: 12, lean: -0.3, light: '255,214,154', dark: '74,42,54', balance: 0.44, strength: 0.23 });
    ctx.fillStyle = '#8b8a58';
    BLUFF.forEach(([x, y], i) => {
      if (i % 2 || y > -152) return;
      ctx.beginPath();
      ctx.ellipse(x, y, 6.8, 2.8, 0, 0, 7);
      ctx.fill();
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [away, color, width] of [[1.6, 'rgba(66,38,46,.6)', 6], [0, '#e9c79c', 4.4], [0, '#8d5f4d', 1.1]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      trace(ctx, STAIRS.map(([x, y]) => [x + away, y + away]));
      ctx.stroke();
    }
    ctx.strokeStyle = '#6d4742';
    ctx.lineWidth = 0.9;
    STAIRS.slice(1).forEach(([x, y], i) => {
      const [fromX, fromY] = STAIRS[i];
      for (let k = 0; k <= 9; k++) {
        const at = [mix(fromX, x, k / 9), mix(fromY, y, k / 9)];
        ctx.beginPath();
        ctx.moveTo(at[0] - 2.4, at[1]);
        ctx.lineTo(at[0] + 2.4, at[1]);
        ctx.stroke();
      }
    });
    surfFoot(ctx, 148, 330, 84);

    ctx.save();
    ctx.beginPath();
    ctx.rect(-330, -250, 660, 350);
    HOLE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip('evenodd');
    rock(ctx, ARCH, [-112, -198, 92, 50], 28, { ...tones, count: 420, body: ['#6a4450', '#9a5f56', '#7c4d50', '#c68461'] });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,216,158,.9)';
    ctx.lineWidth = 2.4;
    trace(ctx, HOLE.slice(1, HOLE.length - 1));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,130,.32)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#8b8a58';
    ARCH.forEach(([x, y], i) => {
      if (i % 2 || y > -174) return;
      ctx.beginPath();
      ctx.ellipse(x, y + 0.6, 6.6, 2.7, 0, 0, 7);
      ctx.fill();
    });
    surfFoot(ctx, -116, -54, 49);
    surfFoot(ctx, 42, 96, 49);

    rock(ctx, NEEDLE, [-206, -108, -128, 63], 61, { ...tones, count: 170, body: ['#5b3b47', '#94584f', '#dc9a6d'] });
    surfFoot(ctx, -208, -126, 62);
  };

  const mugu = ctx => {
    const islands = crag([[-330, -8], [-290, -17], [-250, -20], [-214, -9], [-190, 0]], 0.18, 66, 3);
    shape(ctx, [...islands, [-190, 1], [-330, 1]], downward(ctx, -20, 0, ['#b7a6b6', '#dcc3bd']));
    const cliff = crag([[168, 6], [176, -46], [196, -96], [218, -142], [240, -156], [266, -128], [290, -70], [318, -22], [330, 6]], 0.15, 19, 4);
    const wall = [...cliff, [330, 8], [168, 8]];
    shape(ctx, wall, sideways(ctx, 160, 330, ['#dca271', '#b0775c', '#8a5f56', '#6f4d50']));
    chisel(ctx, wall, [160, -222, 330, 0], { seed: 61, count: 230, long: 42, wide: 13, lean: -0.35, light: '255,206,146', dark: '80,48,54', balance: 0.42, strength: 0.23 });
    const outline = crag([[-168, 10], [-150, -18], [-128, -40], [-112, -74], [-88, -96], [-74, -132], [-52, -152], [-34, -168], [-16, -154], [-2, -128], [22, -118], [44, -92], [62, -84], [84, -50], [104, -34], [122, 10]], 0.17, 101, 4);
    const body = [...outline, [122, 12], [-168, 12]];
    shape(ctx, body, sideways(ctx, -168, 122, ['#6d4c50', '#9a6853', '#d3966a', '#f0be88']));
    chisel(ctx, body, [-168, -168, 122, 6], { seed: 202, count: 420, long: 40, wide: 13, lean: 0.42, light: '255,216,160', dark: '74,44,52', balance: 0.47, strength: 0.25 });
    ctx.save();
    trace(ctx, body);
    ctx.closePath();
    ctx.clip();
    shape(ctx, crag([[-34, -170], [-20, -120], [-34, -80], [-14, -44], [-30, 14], [-180, 14], [-180, -40], [-112, -80], [-74, -136]], 0.1, 7, 3), 'rgba(70,44,62,.34)');
    ctx.fillStyle = downward(ctx, -30, 12, ['rgba(74,70,60,0)', 'rgba(64,56,52,.6)']);
    ctx.fillRect(-180, -30, 320, 44);
    ctx.restore();
    const roll = dice(14);
    for (let i = 0; i < 46; i++) {
      const x = -182 + i * 7.2 + roll() * 4;
      const size = 3 + roll() * 6.5;
      ctx.fillStyle = ['#8a6257', '#b07c60', '#6e4f52', '#c99a74'][Math.floor(roll() * 4)];
      ctx.beginPath();
      ctx.ellipse(x, 9 + roll() * 4, size, size * 0.68, roll() - 0.5, 0, 7);
      ctx.fill();
    }
    surfFoot(ctx, -186, 150, 15);
  };

  const sanDiego = ctx => {
    const land = crag([[-330, -13], [-250, -20], [-160, -15], [-60, -17], [40, -8], [120, 0]], 0.12, 6, 3);
    shape(ctx, [...land, [120, 1], [-330, 1]], downward(ctx, -20, 0, ['#a58fa6', '#d8afa9']));
    const roll = dice(33);
    for (const [x, wide, tall] of [[-318, 12, 36], [-302, 10, 46], [-288, 13, 40], [-272, 9, 54], [-259, 12, 44], [-243, 10, 34], [-229, 13, 27]]) {
      ctx.fillStyle = sideways(ctx, x, x + wide, ['#9b87a4', '#c59da6']);
      ctx.fillRect(x, -tall, wide, tall);
      ctx.fillStyle = 'rgba(255,226,166,.75)';
      for (let row = -tall + 4; row < -12; row += 5) for (let k = 2; k < wide - 2; k += 3.2) if (roll() > 0.55) ctx.fillRect(x + k, row, 1.4, 1.9);
    }
    const deck = x => {
      const way = (x + 330) / 420;
      return -14 - Math.sin(clamp(way, 0, 1) * Math.PI) ** 0.8 * 45;
    };
    ctx.strokeStyle = '#8b7391';
    ctx.lineCap = 'butt';
    for (let i = 0; i <= 17; i++) {
      const x = -322 + i * 24.2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, deck(x));
      ctx.lineTo(x, 2);
      ctx.stroke();
    }
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    for (let x = -332; x <= 92; x += 6) (x === -332 ? ctx.moveTo(x, deck(x)) : ctx.lineTo(x, deck(x)));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,170,.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -332; x <= 92; x += 6) (x === -332 ? ctx.moveTo(x, deck(x) - 2.4) : ctx.lineTo(x, deck(x) - 2.4));
    ctx.stroke();
    const cliff = crag([[84, 12], [94, -16], [112, -40], [140, -52], [176, -60], [222, -62], [262, -56], [292, -36], [314, -12], [328, 12]], 0.12, 48, 4);
    const wall = [...cliff, [330, 14], [84, 14]];
    shape(ctx, wall, sideways(ctx, 84, 330, ['#f0b183', '#bd7e68', '#8a5f62']));
    chisel(ctx, wall, [84, -72, 330, 8], { seed: 82, count: 220, long: 26, wide: 9, lean: 0.2, light: '255,214,160', dark: '92,56,66', balance: 0.44, strength: 0.24 });
    ctx.fillStyle = '#7f7a58';
    cliff.forEach(([x, y], i) => {
      if (i % 3 || x < 116 || x > 284) return;
      ctx.beginPath();
      ctx.ellipse(x, y - 0.5, 7, 3.2, 0, 0, 7);
      ctx.fill();
    });
    for (const [x, y, tall] of [[122, -42, 40], [206, -60, 40], [222, -61, 52]]) tinyPalm(ctx, x, y, tall, '#6a5a5c');
    ctx.fillStyle = sideways(ctx, 150, 184, ['#fff3df', '#d9b3a4']);
    ctx.fillRect(150, -76, 34, 20);
    shape(ctx, [[147, -75], [167, -87], [187, -75]], '#8e5a57');
    ctx.fillStyle = sideways(ctx, 160, 173, ['#fffaf0', '#dcb6a8']);
    ctx.fillRect(160, -102, 13, 28);
    ctx.fillStyle = '#5d4a55';
    ctx.fillRect(158.4, -104, 16.2, 2.6);
    ctx.fillRect(161.4, -112.5, 10.2, 1.8);
    shape(ctx, [[160.8, -112], [166.5, -119], [172.2, -112]], '#8e5a57');
    ctx.fillStyle = '#ffe6a8';
    ctx.fillRect(162.4, -110.8, 8.2, 7);
    surfFoot(ctx, 82, 330, 12);
  };

  const valley = ctx => {
    const back = crag([[-330, 0], [-262, -34], [-190, -70], [-110, -92], [-30, -84], [50, -116], [130, -98], [210, -64], [276, -28], [330, 0]], 0.16, 61, 4);
    shape(ctx, [...back, [330, 2], [-330, 2]], downward(ctx, -118, 0, ['#b9a3ae', '#dcb8a6', '#f0d3ae']));
    const front = crag([[-330, 0], [-240, -22], [-150, -44], [-60, -34], [40, -52], [140, -40], [240, -26], [330, 0]], 0.14, 19, 4);
    shape(ctx, [...front, [330, 2], [-330, 2]], downward(ctx, -54, 0, ['#c9a877', '#e6c78e', '#f3dcab']));
    const roll = dice(8);
    ctx.fillStyle = 'rgba(122,128,78,.75)';
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      ctx.ellipse(-280 + roll() * 560, -4 - roll() * 20, 4 + roll() * 5, 2.6 + roll() * 2, 0, 0, 7);
      ctx.fill();
    }
  };

  const PLACES = [
    { paint: losAngeles, mirror: 0.36 },
    { paint: ctx => Mazal.inn.paintHills(ctx), mirror: 0.3 },
    { paint: malibu, mirror: 0.34 },
    { paint: elMatador, mirror: 0.2 },
    { paint: mugu, mirror: 0.42 },
    { paint: valley, mirror: 0.3 },
    { paint: sanDiego, mirror: 0.42 },
    { paint: ctx => Mazal.vegas.paintStrip(ctx), mirror: 0.5 },
  ];

  const develop = (place, unit, ratio) => {
    const sheet = document.createElement('canvas');
    const scale = unit * ratio;
    sheet.width = Math.ceil(BOX.half * 2 * scale);
    sheet.height = Math.ceil((BOX.above + BOX.below) * scale);
    const ctx = sheet.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, BOX.half * scale, BOX.above * scale);
    place.paint(ctx);
    mirror(ctx, unit, ratio, place.mirror);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    const edges = ctx.createLinearGradient(0, 0, sheet.width, 0);
    [[0, 0], [0.035, 1], [0.965, 1], [1, 0]].forEach(([at, alpha]) => edges.addColorStop(at, `rgba(0,0,0,${alpha})`));
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    return sheet;
  };

  const frond = (ctx, way, long, droop, tones) => {
    const tip = { x: Math.cos(way) * long, y: Math.sin(way) * long * 0.62 + droop };
    const bend = { x: Math.cos(way) * long * 0.52, y: Math.sin(way) * long * 0.95 - long * 0.13 };
    const at = x => ({
      x: 2 * x * (1 - x) * bend.x + x * x * tip.x,
      y: 2 * x * (1 - x) * bend.y + x * x * tip.y,
    });
    ctx.strokeStyle = tones[0];
    ctx.lineWidth = long * 0.03;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(bend.x, bend.y, tip.x, tip.y);
    ctx.stroke();
    for (let i = 2; i <= 22; i++) {
      const x = i / 22;
      const from = at(x);
      const before = at(x - 0.03);
      const angle = Math.atan2(from.y - before.y, from.x - before.x);
      const leaf = long * 0.27 * Math.sin(Math.PI * Math.min(0.94, x * 0.86 + 0.1));
      ctx.lineWidth = long * 0.022;
      for (const side of [1, -1]) {
        ctx.strokeStyle = side > 0 ? tones[1] : tones[2];
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(from.x + Math.cos(angle + side * 0.75) * leaf * 0.6, from.y + Math.sin(angle + side * 0.75) * leaf * 0.6 + leaf * 0.05, from.x + Math.cos(angle + side * 0.6) * leaf, from.y + Math.sin(angle + side * 0.6) * leaf + leaf * 0.3);
        ctx.stroke();
      }
    }
  };

  const CROWN = 1.36;

  const growPalm = (tall, lean, seed, scale) => {
    const sheet = document.createElement('canvas');
    const half = tall * 0.42;
    sheet.width = Math.ceil(half * 2 * scale);
    sheet.height = Math.ceil((tall * CROWN + 8) * scale);
    const ctx = sheet.getContext('2d');
    ctx.scale(scale, scale);
    ctx.translate(half, tall * CROWN);
    ctx.lineCap = 'round';
    const head = { x: lean * tall, y: -tall };
    const width = tall * 0.024;
    const trunk = x => ({ x: head.x * x * x, y: head.y * x });
    const bark = [];
    for (let i = 0; i <= 30; i++) bark.push([trunk(i / 30).x - width * mix(1.25, 0.72, i / 30), trunk(i / 30).y]);
    for (let i = 30; i >= 0; i--) bark.push([trunk(i / 30).x + width * mix(1.25, 0.72, i / 30), trunk(i / 30).y]);
    shape(ctx, bark, sideways(ctx, -width, width + head.x, ['#6e5648', '#a5866a', '#8a6b56']));
    ctx.strokeStyle = 'rgba(66,46,40,.32)';
    ctx.lineWidth = tall * 0.004;
    for (let i = 1; i < 44; i++) {
      const at = trunk(i / 44);
      ctx.beginPath();
      ctx.moveTo(at.x - width, at.y);
      ctx.quadraticCurveTo(at.x, at.y + width * 0.6, at.x + width, at.y);
      ctx.stroke();
    }
    ctx.translate(head.x, head.y);
    const roll = dice(seed);
    ctx.fillStyle = '#9b7d55';
    ctx.beginPath();
    ctx.ellipse(0, tall * 0.045, tall * 0.036, tall * 0.066, 0, 0, 7);
    ctx.fill();
    const ways = [0.2, 0.34, 0.47, 0.03, -0.08, 0.95, 1.1, 0.62, 0.78, 0.5, 0.25, 0.75].map(way => -Math.PI * (way + (roll() - 0.5) * 0.06));
    ways.forEach((way, i) => {
      const low = Math.abs(Math.cos(way));
      frond(ctx, way, tall * (0.25 + roll() * 0.06), tall * (0.035 + low * 0.085), i < 5 ? ['#4f6f4c', '#5b7f55', '#456245'] : ['#5f8453', '#7ea566', '#577a4c']);
    });
    return { sheet, half, tall: tall * CROWN };
  };

  const SKIN = {
    her: { body: '#fbd0b4', edge: '#c9806c', tip: '#f2a088', cheek: 'rgba(238,127,107,.4)', line: '#6b3236' },
    him: { body: '#f1eee0', edge: '#7f969c', tip: '#c6d5d5', cheek: 'rgba(229,143,124,.3)', line: '#2f444d' },
  };

  const starling = (ctx, look) => {
    const { x, y, size, who, turn, open, wave } = look;
    const tones = SKIN[who];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(size, size);
    const outline = () => {
      ctx.beginPath();
      const count = 5;
      for (let i = 0; i < count; i++) {
        const way = -Math.PI / 2 + (i * TURN) / count + (i === 1 || i === 4 ? wave * (i === 1 ? -1 : 1) : 0);
        const next = -Math.PI / 2 + ((i + 1) * TURN) / count + (i === 0 ? -wave : i === 3 ? wave : 0);
        const side = 0.2;
        const from = { x: Math.cos(way) - Math.cos(way + Math.PI / 2) * side, y: Math.sin(way) - Math.sin(way + Math.PI / 2) * side };
        const to = { x: Math.cos(way) + Math.cos(way + Math.PI / 2) * side, y: Math.sin(way) + Math.sin(way + Math.PI / 2) * side };
        if (i) ctx.lineTo(from.x, from.y);
        else ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(Math.cos(way) * 1.2, Math.sin(way) * 1.2, to.x, to.y);
        const middle = (way + next) / 2;
        const goal = { x: Math.cos(next) - Math.cos(next + Math.PI / 2) * side, y: Math.sin(next) - Math.sin(next + Math.PI / 2) * side };
        ctx.quadraticCurveTo(Math.cos(middle) * 0.42, Math.sin(middle) * 0.42, goal.x, goal.y);
      }
      ctx.closePath();
    };
    ctx.save();
    ctx.translate(0.035, 0.05);
    outline();
    ctx.fillStyle = tones.edge;
    ctx.fill();
    ctx.restore();
    outline();
    const paint = ctx.createRadialGradient(-0.2, -0.25, 0.05, 0, 0, 1.1);
    paint.addColorStop(0, '#fff8ec');
    paint.addColorStop(0.42, tones.body);
    paint.addColorStop(1, tones.tip);
    ctx.fillStyle = paint;
    ctx.fill();
    ctx.fillStyle = tones.cheek;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 0.33, 0.14, 0.12, 0.075, 0, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = ctx.fillStyle = tones.line;
    ctx.lineWidth = 0.05;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      if (open) ctx.ellipse(side * 0.19, -0.01, 0.052, 0.07, 0, 0, 7);
      else ctx.arc(side * 0.2, -0.05, 0.095, Math.PI * 0.15, Math.PI * 0.85);
      if (open) ctx.fill();
      else ctx.stroke();
    }
    if (look.cheer > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0.2, mix(0.06, 0.13, look.cheer), mix(0.02, 0.14, look.cheer), 0, 0, 7);
      ctx.fillStyle = '#8c2437';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#ff8b93';
      ctx.beginPath();
      ctx.ellipse(0, 0.33, 0.1, 0.07, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    }
    ctx.beginPath();
    if (look.sad > 0.02) {
      ctx.moveTo(-0.11, 0.2);
      ctx.quadraticCurveTo(0, 0.2 + mix(0.12, -0.14, look.sad), 0.11, 0.2);
      for (const side of [-1, 1]) {
        ctx.moveTo(side * 0.31, -0.13);
        ctx.lineTo(side * 0.11, -0.13 - 0.1 * look.sad);
      }
    } else ctx.arc(0, 0.09, 0.1, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.restore();
  };

  const wheel = (ctx, x, y, radius, turn) => {
    ctx.fillStyle = '#1b1f26';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#2e353e';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.76, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(radius, radius);
    for (let i = 0; i < 9; i++) {
      ctx.rotate(TURN / 9);
      shape(ctx, [[-0.07, -0.12], [0.06, -0.44], [0.12, -0.73], [0.3, -0.67], [0.2, -0.36], [0.07, -0.1]], '#d5dbe1');
      shape(ctx, [[0.06, -0.44], [0.12, -0.73], [0.19, -0.71], [0.1, -0.4]], '#f7f9fb');
    }
    ctx.restore();
    ctx.strokeStyle = '#c9d0d8';
    ctx.lineWidth = radius * 0.055;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.76, 0, 7);
    ctx.stroke();
    ctx.fillStyle = '#e6eaee';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.17, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#5b6672';
    ctx.lineWidth = radius * 0.04;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 0.12, radius * 0.08, 0, 0, 7);
    ctx.moveTo(x - radius * 0.02, y - radius * 0.05);
    ctx.lineTo(x - radius * 0.05, y + radius * 0.05);
    ctx.moveTo(x + radius * 0.05, y - radius * 0.05);
    ctx.lineTo(x + radius * 0.02, y + radius * 0.05);
    ctx.stroke();
  };

  const SEATS = { him: { x: -7.5, y: -21.4, size: 15.5 }, her: { x: 9, y: -45, size: 17.5 } };
  const PAINT = ['#ffffff', '#ffffff', '#f3f6f9', '#d3dbe4'];
  const AXLES = [-41, 37];
  const TYRE = 10;

  const carBody = ctx => {
    ctx.beginPath();
    ctx.moveTo(-58, 6.6);
    ctx.quadraticCurveTo(-65.4, 6.2, -66.4, 2.6);
    ctx.lineTo(-67.2, -4.4);
    ctx.quadraticCurveTo(-67, -9.4, -62.6, -11.6);
    ctx.bezierCurveTo(-53, -16.4, -40, -18.8, -27, -20.2);
    ctx.bezierCurveTo(-19, -26, -12, -31.4, -5, -34);
    ctx.bezierCurveTo(4, -36.9, 15, -36.7, 24, -33.4);
    ctx.bezierCurveTo(33, -30, 40, -25.6, 47, -22.4);
    ctx.quadraticCurveTo(54, -20.4, 60, -20.9);
    ctx.lineTo(66.6, -21.9);
    ctx.lineTo(65, -17.8);
    ctx.quadraticCurveTo(66.4, -12, 67.8, -7);
    ctx.lineTo(67.6, 1);
    ctx.quadraticCurveTo(66.6, 5.8, 60, 6.6);
    ctx.closePath();
  };
  const glasshouse = ctx => {
    ctx.beginPath();
    ctx.moveTo(-26.4, -16.8);
    ctx.bezierCurveTo(-19, -23.4, -12, -29.4, -5, -32);
    ctx.bezierCurveTo(4, -34.8, 14, -34.6, 22, -31.6);
    ctx.bezierCurveTo(29, -28.8, 35, -25, 40.4, -20.6);
    ctx.quadraticCurveTo(36, -18.6, 30, -18.4);
    ctx.lineTo(0, -17.2);
    ctx.closePath();
  };
  const frontWindow = ctx => {
    ctx.beginPath();
    ctx.moveTo(-22.6, -18);
    ctx.bezierCurveTo(-16, -23.6, -11, -28.2, -4.6, -30.6);
    ctx.quadraticCurveTo(-1.4, -31.6, 1.4, -31.9);
    ctx.lineTo(-0.4, -18.4);
    ctx.closePath();
  };
  const rearWindow = ctx => {
    ctx.beginPath();
    ctx.moveTo(3, -18.6);
    ctx.lineTo(4.6, -32.1);
    ctx.bezierCurveTo(10, -32.6, 16, -32.2, 20.6, -30.4);
    ctx.quadraticCurveTo(24.4, -28.8, 25.6, -26.6);
    ctx.lineTo(28.6, -19.6);
    ctx.closePath();
  };

  const car = (ctx, look) => {
    const { x, y, unit, pitch, roll, wind, riders, now, bounce, bags, tied, air, thrill, scare } = look;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.fillStyle = `rgba(70,48,52,${0.26 * (1 - air)})`;
    ctx.beginPath();
    ctx.ellipse(1, 1, 70, 5, 0, 0, 7);
    ctx.fill();
    ctx.rotate(pitch);
    ctx.translate(0, -11 - bounce);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const nod = Math.sin(now / 260) * 0.05;
    if (riders > 0.01) {
      const { her } = SEATS;
      const flutter = Array.from({ length: 14 }, (_, i) => {
        const way = i / 13;
        return { x: her.x + 5 + way * mix(16, 48, wind), y: her.y + 10 + way * mix(15, -6, wind) + Math.sin(now / 95 - way * 7) * 5 * way * (0.25 + wind) };
      });
      starling(ctx, { x: her.x, y: her.y - thrill * 3, size: her.size * riders * (1 + thrill * 0.12), who: 'her', turn: 0.06 + nod, open: false, wave: mix(-0.1 - wind * 0.32, 0.4 + Math.sin(now / 70) * 0.09, thrill), cheer: thrill });
      Mazal.ink.thread(ctx, flutter, { width: 2.6, alpha: Math.min(1, riders), glow: 0 });
    }
    Mazal.outlet.load(ctx, bags, tied);
    shape(ctx, [[20, -34.4], [28.6, -36.8], [28, -31.6]], '#2a313b');
    carBody(ctx);
    ctx.fillStyle = downward(ctx, -36, 7, PAINT);
    ctx.fill();
    ctx.save();
    carBody(ctx);
    ctx.clip();
    shape(ctx, [[-31, -14.6], [-0.4, -7], [31, -15.4], [46, -13.4], [24, -2.4], [0, 0.2], [-31, 3.6]], 'rgba(120,140,164,.18)');
    shape(ctx, [[-31, -14.6], [-0.4, -7], [-31, -4.6]], 'rgba(255,255,255,.62)');
    shape(ctx, [[-0.4, -7], [31, -15.4], [24, -2.4], [0, 0.2]], 'rgba(96,116,142,.13)');
    shape(ctx, [[-31, 3.6], [0, 0.2], [24, -2.4], [24, 8], [-31, 8]], 'rgba(92,110,134,.27)');
    shape(ctx, [[48, -9.4], [68, -13], [68, 7], [44, 7]], 'rgba(110,130,154,.2)');
    shape(ctx, [[-68, -4], [-52, -6.6], [-52, 7], [-68, 7]], 'rgba(110,130,154,.16)');
    shape(ctx, [[-29, 5.2], [25, 5.2], [25, 8], [-29, 8]], '#262d37');
    shape(ctx, [[-68, -8.4], [-64.2, -8.2], [-65, -3.8], [-68, -3.6]], '#1a2028');
    shape(ctx, [[-68, -1.6], [-62.4, -2.6], [-57.8, 4.4], [-60, 7], [-68, 7]], '#1a2028');
    shape(ctx, [[-68, 3.4], [-63.4, 2.2], [-60.4, 5], [-61, 7], [-68, 7]], '#f3f6f9');
    shape(ctx, [[46, 7], [51.4, 2.4], [60.6, -5.4], [68, -6.6], [68, 7]], '#2c343e');
    shape(ctx, [[54.4, 1.8], [61.6, -3.8], [68, -4.6], [68, -3.2], [62.6, -2.6], [56.6, 2.4]], '#aeb8c3');
    shape(ctx, [[62, -1.2], [68, -1.8], [68, 0.2], [61.4, 0.6]], '#c9243a');
    ctx.strokeStyle = 'rgba(120,138,160,.55)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-31, -14.6);
    ctx.lineTo(-0.4, -7);
    ctx.lineTo(31, -15.4);
    ctx.moveTo(-60, -10.8);
    ctx.quadraticCurveTo(-46, -16.2, -28, -17.4);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(92,108,130,.5)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(-26.6, -16.6);
    ctx.quadraticCurveTo(-30.6, -7, -28.4, 3.6);
    ctx.lineTo(17, 3.8);
    ctx.quadraticCurveTo(24.6, -1, 28, -9.6);
    ctx.quadraticCurveTo(30.4, -14.6, 30, -18.2);
    ctx.moveTo(1, -17);
    ctx.quadraticCurveTo(-1.4, -7, 0.4, 3.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(92,108,130,.4)';
    ctx.beginPath();
    ctx.arc(38.6, -14.4, 2.7, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(88,104,126,.6)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    carBody(ctx);
    ctx.stroke();

    glasshouse(ctx);
    ctx.fillStyle = '#12171f';
    ctx.fill();
    for (const pane of [frontWindow, rearWindow]) {
      pane(ctx);
      ctx.fillStyle = downward(ctx, -33, -17, ['#3b4a5e', '#6f8499', '#a9bac7']);
      ctx.fill();
    }
    if (riders > 0.01) {
      const { him } = SEATS;
      ctx.save();
      frontWindow(ctx);
      ctx.clip();
      starling(ctx, { x: him.x + Math.sin(now / 24) * 0.7 * scare, y: him.y, size: him.size * riders, who: 'him', turn: -0.05 - nod, open: true, wave: mix(0.1, 0.7, Math.max(scare, thrill)), sad: scare, cheer: thrill * (1 - scare) });
      ctx.restore();
    }
    for (const pane of [frontWindow, rearWindow]) {
      ctx.save();
      pane(ctx);
      ctx.clip();
      shape(ctx, [[-19, -16], [-13, -16], [0, -35], [-6, -35]], 'rgba(255,255,255,.14)');
      shape(ctx, [[8, -16], [15, -16], [22, -35], [15, -35]], 'rgba(255,255,255,.2)');
      ctx.restore();
    }

    for (const [from, to, y] of [[-9, -3, -13], [19.6, 25.8, -15]]) {
      ctx.strokeStyle = 'rgba(82,98,120,.55)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(from, y + 0.7);
      ctx.lineTo(to, y + 0.5);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(from, y);
      ctx.lineTo(to, y - 0.2);
      ctx.stroke();
    }
    shape(ctx, [[-22.4, -16.6], [-17.6, -16.8], [-17, -18.6], [-21.6, -18.8]], '#1a2028');
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(82,98,120,.7)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(-20.4, -19.6, 4, 2.3, -0.12, 0, 7);
    ctx.fill();
    ctx.stroke();

    shape(ctx, [[-66.4, -8.8], [-61.4, -12], [-47.4, -15.8], [-51.4, -11.6], [-65.8, -6.8]], '#28303a');
    shape(ctx, [[-60, -9.4], [-53, -11.6], [-54.4, -10.4], [-60.4, -8.2]], '#8f9cab');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-66.6, -9);
    ctx.quadraticCurveTo(-62, -12, -48.2, -15.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(82,98,120,.45)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-62.8, -12.6);
    ctx.quadraticCurveTo(-56, -15.2, -47.6, -16.8);
    ctx.stroke();

    shape(ctx, [[43.6, -15.2], [65.2, -18.4], [65.8, -14.6], [57.6, -13.6], [53.2, -9]], '#c3142b');
    shape(ctx, [[46.6, -14.9], [65.2, -17.6], [65.4, -16.2], [55, -14.8]], '#ff5a5f');
    shape(ctx, [[57.8, -13.4], [65.9, -14.4], [66.4, -12.2], [55.8, -11.2]], '#f1f4f7');
    ctx.strokeStyle = 'rgba(82,98,120,.6)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(47, -22.2);
    ctx.quadraticCurveTo(56, -19.2, 65.6, -19.8);
    ctx.stroke();

    ctx.font = '800 3.1px Roboto, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.fillStyle = '#5d6c7e';
    ctx.fillText('ELANTRA', 56.4, -7.4);
    ctx.fillStyle = '#161b22';
    for (const at of AXLES) {
      ctx.beginPath();
      ctx.moveTo(at - TYRE - 1.2, 6.8);
      ctx.arc(at, 1, TYRE + 1.2, Math.PI, 0);
      ctx.lineTo(at + TYRE + 1.2, 6.8);
      ctx.fill();
    }
    ctx.translate(0, bounce);
    for (const at of AXLES) wheel(ctx, at, 1, TYRE, roll);
    ctx.restore();
  };

  const pier = (ctx, x, y, unit, now) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.strokeStyle = '#8a7a72';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      ctx.moveTo(-118 + i * 10, -15);
      ctx.lineTo(-119 + i * 10, 13 + (i % 2) * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#b79e86';
    ctx.fillRect(-124, -19, 252, 5);
    ctx.strokeStyle = 'rgba(255,250,238,.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-124, -23);
    ctx.lineTo(128, -23);
    ctx.stroke();
    for (const [at, wide, tall, wall, roof] of [[-112, 30, 13, '#fdf3e0', '#d9675a'], [-76, 22, 11, '#e9f1ee', '#5f9fae'], [66, 26, 14, '#fff1d6', '#e0a24e'], [98, 24, 12, '#fdf3e0', '#d9675a']]) {
      ctx.fillStyle = wall;
      ctx.fillRect(at, -19 - tall, wide, tall);
      shape(ctx, [[at - 2, -19 - tall], [at + wide / 2, -28 - tall], [at + wide + 2, -19 - tall]], roof);
    }
    ctx.strokeStyle = '#e8b45a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const way = i / 40;
      const at = [-52 + way * 118, -30 - Math.abs(Math.sin(way * 8.4)) * 21 * (1 - way * 0.35)];
      if (i) ctx.lineTo(...at);
      else ctx.moveTo(...at);
    }
    ctx.stroke();
    const middle = { x: 14, y: -72 };
    ctx.strokeStyle = '#8d9aa6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(middle.x - 17, -19);
    ctx.lineTo(middle.x, middle.y);
    ctx.lineTo(middle.x + 17, -19);
    ctx.stroke();
    const spin = now / 5200;
    ctx.strokeStyle = 'rgba(255,255,255,.92)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 14; i++) {
      const way = spin + (i * TURN) / 14;
      ctx.beginPath();
      ctx.moveTo(middle.x, middle.y);
      ctx.lineTo(middle.x + Math.cos(way) * 41, middle.y + Math.sin(way) * 41);
      ctx.stroke();
    }
    ctx.lineWidth = 1.8;
    for (const ring of [41, 33]) {
      ctx.beginPath();
      ctx.arc(middle.x, middle.y, ring, 0, 7);
      ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const way = spin + (i * TURN) / 14;
      ctx.fillStyle = ['#e8604f', '#f2b544', '#4f9fb5', '#f08d78'][i % 4];
      ctx.beginPath();
      ctx.roundRect(middle.x + Math.cos(way) * 41 - 3.6, middle.y + Math.sin(way) * 41, 7.2, 6.2, 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const longPier = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.strokeStyle = '#8b7568';
    ctx.lineWidth = 1.9;
    for (let i = 0; i < 27; i++) {
      ctx.beginPath();
      ctx.moveTo(-190 + i * 10.4, -13);
      ctx.lineTo(-191 + i * 10.4, 13 + (i % 2) * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#c0a68c';
    ctx.fillRect(-196, -17, 282, 5);
    ctx.strokeStyle = 'rgba(255,252,244,.9)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-196, -22);
    ctx.lineTo(86, -22);
    ctx.stroke();
    for (const [at, wide, tall] of [[6, 30, 19], [46, 32, 22]]) {
      ctx.fillStyle = sideways(ctx, at, at + wide, ['#ffffff', '#f4f0e6', '#d7dcdc']);
      ctx.fillRect(at, -17 - tall, wide, tall);
      shape(ctx, [[at - 3, -17 - tall], [at + 5, -27 - tall], [at + wide - 5, -27 - tall], [at + wide + 3, -17 - tall]], '#5d93b4');
      ctx.fillStyle = 'rgba(74,116,142,.75)';
      for (let k = 4; k < wide - 5; k += 7.4) ctx.fillRect(at + k, -12 - tall, 4, 6.6);
      ctx.strokeStyle = '#5d93b4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(at + wide / 2, -27 - tall);
      ctx.lineTo(at + wide / 2, -40 - tall);
      ctx.stroke();
      shape(ctx, [[at + wide / 2, -40 - tall], [at + wide / 2 + 9, -37.6 - tall], [at + wide / 2, -35 - tall]], '#e8604f');
    }
    ctx.restore();
  };

  const lifeguard = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.fillStyle = 'rgba(90,66,60,.2)';
    ctx.beginPath();
    ctx.ellipse(4, 1, 44, 5, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#d9cdb8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [from, to] of [[-24, -30], [24, 30], [-8, -10], [8, 10]]) {
      ctx.beginPath();
      ctx.moveTo(from, -26);
      ctx.lineTo(to, 0);
      ctx.stroke();
    }
    shape(ctx, [[30, -26], [38, -26], [66, 0], [58, 0]], '#cdbfa7');
    ctx.fillStyle = '#e8dcc6';
    ctx.fillRect(-34, -30, 72, 5);
    ctx.fillStyle = sideways(ctx, -26, 26, ['#a9d3dc', '#7db7c6']);
    ctx.fillRect(-26, -62, 52, 32);
    ctx.fillStyle = 'rgba(48,84,98,.75)';
    ctx.fillRect(-20, -56, 24, 14);
    ctx.fillStyle = '#5f98a8';
    ctx.fillRect(9, -56, 12, 26);
    shape(ctx, [[-36, -61], [-29, -72], [29, -72], [36, -61]], '#f7f0df');
    ctx.strokeStyle = '#f7f0df';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-34, -30);
    ctx.lineTo(-34, -42);
    ctx.lineTo(-26, -42);
    ctx.moveTo(20, -72);
    ctx.lineTo(20, -92);
    ctx.stroke();
    shape(ctx, [[20, -92], [37, -87], [20, -81]], '#e8604f');
    ctx.restore();
  };

  const boards = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    for (const [at, lean, tall, base, stripe] of [[-24, -0.12, 44, '#f8efe0', '#e8604f'], [0, 0.03, 50, '#8ecfd0', '#fff6e4'], [23, 0.16, 42, '#f6c56a', '#d9675a']]) {
      ctx.save();
      ctx.translate(at, 2);
      ctx.rotate(lean);
      ctx.fillStyle = 'rgba(90,66,60,.2)';
      ctx.beginPath();
      ctx.ellipse(6, 0, 13, 3, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = sideways(ctx, -9, 9, ['#ffffff', base, base]);
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.bezierCurveTo(-13, -tall * 0.6, -9, -tall * 1.5, 0, -tall * 1.95);
      ctx.bezierCurveTo(9, -tall * 1.5, 13, -tall * 0.6, 6, 0);
      ctx.fill();
      ctx.strokeStyle = stripe;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -tall * 1.86);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const agave = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    for (let i = 0; i < 13; i++) {
      const way = -Math.PI * (0.05 + (0.9 * i) / 12);
      const long = 27 + Math.sin(i * 2.3) * 5;
      const across = way + Math.PI / 2;
      shape(ctx, [[Math.cos(across) * 5, Math.sin(across) * 3], [Math.cos(way) * long, Math.sin(way) * long], [-Math.cos(across) * 5, -Math.sin(across) * 3]], i % 2 ? '#8fae8c' : '#6f9379');
    }
    const roll = dice(29);
    for (let i = 0; i < 44; i++) {
      ctx.fillStyle = ['#e77a9b', '#f4a8b8', '#f6d06a', '#86a06a', '#74945f'][Math.floor(roll() * 5)];
      ctx.beginPath();
      ctx.ellipse(-62 + roll() * 124, -1 - roll() * 7, 2.4 + roll() * 2.4, 1.7 + roll() * 1.2, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  };

  const umbrella = (ctx, x, y, unit) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.fillStyle = 'rgba(90,56,60,.2)';
    ctx.beginPath();
    ctx.ellipse(4, 3, 58, 7, 0, 0, 7);
    ctx.fill();
    shape(ctx, [[-46, 6], [44, 6], [36, -3], [-38, -3]], '#fbeedb');
    shape(ctx, [[-30, 6], [-18, 6], [-14, -3], [-25, -3]], '#e8776a');
    shape(ctx, [[8, 6], [20, 6], [16, -3], [6, -3]], '#e8776a');
    ctx.save();
    ctx.translate(38, 0);
    ctx.rotate(0.14);
    ctx.strokeStyle = '#f3e6d0';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -82);
    ctx.stroke();
    const stripes = 6;
    for (let i = 0; i < stripes; i++) {
      const from = -46 + (92 * i) / stripes;
      const to = -46 + (92 * (i + 1)) / stripes;
      ctx.fillStyle = i % 2 ? '#fff4e2' : '#e96f61';
      ctx.beginPath();
      ctx.moveTo(0, -88);
      ctx.quadraticCurveTo(from * 0.86, -82, from, -58);
      ctx.quadraticCurveTo((from + to) / 2, -53, to, -58);
      ctx.quadraticCurveTo(to * 0.86, -82, 0, -88);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  };

  const gull = (ctx, x, y, span, flap, tone) => {
    ctx.strokeStyle = tone;
    ctx.lineWidth = span * 0.085;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - span, y - flap * span * 0.42);
    ctx.quadraticCurveTo(x - span * 0.42, y - span * 0.3 - flap * span * 0.16, x, y);
    ctx.quadraticCurveTo(x + span * 0.42, y - span * 0.3 - flap * span * 0.16, x + span, y - flap * span * 0.42);
    ctx.stroke();
  };

  const surfer = (ctx, x, y, unit, now) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.quadraticCurveTo(-6, 1, 6, -9);
    ctx.quadraticCurveTo(28, -14, 74, -2);
    ctx.quadraticCurveTo(92, 3, 110, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(70,132,160,.4)';
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.quadraticCurveTo(0, 3, 12, -5);
    ctx.quadraticCurveTo(30, -6, 60, 4);
    ctx.fill();
    ctx.translate(-2, -4 + Math.sin(now / 480));
    ctx.rotate(-0.12 + Math.sin(now / 700) * 0.05);
    ctx.fillStyle = '#fff3da';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 1.8, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#33424d';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-2.4, -5);
    ctx.lineTo(1, -8.4);
    ctx.lineTo(4.2, -4.4);
    ctx.lineTo(6, 0);
    ctx.moveTo(1, -8.4);
    ctx.lineTo(-1.6, -14);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-9.4, -12.6);
    ctx.lineTo(-1.4, -13);
    ctx.lineTo(6, -11);
    ctx.stroke();
    ctx.fillStyle = '#4a3b3a';
    ctx.beginPath();
    ctx.arc(-2.6, -17.4, 2.5, 0, 7);
    ctx.fill();
    ctx.restore();
  };

  const seaLions = (ctx, x, y, unit, now) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    shape(ctx, [[-60, 8], [-54, -3], [-36, -9], [-8, -11], [20, -9], [42, -5], [58, 2], [62, 8]], sideways(ctx, -60, 62, ['#7a5a62', '#a77768', '#d79c7c']));
    for (const [at, height, size, side, beat] of [[44, -4, 0.7, 1, 4], [-22, -10, 1.02, -1, 0], [14, -10, 1.14, 1, 2]]) {
      const bark = Math.max(0, Math.sin(now / 1700 + beat * 1.3)) ** 3;
      ctx.save();
      ctx.translate(at, height + 1);
      ctx.scale(size * side, size);
      ctx.fillStyle = downward(ctx, -28, 3, ['#8d6455', '#5b4043', '#4a363c']);
      ctx.beginPath();
      ctx.moveTo(-25, 3);
      ctx.quadraticCurveTo(-19, 0, -15, -2);
      ctx.bezierCurveTo(-8, -7, 0, -8, 3.4, -14);
      ctx.bezierCurveTo(4.4, -18, 4.8, -20 - bark, 6.4, -23 - bark);
      ctx.bezierCurveTo(8, -26.4 - bark * 2, 12, -26.6 - bark * 3, 14.6, -25 - bark * 4);
      ctx.quadraticCurveTo(18.4, -24 - bark * 6, 19, -22.6 - bark * 6);
      ctx.quadraticCurveTo(17.6, -20.8 - bark * 4, 13.6, -20 - bark * 2);
      ctx.bezierCurveTo(14.4, -12, 13.4, -5, 11, 0);
      ctx.quadraticCurveTo(15, 1.4, 18, 3.4);
      ctx.quadraticCurveTo(8, 4, 3, 2.4);
      ctx.quadraticCurveTo(-8, 4, -16, 2.6);
      ctx.quadraticCurveTo(-21, 5.6, -25, 3);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    surfFoot(ctx, -60, 62, 8);
    ctx.restore();
  };

  const sail = (ctx, x, y, unit, now, tone) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    ctx.rotate(Math.sin(now / 1500) * 0.04);
    shape(ctx, [[-1, -3], [-1, -31], [-15, -3]], tone[0]);
    shape(ctx, [[1.4, -3], [1.4, -26], [11, -3]], tone[1]);
    shape(ctx, [[-14, -1.6], [13, -1.6], [9, 2.4], [-10, 2.4]], '#7d5a62');
    ctx.restore();
  };

  Mazal.coast = {
    BOX, PLACES, DREAM: [NEEDLE, ARCH, HOLE, STUMP, BLUFF], dice, develop, longPier, growPalm, starling, SEATS, car, pier, lifeguard, boards, agave, umbrella, gull, surfer, seaLions, sail,
    crag, shape, downward, chisel, tinyPalm,
  };
})();
