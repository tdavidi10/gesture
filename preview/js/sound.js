(() => {
  const CIRCLE = Math.PI * 2;
  const LIVE_RATE = 48000;
  const WAKE_WINDOW = 1500;
  const TRACE_POINTS = 192;
  const HALL_SECONDS = 1.9;
  const AIR_SECONDS = 5;
  const AIR_SEAM = 0.1;
  const PAPER_SECONDS = 2.2;
  const PENCIL_SECONDS = 7;
  const KNOCK_SECONDS = 0.28;
  const LIMIT = Object.freeze({ threshold: -6, ratio: 20, attack: 0.002, release: 0.2, settling: 0.003 });
  const INAUDIBLE = 0.00005;
  const SILENT_HANDLE = Object.freeze({ set() {}, release() {} });

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const finite = value => (Number.isFinite(Number(value)) ? Number(value) : 0);
  const unit = value => clamp(finite(value), 0, 1);
  const wrap = (value, size) => ((value % size) + size) % size;
  const mix = (from, to, amount) => from + (to - from) * amount;
  const glide = (from, to, amount) => from * Math.pow(to / from, amount);
  const smooth = (from, to, value) => {
    const x = clamp((value - from) / (to - from), 0, 1);
    return x * x * (3 - 2 * x);
  };
  const hertz = note => 440 * Math.pow(2, (note - 69) / 12);
  const total = values => values.reduce((sum, value) => sum + value, 0);
  const energy = samples => {
    let sum = 0;
    for (let i = 0; i < samples.length; i += 1) sum += samples[i] * samples[i];
    return sum;
  };
  const upTo = count => Array.from({ length: count }, (_, index) => index);

  const rise = (peakAt, x) => Math.pow(Math.sin((Math.PI / 2) * (x / peakAt)), 2);
  const swell = peakAt => x => (x < peakAt
    ? rise(peakAt, x)
    : 1 - rise(1 - peakAt, x - peakAt));
  const sink = (peakAt, steepness) => x => {
    if (x < peakAt) return rise(peakAt, x);
    const after = (x - peakAt) / (1 - peakAt);
    return Math.exp(-steepness * after) * (1 - after * after);
  };
  const plateau = (full, leaving) => x => {
    if (x < full) return rise(full, x);
    return x < leaving ? 1 : 1 - rise(1 - leaving, x - leaving);
  };

  const settleAbove = (note, floor) => floor + wrap(note - floor, 12);

  const createDice = seed => {
    let state = seed >>> 0;
    const roll = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), state | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
    return {
      roll,
      between: (low, high) => mix(low, high, roll()),
      around: spread => (roll() * 2 - 1) * spread,
      chance: odds => roll() < odds,
      pick: list => list[Math.floor(roll() * list.length)],
    };
  };

  const isMajor = steps => steps.includes(4) && !steps.includes(3);

  const chooseLadder = steps => {
    if (steps.length < 6) return steps;
    const favourites = isMajor(steps) ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];
    const shared = favourites.filter(step => steps.includes(step));
    return shared.length === 5 ? shared : steps;
  };

  const createTuning = ({ tonic, scale }) => {
    const offsets = Array.isArray(scale) ? scale : [];
    const steps = [...new Set([0, ...offsets.map(offset => wrap(Math.round(finite(offset)), 12))])]
      .sort((a, b) => a - b);
    const home = 55 + wrap(Math.round(finite(tonic)) - 7, 12);
    const sky = settleAbove(home, 60);
    const ladder = chooseLadder(steps);
    const nearest = semitones => {
      const octave = Math.floor(semitones / 12) * 12;
      return [-12, 0, 12]
        .flatMap(shift => steps.map(step => octave + shift + step))
        .reduce((best, candidate) => (
          Math.abs(candidate - semitones) < Math.abs(best - semitones) ? candidate : best));
    };
    const rung = height => {
      const position = Math.min(ladder.length - 1, Math.round((wrap(height, 5) * ladder.length) / 5));
      return sky + Math.floor(height / 5) * 12 + ladder[position];
    };
    const song = height => rung(height) - (sky - home);
    const near = semitones => home + nearest(semitones);
    const holds = semitones => Math.abs(nearest(semitones) - semitones) < 0.2;
    return { home, steps, near, rung, song, holds };
  };

  const createFollower = key => {
    let current = createTuning(key);
    let followed = key;
    const pass = name => input => current[name](input);
    return {
      get home() { return current.home; },
      get steps() { return current.steps; },
      near: pass('near'),
      rung: pass('rung'),
      song: pass('song'),
      holds: pass('holds'),
      follow: next => {
        if (next === followed) return;
        followed = next;
        current = createTuning(next);
      },
    };
  };

  const createBuffer = (channels, rate) => {
    const buffer = new AudioBuffer({
      numberOfChannels: channels.length,
      length: channels[0].length,
      sampleRate: rate,
    });
    channels.forEach((samples, index) => buffer.copyToChannel(samples, index));
    return buffer;
  };

  const renderTail = (rate, dice) => {
    const samples = new Float32Array(Math.round(rate * HALL_SECONDS));
    const mudShare = 1 - Math.exp((-CIRCLE * 130) / rate);
    const fading = Math.exp(-6.9 / (1.9 * rate));
    const gathering = Math.exp(-1 / (0.02 * rate));
    let strength = 1;
    let missing = 1;
    let openness = 0;
    let warm = 0;
    let mud = 0;
    for (let i = 0; i < samples.length; i += 1) {
      if (i % 64 === 0) {
        const colour = 950 + 5200 * Math.exp(-i / (0.3 * rate));
        openness = 1 - Math.exp((-CIRCLE * colour) / rate);
      }
      const grain = (dice.roll() * 2 - 1) * strength * (1 - missing);
      warm += openness * (grain - warm);
      mud += mudShare * (warm - mud);
      samples[i] = (warm - mud) * (1 - smooth(0.8, 1, i / samples.length));
      strength *= fading;
      missing *= gathering;
    }
    return samples;
  };

  const renderReflections = (rate, dice) => {
    const samples = new Float32Array(Math.round(rate * HALL_SECONDS));
    const width = Math.round(rate * 0.00034);
    upTo(11).forEach(tap => {
      const start = Math.round(rate * (0.009 + 0.0062 * tap + dice.between(0, 0.005)));
      const height = Math.exp(-tap * 0.22) * dice.between(0.6, 1) * (dice.chance(0.5) ? 1 : -1);
      for (let i = 0; i < width; i += 1) samples[start + i] += height * Math.sin((Math.PI * i) / width);
    });
    return samples;
  };

  const renderHall = (rate, dice) => {
    const tail = renderTail(rate, dice);
    const taps = renderReflections(rate, dice);
    const tailShare = Math.sqrt(0.17 / energy(tail));
    const tapShare = Math.sqrt(0.014 / energy(taps));
    return tail.map((sample, index) => sample * tailShare + taps[index] * tapShare);
  };

  const renderPink = (length, dice) => {
    const samples = new Float32Array(length);
    let slow = 0;
    let middle = 0;
    let quick = 0;
    for (let i = 0; i < length; i += 1) {
      const white = dice.roll() * 2 - 1;
      slow = 0.99765 * slow + white * 0.099046;
      middle = 0.963 * middle + white * 0.2965164;
      quick = 0.57 * quick + white * 1.0526913;
      samples[i] = slow + middle + quick + white * 0.1848;
    }
    return samples;
  };

  const removeRumble = (samples, rate, frequency) => {
    const share = 1 - Math.exp((-CIRCLE * frequency) / rate);
    let first = 0;
    let second = 0;
    let third = 0;
    for (let i = 0; i < samples.length; i += 1) {
      let sample = samples[i];
      first += share * (sample - first);
      sample -= first;
      second += share * (sample - second);
      sample -= second;
      third += share * (sample - third);
      samples[i] = sample - third;
    }
  };

  const renderAir = (rate, dice) => {
    const length = Math.round(rate * AIR_SECONDS);
    const seam = Math.round(rate * AIR_SEAM);
    const pink = renderPink(length + seam, dice);
    removeRumble(pink, rate, 170);
    const share = 1 / Math.sqrt(energy(pink) / pink.length);
    const looped = pink.slice(0, length);
    for (let i = 0; i < seam; i += 1) {
      looped[i] = pink[i] * Math.sqrt(i / seam) + pink[length + i] * Math.sqrt(1 - i / seam);
    }
    for (let i = 0; i < length; i += 1) looped[i] *= share;
    return looped;
  };

  const PAPER_FOLDS = [
    { from: 0.42, to: 0.94, grains: 110, level: 0.75, flap: 0.3 },
    { from: 1.0, to: 1.54, grains: 150, level: 1, flap: 0.45 },
    { from: 1.6, to: 2.05, grains: 26, level: 0.3, flap: 0 },
  ];

  const addGrain = (sides, { rate, at, pitch, onset, ring, height, side, turn }) => {
    const start = Math.round(at * rate);
    const length = Math.min(Math.round(ring * rate * 8), sides[0].length - start);
    for (let i = 0; i < length; i += 1) {
      const shape = Math.exp(-i / (ring * rate)) * (1 - Math.exp(-i / (onset * rate)));
      const sample = height * shape * Math.sin((CIRCLE * pitch * i) / rate + turn);
      sides[0][start + i] += sample * Math.sqrt(1 - side);
      sides[1][start + i] += sample * Math.sqrt(side);
    }
  };

  const crumple = (sides, rate, dice, fold) => {
    upTo(fold.grains).forEach(() => {
      const along = (dice.roll() + dice.roll()) / 2;
      addGrain(sides, {
        rate,
        at: mix(fold.from, fold.to, along),
        pitch: glide(700, 4000, dice.roll()),
        onset: 0.0003,
        ring: glide(0.0005, 0.004, dice.roll()),
        height: fold.level * Math.pow(dice.roll(), 2.6),
        side: dice.between(0.2, 0.8),
        turn: dice.between(0, CIRCLE),
      });
    });
    addGrain(sides, {
      rate,
      at: mix(fold.from, fold.to, 0.62),
      pitch: 230,
      onset: 0.006,
      ring: 0.018,
      height: fold.flap * 1.5,
      side: 0.5,
      turn: 0,
    });
  };

  const renderPaper = (rate, dice) => {
    const sides = [0, 1].map(() => new Float32Array(Math.round(rate * PAPER_SECONDS)));
    PAPER_FOLDS.forEach(fold => crumple(sides, rate, dice, fold));
    return sides;
  };

  const drawStroke = (samples, { rate, dice, start, length, press }) => {
    const openness = 1 - Math.exp((-CIRCLE * dice.between(1500, 2700)) / rate);
    const thickness = 1 - Math.exp((-CIRCLE * 750) / rate);
    const roughness = 1 - Math.exp((-CIRCLE * 160) / rate);
    let rough = 0;
    let soft = 0;
    let body = 0;
    let grit = 0.5;
    for (let i = 0; i < length; i += 1) {
      const pressure = Math.pow(Math.sin((Math.PI * i) / length), 0.8) * press;
      rough += openness * (dice.roll() * 2 - 1 - rough);
      soft += openness * (rough - soft);
      body += thickness * (soft - body);
      grit += roughness * (dice.roll() - grit);
      samples[start + i] += (soft - body) * pressure * (0.35 + grit * 1.3);
    }
  };

  const renderPencil = (rate, dice) => {
    const samples = new Float32Array(Math.round(rate * PENCIL_SECONDS));
    let cursor = 0.04;
    while (cursor < PENCIL_SECONDS - 0.32) {
      const seconds = dice.between(0.06, 0.19);
      drawStroke(samples, {
        rate,
        dice,
        start: Math.round(cursor * rate),
        length: Math.round(seconds * rate),
        press: dice.between(0.55, 1),
      });
      cursor += seconds + (dice.chance(0.2) ? dice.between(0.14, 0.3) : dice.between(0.012, 0.05));
    }
    return samples;
  };

  const KNOCK_MODES = 30;

  const renderKnock = (rate, dice) => {
    const samples = new Float32Array(Math.round(rate * KNOCK_SECONDS));
    upTo(KNOCK_MODES).forEach(index => {
      const pitch = glide(125, 780, (index + dice.roll()) / KNOCK_MODES);
      const ring = 0.044 * Math.pow(300 / pitch, 0.7);
      const height = Math.pow(300 / pitch, 0.45);
      const turn = dice.between(0, CIRCLE);
      for (let i = 0; i < samples.length; i += 1) {
        samples[i] += height * Math.exp(-i / (ring * rate)) * Math.sin((CIRCLE * pitch * i) / rate + turn);
      }
    });
    let peak = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const onset = 1 - Math.exp(-i / (0.0065 * rate));
      samples[i] *= onset * onset * (1 - smooth(0.7, 1, i / samples.length));
      peak = Math.max(peak, Math.abs(samples[i]));
    }
    return samples.map(sample => sample / peak);
  };

  const whenIdle = act => {
    if (window.requestIdleCallback) window.requestIdleCallback(act, { timeout: 2500 });
    else window.setTimeout(act, 80);
  };

  const createBank = rate => {
    const shelf = {};
    const sides = { hall: [], air: [] };
    const store = (name, channels) => { shelf[name] = createBuffer(channels, rate); };
    const chores = [
      () => sides.hall.push(renderHall(rate, createDice(13))),
      () => sides.hall.push(renderHall(rate, createDice(31))),
      () => store('hall', sides.hall),
      () => sides.air.push(renderAir(rate, createDice(7))),
      () => sides.air.push(renderAir(rate, createDice(70))),
      () => store('air', sides.air),
      () => store('paper', renderPaper(rate, createDice(18))),
      () => store('pencil', [renderPencil(rate, createDice(5))]),
      () => store('knock', [renderKnock(rate, createDice(9))]),
    ];
    const work = () => {
      chores[0]();
      chores.shift();
    };
    const workQuietly = () => {
      if (chores.length === 0) return false;
      try {
        work();
        return true;
      } catch (error) {
        return false;
      }
    };
    const workWhenIdle = () => whenIdle(() => { if (workQuietly()) workWhenIdle(); });
    const open = () => {
      while (chores.length > 0) work();
      return shelf;
    };
    return { rate, workWhenIdle, open };
  };

  const createGain = (context, value) => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };

  const createStereoGain = (context, value) => {
    const node = createGain(context, value);
    node.channelCount = 2;
    node.channelCountMode = 'explicit';
    return node;
  };

  const createPan = (context, value) => {
    if (!context.createStereoPanner) return createGain(context, 1);
    const node = context.createStereoPanner();
    node.pan.value = clamp(value, -1, 1);
    return node;
  };

  const createFilter = (context, { type, frequency, q }) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  };

  const createHall = (context, buffer) => {
    const node = context.createConvolver();
    node.normalize = false;
    node.buffer = buffer;
    return node;
  };

  const createWave = (context, strengths) => context.createPeriodicWave(
    new Float32Array(strengths.length + 1),
    new Float32Array([0, ...strengths]),
  );

  const createLateWave = (context, strengths) => context.createPeriodicWave(
    new Float32Array([0, ...strengths]),
    new Float32Array(strengths.length + 1),
  );

  const WARMTH = [1, 0.26, 0.11, 0.045, 0.018];

  const createLimiter = context => {
    const node = context.createDynamicsCompressor();
    node.threshold.value = LIMIT.threshold;
    node.knee.value = 0;
    node.ratio.value = LIMIT.ratio;
    node.attack.value = LIMIT.attack;
    node.release.setValueAtTime(LIMIT.settling, 0);
    node.release.setValueAtTime(LIMIT.release, 0.1);
    return node;
  };

  const limiterLift = () => Math.pow(10, (0.6 * -LIMIT.threshold * (1 - 1 / LIMIT.ratio)) / 20);

  const createCeiling = context => {
    const node = context.createWaveShaper();
    node.curve = Float32Array.from(upTo(4097), index => {
      const level = index / 2048 - 1;
      const over = Math.abs(level) - 0.8;
      return over <= 0 ? level : Math.sign(level) * (0.8 + 0.17 * Math.tanh(over / 0.17));
    });
    return node;
  };

  const chain = nodes => nodes.reduce((from, to) => from.connect(to));

  const trace = (param, when, seconds, shape) => {
    const points = Float32Array.from(upTo(TRACE_POINTS), index => shape(index / (TRACE_POINTS - 1)));
    param.setValueCurveAtTime(points, when, seconds);
  };

  const settleAt = (param, value, when, seconds) => {
    param.cancelScheduledValues(when);
    param.setTargetAtTime(value, when, Math.max(seconds, 0.02) / 4);
  };

  const hearHall = (samples, rate, pitch) => {
    const turn = (CIRCLE * pitch) / rate;
    const across = Math.cos(turn);
    const up = Math.sin(turn);
    const growth = Math.exp(1 / (0.7 * rate));
    const length = Math.min(samples.length, Math.round(0.2 * rate));
    let x = 1;
    let y = 0;
    let real = 0;
    let imaginary = 0;
    for (let i = 0; i < length; i += 1) {
      real += samples[i] * x;
      imaginary -= samples[i] * y;
      const next = (x * across - y * up) * growth;
      y = (y * across + x * up) * growth;
      x = next;
    }
    return { real, imaginary };
  };

  const createVoicing = impulse => {
    const heard = new Map();
    const listen = pitch => [0, 1].map(side => (
      hearHall(impulse.getChannelData(side), impulse.sampleRate, pitch)));
    return (pitch, wet) => {
      const name = Math.round(pitch * 4);
      if (!heard.has(name)) heard.set(name, listen(pitch));
      const power = total(heard.get(name).map(({ real, imaginary }) => (
        Math.pow(1 + wet * real, 2) + Math.pow(wet * imaginary, 2)))) / 2;
      return clamp(1 / Math.sqrt(power), 0.5, 2);
    };
  };

  const createHeartBus = (context, master) => {
    const chest = context.createWaveShaper();
    chest.curve = Float32Array.from(upTo(2049), index => Math.tanh(1.3 * (index / 1024 - 1)) / 1.3);
    chain([chest, master]);
    return { dry: chest, wet: null };
  };

  const createStudio = ({ context, tuning, buffers }) => {
    const world = createStereoGain(context, 1);
    const master = createStereoGain(context, 1);
    const softTop = createFilter(context, { type: 'lowpass', frequency: 7600, q: -3 });
    const hall = createHall(context, buffers.hall);
    const band = { dry: createStereoGain(context, 0), wet: createStereoGain(context, 0) };
    const limiter = createLimiter(context);
    const exit = [master, limiter, createGain(context, 1 / limiterLift()), createCeiling(context)];
    const heart = createHeartBus(context, master);
    const lead = clamp(finite(context.baseLatency), 0.005, 0.045) + 0.01;
    const held = new Map();
    const turns = new Map();

    chain([world, softTop, ...exit, context.destination]);
    hall.connect(world);
    band.dry.connect(world);
    band.wet.connect(hall);

    const turn = name => {
      const count = turns.get(name) || 0;
      turns.set(name, count + 1);
      return count;
    };
    const hold = (name, handle) => {
      if (held.has(name)) held.get(name).release();
      held.set(name, handle);
      return handle;
    };
    const close = () => {
      held.forEach(handle => handle.release());
      held.clear();
      [world, softTop, hall, band.dry, band.wet, heart.dry, ...exit].forEach(node => node.disconnect());
    };

    return {
      context,
      tuning,
      buffers,
      limiter,
      dice: createDice(1313),
      warm: createWave(context, WARMTH),
      warmLate: createLateWave(context, WARMTH),
      rubber: createWave(context, [1, 0.55, 0.42, 0.2, 0.12, 0.05]),
      effects: { dry: world, wet: hall },
      heart,
      voicing: createVoicing(buffers.hall),
      band,
      now: () => context.currentTime + lead,
      soon: () => context.currentTime + lead + 0.03,
      setLoudness: (level, seconds) => settleAt(master.gain, level, context.currentTime, seconds),
      setWorld: (level, seconds) => settleAt(world.gain, level, context.currentTime, seconds),
      turn,
      hold,
      close,
    };
  };

  const createVoice = (studio, { level, pan, hall, bus }) => {
    const { context } = studio;
    const input = createStereoGain(context, level);
    const place = createPan(context, pan);
    const nodes = [input, place];
    let sounding = 0;

    const keep = node => {
      nodes.push(node);
      return node;
    };
    const dissolve = () => nodes.splice(0).forEach(node => node.disconnect());
    const track = source => {
      sounding += 1;
      source.onended = () => {
        sounding -= 1;
        if (sounding === 0) dissolve();
      };
      return keep(source);
    };

    input.connect(place);
    place.connect(bus.dry);
    if (bus.wet && hall > 0) chain([place, keep(createGain(context, hall)), bus.wet]);

    const even = pitch => studio.voicing(pitch, bus.wet ? hall : 0);

    return { studio, context, input, place, keep, track, even, floor: INAUDIBLE / level };
  };

  const ringOut = (param, when, { peak, attack, keep, fall, ring }) => {
    param.setValueAtTime(0, when);
    param.linearRampToValueAtTime(peak, when + attack);
    param.setTargetAtTime(peak * keep, when + attack, fall);
    param.setTargetAtTime(0, when + attack + fall * 2.5, ring);
  };

  const ringLength = ({ peak, attack, keep, fall, ring }, floor) => (
    attack + fall * 2.5 + ring * clamp(Math.log((peak * keep) / floor), 1.5, 7.5));

  const addPartial = (voice, { when, pitch, shape, bend }) => {
    const source = voice.track(voice.context.createOscillator());
    const loud = voice.keep(createGain(voice.context, 0));
    source.frequency.value = pitch;
    if (bend !== 0) {
      source.detune.setValueAtTime(bend, when);
      source.detune.setTargetAtTime(0, when, 0.035);
    }
    ringOut(loud.gain, when, shape);
    chain([source, loud, voice.input]);
    source.start(when);
    source.stop(when + ringLength(shape, voice.floor));
  };

  const addBurst = (voice, { when, type, colour, q, shape, into }) => {
    const { context, studio } = voice;
    const source = voice.track(context.createBufferSource());
    const filter = voice.keep(createFilter(context, { type, frequency: colour, q }));
    const loud = voice.keep(createGain(context, 0));
    source.buffer = studio.buffers.air;
    source.loop = true;
    ringOut(loud.gain, when, shape);
    chain([source, filter, loud, into]);
    source.start(when, studio.dice.between(0, AIR_SECONDS));
    source.stop(when + ringLength(shape, voice.floor));
  };

  const addAir = (voice, { when, seconds, level, q, colour, shape }) => {
    const { context, studio } = voice;
    const source = voice.track(context.createBufferSource());
    const filter = voice.keep(createFilter(context, { type: 'bandpass', frequency: colour(0), q }));
    const loud = voice.keep(createGain(context, 0));
    source.buffer = studio.buffers.air;
    source.loop = true;
    trace(filter.frequency, when, seconds, colour);
    trace(loud.gain, when, seconds, x => level * shape(x));
    chain([source, filter, loud, voice.input]);
    source.start(when, studio.dice.between(0, AIR_SECONDS));
    source.stop(when + seconds + 0.02);
  };

  const addGlow = (voice, { when, seconds, pitch, level, spread, shape, into }) => {
    const { context, studio } = voice;
    const loud = voice.keep(createStereoGain(context, 0));
    const strings = [
      { wave: studio.warm, detune: 0, pan: 0, gain: 0.8 },
      { wave: studio.warmLate, detune: -spread, pan: -0.9, gain: 0.4 },
      { wave: studio.warmLate, detune: spread, pan: 0.9, gain: 0.4 },
    ];
    trace(loud.gain, when, seconds, x => level * shape(x));
    loud.connect(into);
    strings.forEach(({ wave, detune, pan, gain }) => {
      const source = voice.track(context.createOscillator());
      source.setPeriodicWave(wave);
      source.frequency.value = pitch;
      source.detune.value = detune;
      chain([source, voice.keep(createGain(context, gain)), voice.keep(createPan(context, pan)), loud]);
      source.start(when);
      source.stop(when + seconds + 0.02);
    });
  };

  const feltPartials = (frequency, bright, quietest) => {
    const corner = mix(620, 2400, bright);
    return upTo(8)
      .map(index => {
        const order = index + 1;
        const pitch = frequency * order * Math.sqrt(1 + 0.00035 * order * order);
        return {
          pitch,
          gain: Math.pow(order, -0.7) / (1 + Math.pow(pitch / corner, 2)),
          ring: clamp(0.95 * Math.pow(261 / pitch, 0.5), 0.08, 1.4),
        };
      })
      .filter(partial => partial.pitch < 5600 && partial.gain > quietest);
  };

  const strikeFelt = (voice, { when, note, level, bright, length }) => {
    const partials = feltPartials(hertz(note), bright, clamp(0.02 / level, 0.02, 0.09));
    const share = level / total(partials.map(partial => partial.gain));
    const attack = mix(0.015, 0.008, bright);
    partials.forEach(({ pitch, gain, ring }, index) => {
      const peak = gain * share * (index < 2 ? voice.even(pitch) : 1);
      const shape = { peak, attack, keep: 0.5, fall: ring * 0.14, ring: ring * length };
      addPartial(voice, { when, pitch, shape, bend: 0 });
      if (index < 2) {
        addPartial(voice, { when, pitch: pitch * 1.0009, shape: { ...shape, peak: shape.peak * 0.4 }, bend: 0 });
      }
    });
    addBurst(voice, {
      when,
      type: 'lowpass',
      colour: 380,
      q: 0,
      shape: { peak: level * 0.05, attack: 0.004, keep: 0.2, fall: 0.012, ring: 0.03 },
      into: voice.input,
    });
  };

  const strikeModes = (voice, { when, note, level, length, attack, modes }) => {
    const frequency = hertz(note);
    modes
      .filter(mode => frequency * mode.ratio < 5800)
      .forEach(mode => {
        const ring = mode.ring * length * Math.pow(880 / frequency, 0.4);
        const pitch = frequency * mode.ratio;
        const peak = level * mode.gain * (mode.ratio === 1 ? voice.even(pitch) : 1);
        addPartial(voice, { when, pitch, shape: { peak, attack, keep: 0.6, fall: ring * 0.2, ring }, bend: 0 });
      });
  };

  const CELESTA = [
    { ratio: 1, gain: 1, ring: 0.5 },
    { ratio: 2, gain: 0.05, ring: 0.2 },
    { ratio: 2.756, gain: 0.08, ring: 0.07 },
    { ratio: 5.404, gain: 0.02, ring: 0.03 },
  ];
  const GLASS = [
    { ratio: 1, gain: 1, ring: 0.42 },
    { ratio: 2.32, gain: 0.12, ring: 0.16 },
  ];
  const WOOD = [
    { ratio: 1, gain: 1, ring: 0.022 },
    { ratio: 2.24, gain: 0.5, ring: 0.013 },
    { ratio: 3.72, gain: 0.2, ring: 0.008 },
  ];

  const strikeCelesta = (voice, { when, note, level, length }) => (
    strikeModes(voice, { when, note, level, length, attack: 0.006, modes: CELESTA }));

  const strikeGlass = (voice, { when, note, level, length }) => (
    strikeModes(voice, { when, note, level, length, attack: 0.009, modes: GLASS }));

  const strikeString = (voice, { when, note, level, bright, bend }) => {
    const frequency = hertz(note);
    const corner = mix(1300, 3400, bright);
    const partials = upTo(10)
      .map(index => {
        const order = index + 1;
        const pitch = frequency * order * Math.sqrt(1 + 0.00012 * order * order);
        const picked = Math.abs(Math.sin(order * Math.PI * 0.19)) / Math.pow(order, 1.1);
        return {
          pitch,
          gain: picked / (1 + Math.pow(pitch / corner, 2)),
          ring: (0.36 / (1 + 0.3 * index)) * Math.pow(330 / frequency, 0.4),
        };
      })
      .filter(partial => partial.pitch < 5600);
    const share = level / total(partials.map(partial => partial.gain));
    partials.forEach(({ pitch, gain, ring }, index) => addPartial(voice, {
      when,
      pitch,
      shape: {
        peak: gain * share * (index < 2 ? voice.even(pitch) : 1),
        attack: 0.0035,
        keep: 0.45,
        fall: ring * 0.18,
        ring,
      },
      bend,
    }));
    addBurst(voice, {
      when,
      type: 'bandpass',
      colour: 850,
      q: 1,
      shape: { peak: level * 0.12, attack: 0.002, keep: 0.1, fall: 0.006, ring: 0.012 },
      into: voice.input,
    });
  };

  const scatterGlass = (studio, when, { glints, hall, length }) => glints.forEach(glint => {
    const voice = createVoice(studio, { level: 1, pan: glint.pan, hall, bus: studio.effects });
    strikeGlass(voice, { when: when + glint.delay, note: glint.note, level: glint.level, length });
  });

  const STAR_STEPS = [0, 3, 2, 4, 3, 5, 4, 6, 7, 6, 8, 6, 5];
  const LAST_STAR = STAR_STEPS.length - 1;

  const playStar = (studio, index) => {
    const when = studio.now();
    const climb = index / LAST_STAR;
    const note = studio.tuning.rung(STAR_STEPS[index]);
    const pan = index === LAST_STAR ? 0 : (index % 2 === 0 ? -1 : 1) * mix(0.1, 0.32, climb);
    const weight = index === LAST_STAR ? 1.15 : 1;
    const level = 0.148 * weight * Math.pow(440 / hertz(note), 0.32);
    const voice = createVoice(studio, { level, pan, hall: mix(0.34, 0.5, climb), bus: studio.effects });
    strikeFelt(voice, { when, note, level: 1, bright: mix(0.52, 0.34, climb), length: weight });
    strikeCelesta(voice, {
      when: when + 0.003,
      note: note + 12,
      level: mix(0.17, 0.26, climb),
      length: mix(0.8, 1.3, climb),
    });
    addAir(voice, {
      when,
      seconds: 0.5,
      level: 0.035,
      q: 1.3,
      colour: () => clamp(hertz(note + 24), 1200, 3200),
      shape: swell(0.18),
    });
    if (index === LAST_STAR) playHomecoming(studio, when, note);
  };

  const playHomecoming = (studio, when, note) => {
    const ground = createVoice(studio, { level: 0.06, pan: 0, hall: 0.4, bus: studio.effects });
    [-24, -12, -5].forEach((shift, index) => addGlow(ground, {
      when,
      seconds: 4.4,
      pitch: hertz(note + shift),
      level: [0.7, 1, 0.45][index],
      spread: 3,
      shape: sink(0.13, 2.6),
      into: ground.input,
    }));
    scatterGlass(studio, when, {
      hall: 0.9,
      length: 1.5,
      glints: [12, 19, 24, 12, 19, 24].map((shift, index) => ({
        delay: 0.12 + index * 0.115 + index * index * 0.012,
        note: note + shift - (index > 2 ? 0 : 12),
        level: 0.044 * Math.pow(0.86, index),
        pan: (index % 2 === 0 ? -1 : 1) * 0.55,
      })),
    });
  };

  const playPluck = (studio, strength) => {
    const note = studio.tuning.near([12, 7, 12, 19][studio.turn('pluck') % 4]);
    const voice = createVoice(studio, { level: mix(0.07, 0.25, strength), pan: 0, hall: 0.26, bus: studio.effects });
    strikeString(voice, { when: studio.now(), note, level: 1, bright: strength, bend: mix(12, 40, strength) });
  };

  const playFirstTouch = (studio, when) => {
    const { near } = studio.tuning;
    const voice = createVoice(studio, { level: 0.135, pan: 0, hall: 0.5, bus: studio.effects });
    strikeFelt(voice, { when, note: near(0), level: 0.9, bright: 0.36, length: 1.2 });
    strikeFelt(voice, { when: when + 0.012, note: near(12), level: 0.7, bright: 0.3, length: 1.2 });
  };

  const playBloomSwell = (studio, when) => {
    const { near } = studio.tuning;
    const seconds = 4.4;
    const voice = createVoice(studio, { level: 0.25, pan: 0, hall: 0.42, bus: studio.effects });
    const opening = voice.keep(createFilter(studio.context, { type: 'lowpass', frequency: 200, q: 0 }));
    opening.connect(voice.input);
    trace(opening.frequency, when, seconds, x => 190 + 2100 * swell(0.34)(x));
    [[-24, 0.42], [-12, 0.9], [-5, 0.6], [0, 0.62], [7, 0.46], [12, 0.42], [19, 0.26]].forEach(([shift, level], index) => {
      addGlow(voice, {
        when: when + index * 0.05,
        seconds: seconds - index * 0.05,
        pitch: hertz(near(shift)),
        level: level * 0.36,
        spread: 3 + index * 0.6,
        shape: swell(0.31),
        into: opening,
      });
    });
  };

  const playBloomAir = (studio, when) => {
    const voice = createVoice(studio, { level: 0.05, pan: 0, hall: 0.4, bus: studio.effects });
    addAir(voice, {
      when,
      seconds: 3.6,
      level: 1,
      q: 0.9,
      colour: x => 320 + 1250 * swell(0.42)(x),
      shape: swell(0.34),
    });
  };

  const playBloom = studio => {
    const when = studio.soon();
    const { dice, tuning } = studio;
    playFirstTouch(studio, when);
    playBloomSwell(studio, when);
    playBloomAir(studio, when);
    scatterGlass(studio, when, {
      hall: 0.9,
      length: 1,
      glints: upTo(12).map(index => ({
        delay: 0.7 + index * 0.19 + dice.around(0.07),
        note: tuning.rung(dice.pick([9, 10, 11, 12, 13, 14, 15])),
        level: 0.032 * swell(0.35)((index + 1) / 13),
        pan: dice.around(0.8),
      })),
    });
  };

  const CHORD = [-12, -5, 0, 3.5, 7, 10.4, 14, 19];

  const playReveal = studio => {
    const when = studio.soon();
    const { near } = studio.tuning;
    const hands = createVoice(studio, { level: 0.1, pan: 0, hall: 0.5, bus: studio.effects });
    const glow = createVoice(studio, { level: 0.055, pan: 0, hall: 0.4, bus: studio.effects });
    CHORD.forEach((shift, index) => {
      strikeFelt(hands, {
        when: when + index * 0.058 + index * index * 0.0035,
        note: near(shift),
        level: [1, 0.7, 0.72, 0.62, 0.62, 0.66, 0.5, 0.42][index],
        bright: 0.42,
        length: 1.35,
      });
      addGlow(glow, {
        when: when + index * 0.05,
        seconds: 5,
        pitch: hertz(near(shift)),
        level: [1, 0.7, 0.75, 0.5, 0.5, 0.36, 0.22, 0.14][index],
        spread: 3.5,
        shape: sink(0.17, 2),
        into: glow.input,
      });
    });
    scatterGlass(studio, when, {
      hall: 0.8,
      length: 1.3,
      glints: [24, 31, 36].map((shift, index) => ({
        delay: 0.62 + index * 0.17,
        note: near(shift),
        level: 0.034 * Math.pow(0.8, index),
        pan: [-0.4, 0.4, 0][index],
      })),
    });
  };

  const BREATHS = [
    { delay: 0, seconds: 0.5, from: 950, to: 1900, level: 0.42, q: 1.8, shape: swell(0.72) },
    { delay: 0.5, seconds: 1.2, from: 780, to: 450, level: 1, q: 1.7, shape: sink(0.17, 2.6) },
    { delay: 0.5, seconds: 1.05, from: 1350, to: 980, level: 0.55, q: 3, shape: sink(0.17, 2.8) },
    { delay: 0.5, seconds: 0.9, from: 2500, to: 2100, level: 0.2, q: 3, shape: sink(0.15, 3) },
  ];

  const playSigh = studio => {
    const when = studio.now();
    const murmur = hertz(studio.tuning.near(7));
    const voice = createVoice(studio, { level: 0.105, pan: 0, hall: 0.3, bus: studio.effects });
    BREATHS.forEach(({ delay, seconds, from, to, level, q, shape }) => addAir(voice, {
      when: when + delay,
      seconds,
      level,
      q,
      colour: x => glide(from, to, x),
      shape,
    }));
    addSlide(voice, {
      when: when + 0.56,
      seconds: 0.8,
      pitch: x => murmur * glide(1.04, 0.82, smooth(0, 1, x)),
      level: 0.3,
      shape: sink(0.28, 2),
      wave: studio.warm,
    });
  };

  const addSlide = (voice, { when, seconds, pitch, level, shape, wave }) => {
    const source = voice.track(voice.context.createOscillator());
    const loud = voice.keep(createGain(voice.context, 0));
    source.setPeriodicWave(wave);
    source.frequency.value = pitch(0);
    trace(source.frequency, when, seconds, pitch);
    trace(loud.gain, when, seconds, x => level * shape(x));
    chain([source, loud, voice.input]);
    source.start(when);
    source.stop(when + seconds + 0.02);
  };

  const playSqueeze = studio => {
    const when = studio.now();
    const base = hertz(studio.tuning.near([7, 10, 5, 12][studio.turn('squeeze') % 4]));
    const voice = createVoice(studio, { level: 0.13, pan: 0, hall: 0.2, bus: studio.effects });
    const bend = x => 0.8 + 0.42 * swell(0.46)(x);
    addSlide(voice, {
      when,
      seconds: 0.28,
      pitch: x => base * bend(x),
      level: 1,
      shape: sink(0.24, 2),
      wave: studio.rubber,
    });
    addAir(voice, {
      when,
      seconds: 0.26,
      level: 0.3,
      q: 6,
      colour: x => base * 3 * bend(x),
      shape: swell(0.42),
    });
  };

  const playSlip = studio => {
    const when = studio.now();
    const top = hertz(studio.tuning.near(24));
    const bottom = hertz(studio.tuning.near(3.5));
    const fall = x => {
      const wobble = 0.034 * smooth(0.1, 0.9, x) * Math.sin(CIRCLE * 6.2 * x);
      const start = 0.94 + 0.06 * smooth(0, 0.12, x);
      return top * start * Math.pow(bottom / top, Math.pow(smooth(0.06, 1.15, x) / smooth(0.06, 1.15, 1), 1.2)) * (1 + wobble);
    };
    const voice = createVoice(studio, { level: 0.085, pan: 0, hall: 0.34, bus: studio.effects });
    addSlide(voice, { when, seconds: 1.05, pitch: fall, level: 1, shape: sink(0.09, 1.2), wave: studio.warm });
    addAir(voice, { when, seconds: 1.05, level: 0.28, q: 5, colour: x => fall(x) * 2, shape: sink(0.12, 1.2) });
  };

  const playShooting = studio => {
    const when = studio.soon();
    const { dice, tuning } = studio;
    const seconds = 1.9;
    const voice = createVoice(studio, { level: 0.075, pan: 0, hall: 0.4, bus: studio.effects });
    if (voice.place.pan) trace(voice.place.pan, when, seconds, x => mix(-0.55, 0.35, smooth(0, 1, x)));
    addAir(voice, {
      when,
      seconds,
      level: 1,
      q: 1.9,
      colour: x => 480 + 1750 * swell(0.36)(x),
      shape: swell(0.34),
    });
    scatterGlass(studio, when, {
      hall: 0.7,
      length: 0.7,
      glints: upTo(16).map(index => ({
        delay: 0.42 + index * 0.085 + dice.around(0.03),
        note: tuning.rung(15 - Math.round(index * 0.45) + dice.pick([-1, 0, 1])),
        level: 0.034 * Math.pow(0.93, index) * smooth(-2, 3, index),
        pan: clamp(mix(-0.4, 0.45, index / 15) + dice.around(0.25), -1, 1),
      })),
    });
  };

  const BODY = [
    { ratio: 1, gain: 1, ring: 1 },
    { ratio: 2.1, gain: 0.8, ring: 0.7 },
    { ratio: 3.3, gain: 0.55, ring: 0.5 },
    { ratio: 4.9, gain: 0.3, ring: 0.36 },
  ];
  const addThump = (voice, { when, pitch, level, bright, ring }) => {
    const { context, studio } = voice;
    const knock = voice.track(context.createBufferSource());
    const skin = voice.keep(createFilter(context, { type: 'lowpass', frequency: pitch * mix(7, 17, bright), q: -3 }));
    knock.buffer = studio.buffers.knock;
    knock.playbackRate.value = pitch / 50;
    chain([knock, skin, voice.keep(createGain(context, level * bright * 1.35)), voice.input]);
    knock.start(when);
    BODY.forEach(mode => {
      const source = voice.track(context.createOscillator());
      const loud = voice.keep(createGain(context, 0));
      const reach = ring * mode.ring;
      const shape = { peak: level * mode.gain * 0.36, attack: 0.009, keep: 0.45, fall: reach * 0.6, ring: reach };
      source.frequency.setValueAtTime(pitch * mode.ratio * 1.5, when);
      source.frequency.setTargetAtTime(pitch * mode.ratio, when, 0.022);
      ringOut(loud.gain, when, shape);
      chain([source, loud, voice.input]);
      source.start(when);
      source.stop(when + ringLength(shape, voice.floor));
    });
  };

  const playLand = studio => {
    const when = studio.now();
    const voice = createVoice(studio, { level: 0.135, pan: 0, hall: 0.24, bus: studio.effects });
    addThump(voice, { when, pitch: 90, level: 1, bright: 1, ring: 0.06 });
    addAir(voice, {
      when: when + 0.01,
      seconds: 0.55,
      level: 0.8,
      q: 0.8,
      colour: x => glide(820, 360, x),
      shape: sink(0.14, 3),
    });
  };

  const playWish = studio => {
    const when = studio.soon();
    const { dice, tuning } = studio;
    const voice = createVoice(studio, { level: 0.11, pan: 0, hall: 0.5, bus: studio.effects });
    addAir(voice, {
      when,
      seconds: 1.9,
      level: 0.6,
      q: 2,
      colour: x => glide(420, 3600, smooth(0, 0.95, x)),
      shape: swell(0.3),
    });
    strikeFelt(voice, { when, note: tuning.near(0), level: 0.5, bright: 0.3, length: 1 });
    strikeFelt(voice, { when: when + 0.05, note: tuning.near(7), level: 0.4, bright: 0.3, length: 1 });
    scatterGlass(studio, when, {
      hall: 0.9,
      length: 1,
      glints: upTo(11).map(index => ({
        delay: 0.1 + 1.45 * Math.pow(index / 10, 0.82),
        note: tuning.rung(4 + index),
        level: 0.046 * Math.pow(0.9, index),
        pan: dice.around(0.5),
      })),
    });
  };

  const KNOT_CHORD = [0, 7, 15.5, 24];
  const KNOT_WEIGHTS = [1.42, 1.22, 1.02, 0.8];
  const KNOT_LIGHTS = [0.72, 0.55, 0.38, 0.26];

  const playKnot = (studio, index) => {
    const when = studio.now();
    const { near } = studio.tuning;
    const tick = createVoice(studio, { level: 0.085, pan: 0, hall: 0.3, bus: studio.effects });
    const tone = createVoice(studio, { level: 0.14, pan: 0, hall: 0.4, bus: studio.effects });
    strikeModes(tick, { when, note: 71 + index, level: 1, length: 1, attack: 0.0025, modes: WOOD });
    KNOT_CHORD.slice(0, index + 1).forEach((shift, place) => {
      const echo = place === index ? 1 : 0.3;
      strikeFelt(tone, {
        when: when + (place === index ? 0.004 : 0.03 + place * 0.035),
        note: near(shift),
        level: echo * 0.8 * KNOT_WEIGHTS[index],
        bright: KNOT_LIGHTS[place],
        length: 1.4,
      });
      addGlow(tone, {
        when,
        seconds: 4.2,
        pitch: hertz(near(shift)),
        level: echo * 0.24 * KNOT_WEIGHTS[index],
        spread: 3,
        shape: sink(0.12, 2.2),
        into: tone.input,
      });
    });
  };

  const HEART_BEATS = [
    { delay: 0, pitch: 50, level: 1, ring: 0.062 },
    { delay: 0.3, pitch: 58, level: 0.6, ring: 0.044 },
  ];

  const playHeartbeat = (studio, strength) => {
    const when = studio.now();
    const level = mix(0.17, 0.92, Math.pow(strength, 1.3));
    const voice = createVoice(studio, { level, pan: 0, hall: 0, bus: studio.heart });
    HEART_BEATS.forEach(({ delay, pitch, level, ring }) => (
      addThump(voice, { when: when + delay, pitch, level, bright: mix(0.6, 1, strength), ring })));
  };

  const SUNRISE_SECONDS = 7.4;
  const SUNRISE_COLOURS = [15.5, 22.4, 27.5];

  const collectSunrays = tuning => {
    const base = hertz(tuning.home - 12);
    const pure = [0.5, ...upTo(24).map(index => index + 1)]
      .filter(order => tuning.holds(12 * Math.log2(order)) && base * order < 3000);
    const colours = SUNRISE_COLOURS
      .map(shift => hertz(tuning.near(shift)) / base)
      .filter(order => pure.every(other => Math.abs(Math.log2(order / other)) > 0.03));
    return { base, orders: [...pure, ...colours].sort((a, b) => a - b) };
  };

  const playSunrise = studio => {
    const when = studio.soon();
    const { dice, tuning } = studio;
    const { base, orders } = collectSunrays(tuning);
    const voice = createVoice(studio, { level: 0.082, pan: 0, hall: 0.45, bus: studio.effects });
    orders.forEach(order => {
      const height = clamp(Math.log2(order) / Math.log2(orders[orders.length - 1]), 0, 1);
      const start = 3.6 * Math.pow(height, 1.15);
      const seconds = SUNRISE_SECONDS - start;
      const drift = dice.between(0.35, 0.8);
      const turn = dice.between(0, CIRCLE);
      const shape = plateau(clamp(1.7 / seconds, 0.1, 0.6), clamp((5.1 - start) / seconds, 0.62, 0.9));
      addGlow(voice, {
        when: when + start,
        seconds,
        pitch: base * order,
        level: order < 1 ? 0.4 : Math.pow(order, -0.45),
        spread: 3,
        shape: x => shape(x) * mix(1, mix(0.45, 1, height), smooth(0.3, 0.7, x))
          * (1 + 0.14 * Math.sin(CIRCLE * drift * x * seconds + turn)),
        into: voice.input,
      });
    });
    addAir(voice, {
      when,
      seconds: SUNRISE_SECONDS,
      level: 0.42,
      q: 0.8,
      colour: x => glide(280, 2600, smooth(0, 0.8, x)),
      shape: swell(0.66),
    });
  };

  const playPaper = studio => {
    const when = studio.now();
    const voice = createVoice(studio, { level: 0.25, pan: 0, hall: 0.12, bus: studio.effects });
    const sheet = voice.track(studio.context.createBufferSource());
    sheet.buffer = studio.buffers.paper;
    chain([sheet, voice.input]);
    sheet.start(when);
    addAir(voice, {
      when,
      seconds: 0.46,
      level: 0.16,
      q: 2.2,
      colour: x => glide(1100, 3000, x),
      shape: swell(0.62),
    });
    PAPER_FOLDS.forEach(({ from, to, level }) => addAir(voice, {
      when: when + from,
      seconds: to - from + 0.1,
      level: level * 0.14,
      q: 0.8,
      colour: x => 900 + 1300 * swell(0.5)(x),
      shape: swell(0.55),
    }));
  };

  const playPen = (studio, seconds) => {
    const { context, dice } = studio;
    const when = studio.now();
    const length = clamp(seconds, 0.2, 600);
    const voice = createVoice(studio, { level: 0.125, pan: 0, hall: 0.12, bus: studio.effects });
    const strokes = voice.track(context.createBufferSource());
    const loud = voice.keep(createGain(context, 0));
    strokes.buffer = studio.buffers.pencil;
    strokes.loop = true;
    loud.gain.setValueAtTime(0, when);
    loud.gain.linearRampToValueAtTime(1, when + 0.12);
    loud.gain.setTargetAtTime(0, when + Math.max(0.12, length - 0.12), 0.04);
    chain([strokes, loud, voice.input]);
    strokes.start(when, dice.between(0, PENCIL_SECONDS));
    strokes.stop(when + length + 0.3);
    const release = () => {
      const now = context.currentTime;
      settleAt(loud.gain, 0, now, 0.2);
      strokes.stop(now + 0.4);
    };
    return { release };
  };

  const addHum = (voice, { pitch, level, wave }) => {
    const source = voice.track(voice.context.createOscillator());
    const loud = voice.keep(createGain(voice.context, level));
    if (wave) source.setPeriodicWave(wave);
    source.frequency.value = pitch;
    chain([source, loud, voice.input]);
    source.start();
    return { source, level: loud.gain };
  };

  const addSinging = (voice, { pitch, q, level }) => {
    const { context, studio } = voice;
    const source = voice.track(context.createBufferSource());
    const filter = voice.keep(createFilter(context, { type: 'bandpass', frequency: pitch, q }));
    const loud = voice.keep(createGain(context, level));
    source.buffer = studio.buffers.air;
    source.loop = true;
    chain([source, filter, loud, voice.input]);
    source.start(context.currentTime, studio.dice.between(0, AIR_SECONDS));
    return { source, filter, level: loud.gain };
  };

  const addSway = (voice, { rate, depth, targets }) => {
    const source = voice.track(voice.context.createOscillator());
    const reach = voice.keep(createGain(voice.context, depth));
    source.frequency.value = rate;
    source.connect(reach);
    targets.forEach(target => reach.connect(target));
    source.start();
    return { source };
  };

  const createHandle = part => {
    let alive = part;
    let last = -1;
    const set = value => {
      if (alive === null) return;
      const now = alive.context.currentTime;
      if (now - last < 0.012) return;
      last = now;
      alive.follow(unit(value), now);
    };
    const release = () => {
      if (alive === null) return;
      const { context, loud, sources, farewell } = alive;
      const now = context.currentTime;
      alive = null;
      settleAt(loud, 0, now, farewell);
      sources.forEach(source => source.stop(now + farewell * 2.5));
    };
    return { set, release };
  };

  const THREAD_STRINGS = [
    { order: 1, level: tension => mix(0.24, 0.16, tension) },
    { order: 2, level: tension => mix(0.42, 0.46, tension) },
    { order: 3, level: tension => 0.32 * smooth(0.02, 0.5, tension) },
    { order: 4, level: tension => 0.28 * smooth(0.2, 0.75, tension) },
    { order: 6, level: tension => 0.15 * smooth(0.45, 1, tension) },
  ];

  const beginThread = (studio, tension) => {
    const { context, tuning } = studio;
    const root = hertz(tuning.home);
    const voice = createVoice(studio, { level: 0, pan: 0, hall: 0.5, bus: studio.effects });
    const strings = THREAD_STRINGS.map(({ order, level }) => ({
      strength: level,
      ...addHum(voice, { pitch: root * order, level: level(tension), wave: null }),
    }));
    const silk = [3, 4, 6].map(order => addSinging(voice, { pitch: root * order, q: 40, level: 1.1 }));
    const sway = addSway(voice, { rate: 4.7, depth: 3.5, targets: strings.map(string => string.source.detune) });
    const loud = voice.input.gain;
    let before = tension;
    let beforeAt = context.currentTime;
    let motion = 0.5;

    const follow = (value, now) => {
      const seconds = Math.max(0.008, now - beforeAt);
      const pace = Math.abs(value - before) / seconds;
      motion = Math.max(motion * Math.exp(-seconds / 0.4), Math.min(1, pace / 0.8));
      before = value;
      beforeAt = now;
      strings.forEach(({ strength, level, source }) => {
        level.setTargetAtTime(strength(value), now, 0.08);
        source.detune.setTargetAtTime(28 * value * value, now, 0.09);
      });
      loud.cancelScheduledValues(now);
      loud.setTargetAtTime(0.045 * mix(0.4, 1, motion), now, 0.09);
      loud.setTargetAtTime(0.011, now + 0.22, 0.7);
    };
    follow(tension, context.currentTime);
    return createHandle({
      context,
      loud,
      sources: [...strings, ...silk, sway].map(part => part.source),
      follow,
      farewell: 0.5,
    });
  };

  const beginSea = (studio, nearness) => {
    const { context } = studio;
    const voice = createVoice(studio, { level: 0, pan: 0, hall: 0.15, bus: studio.effects });
    const deep = addSinging(voice, { pitch: 340, q: 0.5, level: 0.8 });
    const foam = addSinging(voice, { pitch: 2300, q: 0.4, level: 0.3 });
    const sways = [
      addSway(voice, { rate: 0.13, depth: 0.45, targets: [deep.level] }),
      addSway(voice, { rate: 0.117, depth: 0.24, targets: [foam.level] }),
      addSway(voice, { rate: 0.13, depth: 700, targets: [foam.filter.frequency] }),
    ];
    const loud = voice.input.gain;
    const follow = (value, now) => loud.setTargetAtTime(0.038 * value, now, 1.1);
    follow(nearness, context.currentTime);
    return createHandle({
      context,
      loud,
      sources: [deep, foam, ...sways].map(part => part.source),
      follow,
      farewell: 1.6,
    });
  };

  const GATHER_NOTES = [0, 12, 19, 24, 31, 36];

  const beginGather = (studio, progress) => {
    const { context, tuning, dice } = studio;
    const voice = createVoice(studio, { level: 0, pan: 0, hall: 0.6, bus: studio.effects });
    const share = (index, value) => smooth(index * 0.15 - 0.1, index * 0.15 + 0.28, value);
    const glow = GATHER_NOTES.slice(0, 4).map((shift, index) => ({
      strength: value => [0.5, 0.42, 0.26, 0.2][index] * share(index, value),
      ...addHum(voice, { pitch: hertz(tuning.near(shift)), level: 0, wave: studio.warm }),
    }));
    const dust = GATHER_NOTES.slice(1).map((shift, index) => ({
      strength: value => [1.6, 1.8, 2, 1.8, 1.4][index] * share(index + 1, value),
      ...addSinging(voice, { pitch: hertz(tuning.near(shift)), q: 60, level: 0 }),
    }));
    const sways = glow.map(({ level }, index) => addSway(voice, {
      rate: 1.7 + index * 0.63 + dice.between(0, 0.3),
      depth: 0.03,
      targets: [level],
    }));
    const loud = voice.input.gain;

    const follow = (value, now) => {
      [...glow, ...dust].forEach(({ strength, level }) => level.setTargetAtTime(strength(value), now, 0.12));
      loud.cancelScheduledValues(now);
      loud.setTargetAtTime(mix(0.026, 0.074, value), now, 0.12);
    };
    follow(progress, context.currentTime);
    return createHandle({
      context,
      loud,
      sources: [...glow, ...dust, ...sways].map(part => part.source),
      follow,
      farewell: 0.7,
    });
  };

  const MINOR = [0, 2, 3, 5, 7, 8, 10];
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const PULSE = 0.43;
  const PULSES = 48;
  const BAR = 6;

  const MELODIES = {
    rising: [
      [0, 0, 3], [3, 3, 3], [6, 2, 2], [8, 4, 4], [12, 3, 3], [15, 5, 3], [18, 4, 2], [20, 6, 4],
      [24, 7, 3], [27, 6, 3], [30, 8, 6], [36, 6, 6], [42, 5, 6],
    ],
    falling: [
      [0, 8, 3], [3, 9, 3], [6, 8, 6], [12, 7, 2], [14, 6, 1], [15, 7, 3], [18, 5, 6],
      [24, 6, 3], [27, 5, 3], [30, 4, 2], [32, 3, 4], [36, 2, 3], [39, 4, 3], [42, 0, 6],
    ],
    asking: [
      [0, 5, 2], [2, 7, 1], [3, 6, 9], [12, 4, 2], [14, 6, 1], [15, 5, 9],
      [24, 3, 2], [26, 5, 1], [27, 4, 9], [36, 2, 2], [38, 3, 1], [39, 0, 9],
    ],
    resting: [],
  };

  const HARMONIES = {
    minor: {
      rising: [0, 6, 5, 2, 3, 2, 5, 0],
      falling: [0, 2, 3, 5, 0, 2, 6, 0],
      asking: [5, 2, 0, 6, 2, 6, 3, 0],
      resting: [5, 2, 5, 0, 3, 2, 5, 6],
    },
    major: {
      rising: [0, 5, 3, 1, 0, 4, 3, 0],
      falling: [5, 0, 5, 3, 1, 3, 4, 0],
      asking: [3, 1, 5, 3, 0, 1, 3, 0],
      resting: [3, 0, 3, 5, 1, 0, 3, 4],
    },
  };

  const FIGURES = {
    none: [[null, null, null, null, null, null]],
    sparse: [[0, null, null, 3, null, null], [0, null, 2, null, null, null], [1, null, null, 2, null, 3]],
    rocking: [[0, 1, 2, 3, 2, 1], [0, 1, 2, 3, 2, 4]],
    climbing: [[0, 1, 2, 3, 4, 3], [0, 2, 3, 4, 3, 2]],
    parted: [[0, null, 2, 3, null, 1], [0, null, 1, 3, null, 2]],
    drifting: [[0, 2, 1, 3, 2, 4], [0, 3, 2, 4, 1, 3]],
  };

  const TOUCH = [0.8, 0.46, 0.52, 0.64, 0.48, 0.44];

  const FIRST_ROUND = [
    { melody: 'resting', lead: 'none', figure: 'sparse', lift: 0, echo: false, sprinkle: 0, pad: 1 },
    { melody: 'rising', lead: 'felt', figure: 'rocking', lift: 0, echo: false, sprinkle: 0, pad: 0.8 },
    { melody: 'falling', lead: 'felt', figure: 'rocking', lift: 0, echo: false, sprinkle: 0, pad: 0.8 },
    { melody: 'rising', lead: 'box', figure: 'parted', lift: 5, echo: false, sprinkle: 0, pad: 1 },
    { melody: 'asking', lead: 'felt', figure: 'drifting', lift: 0, echo: true, sprinkle: 0, pad: 0.8 },
    { melody: 'resting', lead: 'none', figure: 'sparse', lift: 0, echo: false, sprinkle: 13, pad: 1.1 },
    { melody: 'falling', lead: 'box', figure: 'climbing', lift: 5, echo: false, sprinkle: 0, pad: 0.8 },
    { melody: 'rising', lead: 'felt', figure: 'climbing', lift: 0, echo: true, sprinkle: 0, pad: 0.9 },
    { melody: 'asking', lead: 'box', figure: 'parted', lift: 5, echo: false, sprinkle: 0, pad: 1 },
    { melody: 'falling', lead: 'felt', figure: 'drifting', lift: 0, echo: true, sprinkle: 0, pad: 0.8 },
    { melody: 'resting', lead: 'none', figure: 'none', lift: 0, echo: false, sprinkle: 9, pad: 1.2 },
    { melody: 'rising', lead: 'both', figure: 'rocking', lift: 0, echo: false, sprinkle: 0, pad: 0.9 },
  ];

  const findParent = steps => {
    const template = isMajor(steps) ? MAJOR : MINOR;
    const strangers = steps.filter(step => !template.includes(step));
    return template.map(step => {
      const stranger = strangers.find(other => Math.abs(other - step) === 1);
      return steps.includes(step) || stranger === undefined ? step : stranger;
    });
  };

  const varyRound = dice => FIRST_ROUND.slice(1).map(scene => ({
    ...scene,
    figure: scene.figure === 'none' ? 'sparse' : dice.pick(['rocking', 'climbing', 'parted', 'drifting']),
    echo: scene.melody !== 'resting' && dice.chance(0.45),
    sprinkle: scene.sprinkle > 0 ? 8 + Math.floor(dice.between(0, 7)) : 0,
  }));

  const createClock = (start, dice) => {
    const sway = dice.between(0.012, 0.03);
    const moments = [start];
    upTo(PULSES).forEach(pulse => {
      const slowing = 1 + 0.16 * smooth(PULSES - 9, PULSES, pulse);
      moments.push(moments[pulse] + PULSE * slowing * (1 + sway * Math.sin((CIRCLE * pulse) / 24)));
    });
    return { at: pulse => moments[Math.min(PULSES, pulse)], end: moments[PULSES] + dice.between(0.1, 0.45) };
  };

  const createHarmony = tuning => {
    const parent = findParent(tuning.steps);
    const book = HARMONIES[isMajor(tuning.steps) ? 'major' : 'minor'];
    const tone = degree => parent[degree % 7] + 12 * Math.floor(degree / 7);
    const chord = degree => [0, 2, 4].map(skip => tuning.home + tone(degree + skip));
    return { chordsOf: melody => book[melody].map(chord) };
  };

  const arrangePads = ({ scene, clock, chords, tuning }) => chords.map((chord, bar) => ({
    time: clock.at(bar * BAR),
    kind: 'pad',
    notes: chord.map(note => settleAbove(note, tuning.home - 4)),
    seconds: clock.at((bar + 1) * BAR) - clock.at(bar * BAR) + 1.9,
    level: scene.pad,
  }));

  const arrangeFigure = ({ scene, clock, chords, dice }) => chords.flatMap((chord, bar) => {
    const root = settleAbove(chord[0], 41);
    const ladder = [0, chord[2] - chord[0], 12, 12 + chord[1] - chord[0], 12 + chord[2] - chord[0]];
    return dice.pick(FIGURES[scene.figure]).flatMap((place, pulse) => (place === null ? [] : [{
      time: clock.at(bar * BAR + pulse) + dice.around(0.012),
      kind: 'felt',
      note: root + ladder[place],
      level: 0.72 * TOUCH[pulse] * dice.between(0.85, 1.12),
      bright: 0.2,
      length: 1,
    }]));
  });

  const ornament = (line, dice) => line.flatMap(([pulse, height, length], index) => {
    const next = line[index + 1];
    if (!next || length < 4 || !dice.chance(0.38)) return [[pulse, height, length]];
    const between = Math.round((height + next[1]) / 2);
    const passing = between === height || between === next[1] ? height + 1 : between;
    return [[pulse, height, length - 1], [pulse + length - 1, passing, 1]];
  });

  const arrangeMelody = ({ scene, clock, tuning, dice }) => {
    const line = ornament(MELODIES[scene.melody], dice);
    const sing = (kind, shift, delay, level) => line
      .filter(([pulse]) => pulse + delay < PULSES)
      .map(([pulse, height, length]) => ({
        time: clock.at(pulse + delay) + 0.012 + dice.around(0.016),
        kind,
        note: tuning.song(height + shift),
        level: level * (pulse % BAR === 0 ? 1 : 0.84) * dice.between(0.88, 1.1),
        bright: 0.36,
        length: length < 3 ? 0.8 : 1.15,
      }));
    return [
      ...(scene.lead === 'felt' || scene.lead === 'both' ? sing('felt', scene.lift, 0, 1) : []),
      ...(scene.lead === 'box' ? sing('box', scene.lift, 0, 0.6) : []),
      ...(scene.lead === 'both' ? sing('box', scene.lift + 5, 0, 0.32) : []),
      ...(scene.echo ? sing('box', scene.lift + 5, BAR, 0.24) : []),
    ];
  };

  const arrangeSprinkles = ({ scene, clock, tuning, dice }) => upTo(scene.sprinkle).map(() => ({
    time: clock.at(Math.floor(dice.between(2, PULSES))) + dice.around(0.03),
    kind: 'box',
    note: tuning.song(Math.floor(dice.between(7, 16))),
    level: dice.between(0.16, 0.42),
    bright: 0.3,
    length: 1.4,
  }));

  const arrangeScene = setting => [
    ...arrangePads(setting),
    ...arrangeFigure(setting),
    ...arrangeMelody(setting),
    ...arrangeSprinkles(setting),
  ].sort((a, b) => a.time - b.time);

  function* composeScore(tuning, dice) {
    const harmony = createHarmony(tuning);
    let start = 0;
    let plan = FIRST_ROUND;
    while (true) {
      for (const scene of plan) {
        const clock = createClock(start, dice);
        yield* arrangeScene({ scene, clock, tuning, dice, chords: harmony.chordsOf(scene.melody) });
        start = clock.end;
      }
      plan = varyRound(dice);
    }
  }

  const performPad = (studio, when, { notes, seconds, level }) => {
    const voice = createVoice(studio, { level: 0.06 * level, pan: 0, hall: 0.36, bus: studio.band });
    const muffle = voice.keep(createFilter(studio.context, { type: 'lowpass', frequency: 900, q: 0 }));
    muffle.connect(voice.input);
    notes.forEach((note, index) => addGlow(voice, {
      when,
      seconds,
      pitch: hertz(note),
      level: [1, 0.7, 0.75][index],
      spread: 3.5,
      shape: plateau(1.7 / seconds, 1 - 1.9 / seconds),
      into: muffle,
    }));
  };

  const performFelt = (studio, when, { note, level, bright, length }) => {
    const pan = clamp((note - 64) / 60, -0.35, 0.35);
    const voice = createVoice(studio, { level: 0.19 * level, pan, hall: 0.42, bus: studio.band });
    strikeFelt(voice, { when, note, level: 1, bright, length });
  };

  const performBox = (studio, when, { note, level, length }) => {
    const pan = clamp((note - 78) / 40, -0.4, 0.4);
    const voice = createVoice(studio, { level: 0.17 * level, pan, hall: 0.65, bus: studio.band });
    strikeCelesta(voice, { when, note, level: 1, length: length * 1.4 });
  };

  const PERFORMERS = { pad: performPad, felt: performFelt, box: performBox };

  const MUSIC_AHEAD = 1.4;

  const createMusic = (studio, host) => {
    const { context, band } = studio;
    const score = composeScore(studio.musicTuning, createDice(2013));
    let waiting = score.next().value;
    let origin = 0;
    let playing = false;
    let beat = null;

    const pump = () => {
      while (origin + waiting.time < context.currentTime + MUSIC_AHEAD) {
        PERFORMERS[waiting.kind](studio, Math.max(studio.now(), origin + waiting.time), waiting);
        waiting = score.next().value;
      }
    };
    const fade = (level, seconds) => [band.dry, band.wet]
      .forEach(node => settleAt(node.gain, level, context.currentTime, seconds));
    const rest = () => {
      if (playing || beat === null) return;
      beat.cancel();
      beat = null;
    };
    const start = seconds => {
      if (playing) return;
      playing = true;
      fade(1, seconds);
      if (beat !== null) return;
      origin = studio.now() + 0.1 - waiting.time;
      pump();
      beat = host.repeat(pump);
    };
    const stop = seconds => {
      if (!playing) return;
      playing = false;
      fade(0, seconds);
      window.setTimeout(rest, seconds * 1000 + 200);
    };
    const close = () => {
      playing = false;
      rest();
    };
    return { start, stop, close, isPlaying: () => playing };
  };

  const findContext = () => window.AudioContext || window.webkitAudioContext || null;

  const openLiveContext = () => {
    const Context = findContext();
    if (Context === null) return null;
    try {
      return new Context({ latencyHint: 'balanced', sampleRate: LIVE_RATE });
    } catch (error) {
      return null;
    }
  };

  const repeatByClock = act => {
    const timer = window.setInterval(act, 300);
    return { cancel: () => window.clearInterval(timer) };
  };

  const repeatByRendering = context => act => {
    let going = true;
    const visit = time => {
      if (time >= context.length / context.sampleRate) return;
      context.suspend(time).then(() => {
        if (going) act();
        if (going) visit(time + 0.5);
        return context.resume();
      });
    };
    visit(context.currentTime + 0.5);
    return { cancel: () => { going = false; } };
  };

  const createLiveHost = () => {
    let context = null;
    let bank = createBank(LIVE_RATE);
    let wokenAt = -Infinity;

    const wake = () => {
      wokenAt = performance.now();
      const resumed = context.resume().catch(() => {});
      const patience = new Promise(resolve => { window.setTimeout(resolve, WAKE_WINDOW); });
      return Promise.race([resumed, patience]).then(() => context !== null && context.state === 'running');
    };
    const followPage = () => {
      if (document.hidden) context.suspend().catch(() => {});
      else wake();
    };
    const open = () => {
      if (context !== null) return context;
      context = openLiveContext();
      if (context !== null) document.addEventListener('visibilitychange', followPage);
      return context;
    };
    const buffers = () => {
      if (bank.rate !== context.sampleRate) bank = createBank(context.sampleRate);
      return bank.open();
    };
    const isAwake = () => context.state === 'running' || performance.now() - wokenAt < WAKE_WINDOW;
    const close = () => {
      document.removeEventListener('visibilitychange', followPage);
      if (context !== null) context.close().catch(() => {});
      context = null;
    };
    if (findContext() !== null) bank.workWhenIdle();
    return { open, buffers, wake, isAwake, close, repeat: repeatByClock, complain: () => {} };
  };

  const createGivenHost = context => ({
    open: () => context,
    buffers: () => createBank(context.sampleRate).open(),
    wake: () => Promise.resolve(true),
    isAwake: () => true,
    close: () => {},
    repeat: context.startRendering ? repeatByRendering(context) : repeatByClock,
    complain: error => { throw error; },
  });

  const createSound = ({ tuning, key, host }) => {
    let studio = null;
    let music = null;
    let muted = false;
    let hush = 0;
    let closed = false;

    const attempt = (act, silent) => {
      if (closed || studio === null || !host.isAwake()) return silent;
      try {
        return act();
      } catch (error) {
        host.complain(error);
        return silent;
      }
    };
    const openStudio = context => {
      studio = { ...createStudio({ context, tuning, buffers: host.buffers() }), musicTuning: createTuning(key) };
      if (muted) studio.setLoudness(0, 0);
      if (hush > 0) studio.setWorld(1 - hush, 0);
    };
    const ready = () => {
      if (closed) return Promise.resolve(false);
      try {
        const context = host.open();
        if (context === null) return Promise.resolve(false);
        if (studio === null) openStudio(context);
        return host.wake();
      } catch (error) {
        host.complain(error);
        return Promise.resolve(false);
      }
    };
    const prepare = () => {
      try {
        host.open();
      } catch (error) {
        host.complain(error);
      }
    };
    const setMuted = value => {
      muted = Boolean(value);
      if (studio !== null) studio.setLoudness(muted ? 0 : 1, 0.12);
    };
    const duck = (amount, seconds) => {
      hush = unit(amount);
      if (studio !== null) studio.setWorld(1 - hush, Math.max(0, finite(seconds)));
    };
    const once = play => () => { attempt(() => play(studio), null); };
    const measured = play => amount => { attempt(() => play(studio, unit(amount)), null); };
    const indexed = (play, last) => index => {
      attempt(() => play(studio, clamp(Math.round(finite(index)), 0, last)), null);
    };
    const held = (name, begin) => amount => (
      attempt(() => studio.hold(name, begin(studio, unit(amount))), SILENT_HANDLE));
    const startMusic = seconds => attempt(() => {
      if (music === null) music = createMusic(studio, host);
      music.start(Math.max(0, finite(seconds)));
    }, null);
    const stopMusic = seconds => {
      if (music !== null) music.stop(Math.max(0, finite(seconds)));
    };
    const dispose = () => {
      if (closed) return;
      closed = true;
      if (music !== null) music.close();
      if (studio !== null) studio.close();
      host.close();
      studio = null;
      music = null;
    };

    return {
      prepare,
      ready,
      setMuted,
      duck,
      dispose,
      star: indexed(playStar, LAST_STAR),
      thread: held('thread', beginThread),
      pluck: measured(playPluck),
      bloom: once(playBloom),
      reveal: once(playReveal),
      sigh: once(playSigh),
      squeeze: once(playSqueeze),
      slip: once(playSlip),
      shooting: once(playShooting),
      land: once(playLand),
      gather: held('gather', beginGather),
      sea: held('sea', beginSea),
      wish: once(playWish),
      knot: indexed(playKnot, KNOT_CHORD.length - 1),
      heartbeat: measured(playHeartbeat),
      sunrise: once(playSunrise),
      paper: once(playPaper),
      pen: seconds => attempt(() => playPen(studio, finite(seconds)), SILENT_HANDLE),
      music: {
        start: startMusic,
        stop: stopMusic,
        get playing() { return music !== null && music.isPlaying(); },
      },
    };
  };

  const create = key => {
    const tuning = createFollower(key);
    return { ...createSound({ tuning, key, host: createLiveHost() }), follow: tuning.follow };
  };
  const createIn = (context, key) => createSound({ tuning: createTuning(key), key, host: createGivenHost(context) });
  const phrase = key => STAR_STEPS.map(createTuning(key).rung);

  (window.Mazal = window.Mazal || {}).sound = { create, createIn, phrase };
})();
