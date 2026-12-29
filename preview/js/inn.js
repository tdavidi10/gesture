(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const { mix, clamp } = Mazal;
  const { crag, shape, downward, chisel, tinyPalm, dice } = Mazal.coast;
  const WALL = { half: 280, above: 326, below: 12 };
  const NIGHT = { half: 134, above: 326, foot: 40 };
  const SIGN = { x: -62, top: -266, bottom: -204, half: 61 };
  const PYLON = { half: 43, foot: -82 };
  const BOARD = { half: 36, top: -158, bottom: -122 };
  const ROOM = { x: 64, y: -100 };
  const VIEW = { x: 82, y: -204, half: 58, tall: 92, size: 1.18 };
  const GATE = { left: -22, right: 58, tall: 44 };
  const ARCH = { step: 42, half: 16.5, top: -121, bottom: -84 };
  const TALL = [{ x: -207, tall: 232, lean: 0.02, seed: 13 }, { x: 166, tall: 236, lean: -0.05, seed: 29 }];
  const FAR_PALMS = [{ x: 216, tall: 196, lean: 0.02, seed: 17 }];
  const CLASSIC = '"Frank Ruhl Libre", Georgia, "Noto Serif", serif';
  const PLAIN = 'Heebo, Roboto, Arial, sans-serif';
  const NEON = { red: '255,74,88', green: '70,255,150', white: '214,228,255' };

  const prepare = () => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return document.fonts.load(`700 27px ${CLASSIC}`, 'DUNES INN').catch(() => []);
  };

  const spaced = (ctx, message, x, y, font, gap) => {
    ctx.save();
    ctx.font = font;
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const wide = [...message].map(letter => ctx.measureText(letter).width);
    let at = x - (wide.reduce((sum, one) => sum + one, 0) + gap * (message.length - 1)) / 2;
    [...message].forEach((letter, i) => {
      ctx.fillText(letter, at, y);
      at += wide[i] + gap;
    });
    ctx.restore();
  };

  const vault = (ctx, x, half, top, bottom) => {
    const bend = Math.min(half, (bottom - top) * 0.45);
    ctx.moveTo(x - half, bottom);
    ctx.lineTo(x - half, top + bend);
    ctx.bezierCurveTo(x - half, top + bend * 0.35, x - half * 0.62, top, x, top);
    ctx.bezierCurveTo(x + half * 0.62, top, x + half, top + bend * 0.35, x + half, top + bend);
    ctx.lineTo(x + half, bottom);
    ctx.closePath();
  };

  const clay = (ctx, left, right, top, bottom, slope, seed) => {
    const roll = dice(seed);
    const edge = [[left + slope, top], [right - slope, top], [right, bottom], [left, bottom]];
    shape(ctx, edge, downward(ctx, top, bottom, ['#e9834f', '#d9632f', '#c04f22']));
    ctx.save();
    ctx.beginPath();
    edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    const rows = Math.max(3, Math.round((bottom - top) / 7.4));
    const deep = (bottom - top) / rows;
    const wide = 5.4;
    for (let row = 0; row < rows; row++) {
      const y = top + (row + 1) * deep;
      for (let x = left - wide; x < right + wide; x += wide) {
        const tone = roll();
        ctx.fillStyle = tone > 0.86 ? '#f6ab74' : tone > 0.6 ? '#ea8248' : tone > 0.24 ? '#df6f38' : '#cb5a2a';
        ctx.beginPath();
        ctx.moveTo(x, y - deep - 1);
        ctx.lineTo(x + wide * 0.86, y - deep - 1);
        ctx.lineTo(x + wide * 0.86, y - 1.4);
        ctx.quadraticCurveTo(x + wide * 0.43, y + 2.2, x, y - 1.4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,214,170,.5)';
        ctx.fillRect(x + wide * 0.2, y - deep, 1, deep - 1.6);
        ctx.fillStyle = 'rgba(112,38,18,.42)';
        ctx.fillRect(x + wide * 0.82, y - deep, 1.1, deep);
        ctx.fillRect(x, y - 0.4, wide, 0.9);
      }
    }
    ctx.restore();
    ctx.fillStyle = '#f0935c';
    for (let x = left + slope; x < right - slope - 2; x += 7) {
      ctx.beginPath();
      ctx.ellipse(x + 3.5, top + 0.6, 3.9, 2.5, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#fff8ec';
    ctx.fillRect(left + 1, bottom, right - left - 2, 2.6);
    ctx.fillStyle = 'rgba(82,48,50,.28)';
    ctx.fillRect(left + 2, bottom + 2.6, right - left - 4, 4);
  };

  const bricks = (ctx, left, right, top, bottom, seed) => {
    const roll = dice(seed);
    ctx.fillStyle = '#9c7a58';
    ctx.fillRect(left, top, right - left, bottom - top);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (let row = 0, y = top; y < bottom; y += 3.6, row++) {
      for (let x = left - (row % 2) * 4.2; x < right; x += 8.4) {
        ctx.fillStyle = ['#c39f77', '#b48f68', '#cbaa82', '#a9845e'][Math.floor(roll() * 4)];
        ctx.fillRect(x + 0.4, y + 0.4, 7.6, 2.8);
      }
    }
    ctx.restore();
  };

  const glassBlocks = (ctx, left, right, top, bottom) => {
    ctx.fillStyle = '#f3f1e6';
    ctx.fillRect(left - 1.6, top - 1.6, right - left + 3.2, bottom - top + 3.2);
    const count = Math.round((right - left) / 6);
    const step = (right - left) / count;
    const rows = Math.round((bottom - top) / step);
    const deep = (bottom - top) / rows;
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < rows; k++) {
        const [x, y] = [left + i * step, top + k * deep];
        ctx.fillStyle = (i + k) % 3 ? '#b7d6cd' : '#cbe4dc';
        ctx.fillRect(x + 0.5, y + 0.5, step - 1, deep - 1);
        ctx.fillStyle = 'rgba(255,255,255,.62)';
        ctx.fillRect(x + 1.1, y + 1.1, step * 0.4, deep * 0.32);
      }
    }
  };

  const arches = () => {
    const spots = [];
    for (let x = ROOM.x - ARCH.step * 8; x < WALL.half - ARCH.half; x += ARCH.step) if (x > -WALL.half + ARCH.half) spots.push(x);
    return spots;
  };

  const gallery = ctx => {
    ctx.fillStyle = downward(ctx, -128, -78, ['#fffdf6', '#f7efe0', '#e9dcc6']);
    ctx.fillRect(-274, -128, 548, 50);
    arches().forEach((x, i) => {
      ctx.save();
      ctx.beginPath();
      vault(ctx, x, ARCH.half, ARCH.top, ARCH.bottom);
      ctx.fillStyle = downward(ctx, ARCH.top, ARCH.bottom, ['#8f8272', '#bfb29d', '#d6cab3']);
      ctx.fill();
      ctx.clip();
      const side = i % 2 ? -1 : 1;
      ctx.fillStyle = '#7a4a35';
      ctx.fillRect(x + side * 9 - 4.6, ARCH.top + 10, 9.2, 30);
      ctx.fillStyle = 'rgba(255,255,255,.2)';
      ctx.fillRect(x + side * 9 - 3.2, ARCH.top + 12, 1.2, 24);
      ctx.fillStyle = '#f5efe2';
      ctx.fillRect(x - side * 6 - 7.4, ARCH.top + 11, 14.8, 14.4);
      ctx.fillStyle = '#7fb3ab';
      ctx.fillRect(x - side * 6 - 6.2, ARCH.top + 12.2, 12.4, 12);
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      for (let k = 0; k < 4; k++) ctx.fillRect(x - side * 6 - 5.4 + k * 3.1, ARCH.top + 12.2, 1, 12);
      ctx.fillStyle = 'rgba(60,40,44,.3)';
      ctx.fillRect(x - ARCH.half, ARCH.top, ARCH.half * 2, 7);
      ctx.fillStyle = '#4a3b38';
      for (let k = -ARCH.half; k < ARCH.half; k += 2.7) ctx.fillRect(x + k, ARCH.bottom - 12, 0.8, 12);
      ctx.fillRect(x - ARCH.half, ARCH.bottom - 12.6, ARCH.half * 2, 1.3);
      ctx.restore();
      ctx.strokeStyle = 'rgba(150,126,100,.5)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      vault(ctx, x, ARCH.half, ARCH.top, ARCH.bottom);
      ctx.stroke();
    });
    clay(ctx, -280, 280, -152, -127, 7, 11);
  };

  const pylonPath = ctx => {
    const { x } = SIGN;
    ctx.beginPath();
    ctx.rect(x - PYLON.half, SIGN.bottom, PYLON.half * 2, PYLON.foot - SIGN.bottom);
    vault(ctx, x - 29, 7, -198, -165);
    vault(ctx, x, 13, -201, -165);
    vault(ctx, x + 29, 7, -198, -165);
    vault(ctx, x - 20, 14, -114, PYLON.foot + 1);
    vault(ctx, x + 20, 14, -114, PYLON.foot + 1);
  };

  const board = (ctx, look) => {
    const { x } = SIGN;
    const middle = (BOARD.top + BOARD.bottom) / 2;
    const tall = BOARD.bottom - BOARD.top;
    ctx.save();
    ctx.translate(x, middle);
    ctx.fillStyle = look.lit > 0.01 ? '#0b141c' : '#15262f';
    ctx.fillRect(-BOARD.half, -tall / 2, BOARD.half * 2, tall);
    const bulb = (at, y, i) => {
      const on = look.lit > 0.01 ? 0.45 + 0.55 * (Math.floor(look.now / 170 + i) % 3 ? 0 : 1) : 0.4;
      ctx.fillStyle = `rgba(255,244,214,${on})`;
      ctx.beginPath();
      ctx.arc(at, y, 0.85, 0, 7);
      ctx.fill();
    };
    for (let i = 0; i < 20; i++) {
      bulb(mix(-BOARD.half + 2, BOARD.half - 2, i / 19), -tall / 2 + 2, i);
      bulb(mix(-BOARD.half + 2, BOARD.half - 2, i / 19), tall / 2 - 2, -i + 60);
    }
    for (let i = 1; i < 9; i++) {
      bulb(-BOARD.half + 2, mix(-tall / 2 + 2, tall / 2 - 2, i / 9), -i + 60);
      bulb(BOARD.half - 2, mix(-tall / 2 + 2, tall / 2 - 2, i / 9), i + 20);
    }
    ctx.scale(1, Math.abs(Math.cos(Math.PI * look.flip)));
    const amber = look.lit > 0.01 ? '#ffc23d' : '#d99a2e';
    if (look.lit > 0.01) {
      ctx.shadowColor = 'rgba(255,170,40,.9)';
      ctx.shadowBlur = 5 * look.lit;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (look.flip < 0.5) {
      ctx.fillStyle = '#ffffff';
      spaced(ctx, 'CAFE & BAR', 0, -8.6, `800 9px ${PLAIN}`, 0.5);
      ctx.fillStyle = amber;
      spaced(ctx, 'WELCOME', 0, 1.8, `700 7.4px ${PLAIN}`, 1.2);
      spaced(ctx, 'TO DUNES', 0, 10.2, `700 7.4px ${PLAIN}`, 1.2);
    } else {
      ctx.direction = 'rtl';
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 8.6px ${PLAIN}`;
      ctx.fillText('ברוכים הבאים', 0, -8.4);
      ctx.fillStyle = amber;
      ctx.font = `800 17px ${PLAIN}`;
      ctx.fillText('לפונדק', 0, 6);
    }
    ctx.restore();
  };

  const face = (ctx, lit) => {
    const { x, top, bottom, half } = SIGN;
    ctx.fillStyle = lit ? downward(ctx, top, bottom, ['#22c763', '#12a94c', '#0d9743']) : downward(ctx, top, bottom, ['#17694a', '#0f5539', '#0b472f']);
    ctx.fillRect(x - half, top, half * 2, bottom - top);
    ctx.strokeStyle = lit ? '#ffe39a' : '#c99a56';
    ctx.lineWidth = 1.7;
    ctx.strokeRect(x - half + 0.9, top + 0.9, half * 2 - 1.8, bottom - top - 1.8);
    ctx.save();
    ctx.fillStyle = '#fffdf6';
    if (lit) {
      ctx.shadowColor = 'rgba(255,255,255,.85)';
      ctx.shadowBlur = 12;
    }
    spaced(ctx, 'DUNES', x, top + 19, `700 27px ${CLASSIC}`, 3.6);
    spaced(ctx, 'INN', x, top + 41.4, `700 25px ${CLASSIC}`, 3.6);
    spaced(ctx, 'SUNSET', x, top + 55.6, `600 6.8px ${PLAIN}`, 4.4);
    ctx.fillStyle = lit ? '#ffd36b' : '#d1a05c';
    for (const side of [-1, 1]) ctx.fillRect(x + side * 39 - 1.7, top + 38.4, 3.4, 3.4);
    ctx.restore();
  };

  const pylon = ctx => {
    const { x, top, bottom, half } = SIGN;
    ctx.save();
    ctx.translate(5, 0);
    pylonPath(ctx);
    ctx.fillStyle = '#c9bca6';
    ctx.fill('evenodd');
    ctx.restore();
    pylonPath(ctx);
    ctx.fillStyle = downward(ctx, bottom, PYLON.foot, ['#fffdf7', '#f7f0e3', '#efe5d3']);
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(150,126,100,.55)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    for (const y of [-162, -119]) {
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(x - PYLON.half - 3, y, PYLON.half * 2 + 6, 3.4);
      ctx.fillStyle = 'rgba(96,70,66,.28)';
      ctx.fillRect(x - PYLON.half, y + 3.4, PYLON.half * 2, 1.6);
    }
    board(ctx, { flip: 0, lit: 0, now: 0 });
    ctx.fillStyle = '#e6dcc8';
    ctx.fillRect(x + half, top + 2.4, 5.4, bottom - top - 1);
    ctx.fillStyle = '#b9ad97';
    ctx.fillRect(x - half + 3, bottom, half * 2 + 2, 2.4);
    face(ctx, false);
  };

  const planted = (ctx, palms, scale) => {
    for (const { x, tall, lean, seed } of palms) {
      const palm = Mazal.coast.growPalm(tall, lean, seed, scale);
      ctx.drawImage(palm.sheet, x - palm.half, -palm.tall + 2, palm.half * 2, (palm.sheet.height / palm.sheet.width) * palm.half * 2);
    }
  };

  const front = ctx => {
    bricks(ctx, -118, 276, -48, 0, 4);
    glassBlocks(ctx, -108, -72, -41, -9);
    glassBlocks(ctx, -62, -30, -41, -9);

    ctx.fillStyle = downward(ctx, -GATE.tall, 0, ['#4b3b38', '#6d554b', '#a98a6c']);
    ctx.fillRect(GATE.left, -GATE.tall, GATE.right - GATE.left, GATE.tall);
    ctx.fillStyle = '#f2e6cf';
    ctx.fillRect(GATE.left + 9, -31, GATE.right - GATE.left - 18, 20);
    for (let x = GATE.left + 18; x < GATE.right - 10; x += 17) {
      ctx.fillStyle = '#7a4a35';
      ctx.fillRect(x - 3.6, -28, 7.2, 17);
      ctx.fillStyle = '#7fb3ab';
      ctx.fillRect(x + 5.4, -27, 6.4, 7);
    }
    shape(ctx, [[GATE.left, 0], [GATE.left + 9, -11], [GATE.right - 9, -11], [GATE.right, 0]], '#cbb79c');
    shape(ctx, [[GATE.left, -GATE.tall], [GATE.right, -GATE.tall], [GATE.right - 9, -31], [GATE.left + 9, -31]], '#8b7563');
    bricks(ctx, GATE.left - 7, GATE.left + 1, -46, 0, 8);
    bricks(ctx, GATE.right - 1, GATE.right + 7, -46, 0, 9);

    ctx.save();
    ctx.beginPath();
    vault(ctx, 92, 10, -42, 0);
    ctx.fillStyle = '#3a2a2a';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = '#d9c39c';
    ctx.lineWidth = 0.8;
    for (const x of [87, 92, 97]) {
      ctx.beginPath();
      ctx.moveTo(x, -42);
      ctx.lineTo(x, 0);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(110, -36, 12, 6.4);
    ctx.fillStyle = '#4b3b38';
    ctx.font = `800 5px ${PLAIN}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5625', 116, -32.6);
    glassBlocks(ctx, 134, 178, -41, -9);
    ctx.save();
    ctx.beginPath();
    vault(ctx, 200, 11, -43, 0);
    ctx.fillStyle = '#5b3a36';
    ctx.fill();
    ctx.restore();
    glassBlocks(ctx, 224, 262, -41, -9);
    clay(ctx, -160, 282, -84, -47, 12, 23);

    ctx.fillStyle = downward(ctx, -52, 0, ['#fff9ec', '#f1e3ca']);
    ctx.fillRect(-276, -52, 160, 52);
    for (const x of [-272, -222, -172, -128]) bricks(ctx, x, x + 9, -46, 0, 40 - x);
    for (const [left, right] of [[-260, -226], [-210, -176], [-160, -132]]) {
      ctx.fillStyle = downward(ctx, -30, -9, ['#4c5b60', '#7f8f88']);
      ctx.fillRect(left, -30, right - left, 20);
      shape(ctx, [[left, -30], [left + 11, -30], [left + 3, -10], [left, -10]], 'rgba(255,255,255,.22)');
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(left, -30, right - left, 20);
    }
    clay(ctx, -284, -108, -92, -54, 13, 37);
    shape(ctx, [[-278, -52], [-113, -52], [-108, -30], [-282, -30]], downward(ctx, -52, -30, ['#2b2f33', '#17191c']));
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    for (let x = -270; x < -112; x += 17) ctx.fillRect(x, -51, 0.9, 20);
    ctx.fillStyle = '#fffaf0';
    spaced(ctx, 'DREAMS', -244, -40.4, `700 10px ${CLASSIC}`, 1.4);
    spaced(ctx, 'CAFE & BAR', -138, -40.4, `800 6.6px ${PLAIN}`, 0.4);

    ctx.fillStyle = '#dfd3bf';
    ctx.fillRect(-280, -1.4, 560, 8);
    ctx.fillStyle = '#c9bba5';
    ctx.fillRect(-280, 5.4, 560, 2.2);
    ctx.fillStyle = '#86b356';
    for (const [left, right] of [[-250, -118], [66, 176], [204, 268]]) {
      ctx.beginPath();
      ctx.roundRect(left, 0.4, right - left, 3.6, 1.8);
      ctx.fill();
    }
  };

  const tube = (ctx, color, width, draw) => {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.shadowColor = `rgba(${color},1)`;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = `rgba(${color},.95)`;
    ctx.lineWidth = width;
    ctx.beginPath();
    draw();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = width * 0.42;
    ctx.stroke();
    ctx.restore();
  };

  const lamp = (ctx, x, y, reach, power, color) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, reach);
    light.addColorStop(0, `rgba(${color},${power})`);
    light.addColorStop(0.35, `rgba(${color},${power * 0.48})`);
    light.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
  };

  const paintLamps = ctx => {
    for (const x of arches()) {
      ctx.beginPath();
      vault(ctx, x, ARCH.half, ARCH.top, ARCH.bottom);
      ctx.fillStyle = downward(ctx, ARCH.top, ARCH.bottom, ['rgba(255,216,146,.78)', 'rgba(255,190,116,.42)', 'rgba(255,176,104,.14)']);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let x = -258; x < 276; x += 42) lamp(ctx, x, -128, 27, 0.6, '255,150,70');
    for (let x = -252; x < 276; x += 46) lamp(ctx, x, x < -116 ? -58 : -50, 34, 0.66, '255,150,70');
    for (let x = -96; x < 276; x += 46) lamp(ctx, x, -40, 26, 0.34, '255,206,140');
    lamp(ctx, (GATE.left + GATE.right) / 2, -26, 37, 0.6, '255,190,110');
    for (const x of [-243, -193, -146]) lamp(ctx, x, -20, 27, 0.6, '255,214,150');
    for (const x of [-90, -46, 156, 243]) lamp(ctx, x, -25, 28, 0.36, '190,240,220');
    ctx.globalCompositeOperation = 'source-over';
  };

  const paintNeon = ctx => {
    const { x, top, bottom, half } = SIGN;
    ctx.globalCompositeOperation = 'lighter';
    lamp(ctx, x, (top + bottom) / 2, 90, 0.36, '60,255,150');
    lamp(ctx, x, -100, 62, 0.4, '255,60,84');
    ctx.globalCompositeOperation = 'source-over';
    face(ctx, true);
    tube(ctx, NEON.white, 2.4, () => {
      ctx.moveTo(x - PYLON.half - 1, -120);
      ctx.lineTo(x - PYLON.half - 1, bottom + 3);
      ctx.lineTo(x - half - 1, bottom + 1.4);
      ctx.lineTo(x - half - 1, top - 1);
      ctx.lineTo(x + half + 4, top - 1);
      ctx.lineTo(x + half + 4, bottom + 1.4);
      ctx.lineTo(x + PYLON.half + 2, bottom + 3);
      ctx.lineTo(x + PYLON.half + 2, -120);
    });
    tube(ctx, NEON.red, 2, () => {
      vault(ctx, x - 29, 7, -198, -165);
      vault(ctx, x + 29, 7, -198, -165);
    });
    tube(ctx, NEON.green, 2, () => vault(ctx, x, 13, -201, -165));
    tube(ctx, NEON.red, 2, () => {
      ctx.moveTo(x - PYLON.half - 2, -117.4);
      ctx.lineTo(x + PYLON.half + 3, -117.4);
    });
  };

  const sheetFor = (box, scale, draw) => {
    const sheet = document.createElement('canvas');
    sheet.width = Math.ceil((box.right - box.left) * scale);
    sheet.height = Math.ceil((box.bottom - box.top) * scale);
    const ctx = sheet.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, -box.left * scale, -box.top * scale);
    draw(ctx);
    return sheet;
  };

  const build = (unit, ratio) => {
    const scale = unit * ratio;
    const whole = { left: -WALL.half, right: WALL.half, top: -WALL.above, bottom: WALL.below };
    const sheet = sheetFor(whole, scale, ctx => {
      planted(ctx, FAR_PALMS, scale);
      gallery(ctx);
      pylon(ctx);
      front(ctx);
      planted(ctx, TALL, scale);
    });
    return {
      sheet,
      lamps: sheetFor(whole, scale * 0.6, paintLamps),
      neon: sheetFor({ left: SIGN.x - NIGHT.half, right: SIGN.x + NIGHT.half, top: -NIGHT.above, bottom: -NIGHT.foot }, scale, paintNeon),
      left: WALL.half * unit, top: WALL.above * unit, wide: WALL.half * 2 * unit, tall: (WALL.above + WALL.below) * unit,
    };
  };

  const lights = (ctx, building, look) => {
    const { now, neon, lamps, room, flip } = look;
    if (lamps > 0.01) {
      ctx.globalAlpha = lamps;
      ctx.drawImage(building.lamps, -WALL.half, -WALL.above, WALL.half * 2, WALL.above + WALL.below);
      ctx.globalAlpha = 1;
      for (const { x, tall, lean } of TALL) {
        for (let i = 2; i < 34; i++) {
          const way = i / 34;
          ctx.fillStyle = `rgba(255,226,150,${lamps * (0.55 + 0.45 * Math.sin(now / 420 + i * 1.7))})`;
          ctx.beginPath();
          ctx.arc(x + lean * tall * way * way + Math.sin(i * 2.1) * tall * 0.02, -tall * way * 0.96, 1.15, 0, 7);
          ctx.fill();
        }
      }
    }
    if (room > 0.01) {
      ctx.save();
      ctx.globalAlpha = room;
      ctx.beginPath();
      vault(ctx, ROOM.x, ARCH.half, ARCH.top, ARCH.bottom);
      ctx.fillStyle = downward(ctx, ARCH.top, ARCH.bottom, ['#fff3cc', '#ffd98e', '#ffbf74']);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      lamp(ctx, ROOM.x, ROOM.y, 44, 0.5 * room, '255,200,120');
      ctx.restore();
    }
    if (neon <= 0.01) return;
    ctx.globalAlpha = neon;
    ctx.drawImage(building.neon, SIGN.x - NIGHT.half, -NIGHT.above, NIGHT.half * 2, NIGHT.above - NIGHT.foot);
    board(ctx, { flip, lit: neon, now });
    ctx.globalAlpha = 1;
  };

  const rail = (ctx, grown) => {
    if (grown <= 0.003) return;
    ctx.save();
    ctx.scale(1, grown);
    ctx.fillStyle = 'rgba(40,24,40,.3)';
    ctx.beginPath();
    ctx.ellipse(-13, 1, 27, 3.4, 0, 0, 7);
    ctx.fill();
    for (const x of [-32, 4]) {
      ctx.fillStyle = '#6e4630';
      ctx.fillRect(x - 2.6, -31, 5.2, 32);
      ctx.fillStyle = '#a8764c';
      ctx.fillRect(x - 1.6, -31, 2, 32);
    }
    ctx.fillStyle = '#7d5136';
    ctx.fillRect(-38, -26, 48, 4.8);
    ctx.fillStyle = '#b98457';
    ctx.fillRect(-38, -25.6, 48, 1.7);
    ctx.lineCap = 'round';
    const roll = dice(12);
    for (let i = 0; i < 42; i++) {
      const [x, lean] = [-14 + (roll() - 0.5) * 19, (roll() - 0.5) * 11];
      ctx.strokeStyle = ['#f2cf74', '#dcae4c', '#ffe29a'][i % 3];
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, -8 - roll() * 3);
      ctx.lineTo(x + lean, -14 - roll() * 7);
      ctx.stroke();
    }
    shape(ctx, [[-27, -11], [-1, -11], [-4.4, 1], [-23.6, 1]], '#8a5a3c');
    ctx.fillStyle = '#c9c2b8';
    ctx.fillRect(-26, -8.4, 24, 1.6);
    ctx.fillRect(-24.6, -2.6, 21, 1.4);
    ctx.restore();
  };

  const hearts = (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.6);
    ctx.bezierCurveTo(x - size * 1.3, y - size * 0.2, x - size * 0.6, y - size, x, y - size * 0.32);
    ctx.bezierCurveTo(x + size * 0.6, y - size, x + size * 1.3, y - size * 0.2, x, y + size * 0.6);
    ctx.fill();
  };

  const bedroom = (ctx, look) => {
    const { grown, now, him } = look;
    if (grown <= 0.003) return;
    const middle = { x: mix(ROOM.x, VIEW.x, clamp(grown, 0, 1)), y: mix(ROOM.y, VIEW.y, clamp(grown, 0, 1)) };
    const size = mix(0.28, VIEW.size, grown);
    const { half, tall } = VIEW;
    const beam = clamp(grown, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    shape(ctx, [[ROOM.x - ARCH.half, ARCH.top + 6], [ROOM.x + ARCH.half, ARCH.top + 6], [middle.x + half * size, middle.y + (tall / 2) * size], [middle.x - half * size, middle.y + (tall / 2) * size]], `rgba(255,206,128,${0.24 * beam})`);
    ctx.restore();
    ctx.save();
    ctx.translate(middle.x, middle.y);
    ctx.scale(size, size);
    ctx.beginPath();
    vault(ctx, 0, half + 5, -tall / 2 - 5, tall / 2 + 5);
    ctx.fillStyle = '#fff8ea';
    ctx.shadowColor = 'rgba(255,190,110,.85)';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    vault(ctx, 0, half, -tall / 2, tall / 2);
    ctx.clip();
    ctx.fillStyle = downward(ctx, -tall / 2, tall / 2, ['#f3c98d', '#ffdfa6', '#f0bd86']);
    ctx.fillRect(-half, -tall / 2, half * 2, tall);
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    for (let x = -half; x < half; x += 11) ctx.fillRect(x, -tall / 2, 4.4, tall);
    Mazal.ink.glow(ctx, 'ivory', 40, -19, 34, 0.8);
    shape(ctx, [[33, -12], [47, -12], [44, -24], [36, -24]], '#fff4d2');
    ctx.fillStyle = '#8a5a3c';
    ctx.fillRect(39.2, -12, 1.8, 12);
    ctx.fillStyle = '#8f5e40';
    ctx.beginPath();
    ctx.roundRect(-38, -17, 70, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#a8734e';
    ctx.beginPath();
    ctx.roundRect(-34, -13, 62, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#fffaf2';
    ctx.beginPath();
    ctx.roundRect(-46, 11, 84, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-3, 7, 25, 8.4, -0.04, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#7c5036';
    ctx.fillRect(-45, 32, 82, 6);
    ctx.fillRect(-43, 38, 4, 8);
    ctx.fillRect(31, 38, 4, 8);
    const breath = Math.sin(now / 900);
    Mazal.coast.starling(ctx, { x: 1, y: 5 - breath * 0.5, size: 25, who: 'her', turn: 0.3, open: false, wave: 0.12, sad: 0 });
    ctx.fillStyle = downward(ctx, 9, 34, ['#c5b0ea', '#a88fd8']);
    ctx.beginPath();
    ctx.moveTo(-31, 34);
    ctx.quadraticCurveTo(-33, 17 - breath * 0.6, -18, 15);
    ctx.quadraticCurveTo(4, 9 - breath, 26, 15);
    ctx.quadraticCurveTo(41, 17, 39, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff4e0';
    for (const [x, y, tiny] of [[-20, 25, 3], [-6, 19, 2.6], [8, 27, 3], [20, 20, 2.6], [31, 28, 2.8]]) hearts(ctx, x, y, tiny);
    const slip = (0.5 + 0.5 * Math.sin(now / 1300)) * 2.4 * him;
    Mazal.coast.starling(ctx, { x: -45, y: 14 + slip, size: 16.5, who: 'him', turn: -0.42 - slip * 0.05, open: true, wave: 0.32, sad: 0.85 });
    ctx.restore();
  };

  const paintHills = ctx => {
    const back = crag([[-330, 0], [-260, -46], [-190, -88], [-120, -116], [-40, -104], [40, -122], [120, -106], [210, -72], [280, -32], [330, 0]], 0.17, 83, 4);
    shape(ctx, [...back, [330, 2], [-330, 2]], downward(ctx, -122, 0, ['#8d9db4', '#b7bccb', '#e2cfc9']));
    const hill = crag([[-330, 0], [-250, -34], [-160, -62], [-70, -78], [10, -96], [80, -112], [150, -92], [230, -46], [290, -16], [330, 0]], 0.13, 45, 4);
    shape(ctx, [...hill, [330, 2], [-330, 2]], downward(ctx, -112, 0, ['#7f9a72', '#a5b48c', '#dcd6bb']));
    chisel(ctx, [...hill, [330, 2], [-330, 2]], [-300, -108, 300, -8], { seed: 15, count: 300, long: 18, wide: 8, lean: 0.35, light: '240,228,190', dark: '78,104,78', balance: 0.4, strength: 0.2 });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'ltr';
    [...'HOLLYWOOD'].forEach((letter, i) => {
      ctx.font = '800 8.4px "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
      ctx.fillStyle = '#fffefa';
      ctx.fillText(letter, 15 + i * 6.7, -79 - i * 0.7 - Math.sin(i * 0.8) * 1.2);
    });
    ctx.save();
    ctx.translate(97, -106);
    ctx.scale(0.8, 0.8);
    ctx.fillStyle = '#fbf4e6';
    ctx.fillRect(-25, -7, 50, 10);
    ctx.fillRect(-9, -12, 18, 14);
    ctx.fillStyle = '#d8cdb8';
    ctx.fillRect(-25, 1, 50, 2.4);
    for (const [x, radius] of [[-20, 5], [0, 8], [20, 5]]) {
      const y = x ? -7 : -12;
      ctx.fillStyle = '#c98f58';
      ctx.beginPath();
      ctx.arc(x, y, radius, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,.5)';
      ctx.beginPath();
      ctx.arc(x - radius * 0.3, y, radius * 0.5, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
    const roll = dice(6);
    for (let x = -312; x < 312; x += 7 + roll() * 9) {
      const tall = 5 + roll() * 12;
      ctx.fillStyle = ['#f1e6d2', '#e6d3bd', '#dcdcd6', '#e9c9ac'][Math.floor(roll() * 4)];
      ctx.fillRect(x, -tall, 8 + roll() * 8, tall);
    }
    for (let i = 0; i < 20; i++) tinyPalm(ctx, -310 + i * 32 + roll() * 16, 1, 17 + roll() * 17, 'rgba(84,112,92,.9)');
  };

  Mazal.inn = { SIGN, ROOM, VIEW, GATE, WALL, prepare, build, lights, rail, bedroom, paintHills };
})();
