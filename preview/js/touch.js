(() => {
  const Mazal = (window.Mazal = window.Mazal || {});

  const createTouch = host => {
    const state = { x: 0, y: 0, down: false, hover: false, last: performance.now() };
    const listeners = { press: new Set(), move: new Set(), lift: new Set() };
    let finger = null;
    let resting = null;

    const tell = (type, event) => {
      state.last = performance.now();
      for (const listener of [...listeners[type]]) listener(state, event);
    };

    const place = event => {
      state.x = event.clientX;
      state.y = event.clientY;
    };

    const lift = event => {
      if (resting && event.pointerId === resting.id) resting = null;
      if (event.pointerId !== finger) return;
      finger = null;
      state.down = false;
      tell('lift', event);
    };

    const press = event => {
      finger = event.pointerId;
      host.setPointerCapture(finger);
      place(event);
      state.down = true;
      tell('press', event);
    };

    const nearSide = x => Math.min(x, innerWidth - x) < 20;
    const stirs = event => resting && event.pointerId === resting.id && Math.hypot(event.clientX - resting.x, event.clientY - resting.y) > 8;

    host.addEventListener('pointerdown', event => {
      state.last = performance.now();
      if (finger !== null || event.button !== 0 || event.target.closest('[data-own-touch]')) return;
      if (nearSide(event.clientX)) resting = { id: event.pointerId, x: event.clientX, y: event.clientY };
      else press(event);
    });
    host.addEventListener('pointermove', event => {
      if (finger === null && stirs(event)) {
        resting = null;
        press(event);
      } else if (event.pointerId === finger) {
        place(event);
        tell('move', event);
      } else if (finger === null && event.pointerType === 'mouse') {
        place(event);
        state.hover = true;
      }
    });
    host.addEventListener('pointerup', lift);
    host.addEventListener('pointercancel', lift);
    host.addEventListener('lostpointercapture', lift);
    host.addEventListener('contextmenu', event => event.preventDefault());
    addEventListener('keydown', () => (state.last = performance.now()));

    const on = (type, listener) => {
      listeners[type].add(listener);
      return () => listeners[type].delete(listener);
    };

    return { state, on };
  };

  Mazal.createTouch = createTouch;
})();
