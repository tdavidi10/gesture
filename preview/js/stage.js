(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const STOPPED = Symbol('stopped');
  const LONGEST_FRAME = 50;
  const SLOWEST_FRAME = 100;

  const ease = {
    linear: x => x,
    in: x => x * x * x,
    out: x => 1 - (1 - x) ** 3,
    inOut: x => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2),
    soft: x => x * x * (3 - 2 * x),
    back: x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
  };

  const mix = (a, b, x) => a + (b - a) * x;
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

  const createStage = () => {
    const jobs = new Set();
    const painters = [];
    const clock = { now: 0, rate: 1, last: performance.now(), frame: 16 };
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    const step = stamp => {
      requestAnimationFrame(step);
      const elapsed = stamp - clock.last;
      clock.last = stamp;
      if (document.hidden) return;
      clock.frame = mix(clock.frame, Math.min(elapsed, SLOWEST_FRAME), 0.05);
      const dt = Math.min(LONGEST_FRAME, elapsed) * clock.rate;
      clock.now += dt;
      for (const job of [...jobs]) if (jobs.has(job)) job(dt, clock.now);
      for (const paint of painters) paint(dt, clock.now);
    };

    const always = job => {
      jobs.add(job);
      return () => jobs.delete(job);
    };

    const openScope = () => {
      let live = true;
      const cancels = new Set();
      const cleanups = [];

      const task = begin => {
        const promise = new Promise((resolve, reject) => {
          if (!live) {
            reject(STOPPED);
            return;
          }
          let release = () => {};
          const cancel = () => {
            release();
            cancels.delete(cancel);
            reject(STOPPED);
          };
          const finish = value => {
            release();
            cancels.delete(cancel);
            resolve(value);
          };
          cancels.add(cancel);
          release = begin(finish);
        });
        promise.catch(() => {});
        return promise;
      };

      const defer = cleanup => {
        if (live) cleanups.push(cleanup);
        else cleanup();
      };

      const wait = ms => task(finish => {
        let left = ms;
        return always(dt => {
          left -= dt;
          if (left <= 0) finish();
        });
      });

      const tween = (ms, easing, apply) => task(finish => {
        let spent = 0;
        return always(dt => {
          spent += dt;
          const progress = clamp(spent / ms, 0, 1);
          apply(easing(progress));
          if (progress === 1) finish();
        });
      });

      const to = (target, goals, ms, easing) => {
        const from = Object.fromEntries(Object.keys(goals).map(key => [key, target[key]]));
        return tween(ms, easing, x => {
          for (const key in goals) target[key] = mix(from[key], goals[key], x);
        });
      };

      const each = job => {
        const stop = always(job);
        defer(stop);
        return stop;
      };

      const on = (target, type, listener, options) => {
        target.addEventListener(type, listener, options);
        const off = () => target.removeEventListener(type, listener, options);
        defer(off);
        return off;
      };

      const until = promise => task(finish => {
        promise.then(finish);
        return () => {};
      });

      const event = (target, type) => task(finish => {
        target.addEventListener(type, finish);
        return () => target.removeEventListener(type, finish);
      });

      const close = () => {
        if (!live) return;
        live = false;
        for (const cancel of [...cancels]) cancel();
        for (const cleanup of cleanups.reverse()) cleanup();
      };

      return { wait, tween, to, each, on, until, event, task, defer, close, get live() { return live; } };
    };

    requestAnimationFrame(step);
    return {
      clock,
      always,
      paint: painter => painters.push(painter),
      openScope,
      get calm() { return calm.matches; },
    };
  };

  Mazal.STOPPED = STOPPED;
  Mazal.ease = ease;
  Mazal.mix = mix;
  Mazal.clamp = clamp;
  Mazal.createStage = createStage;
})();
