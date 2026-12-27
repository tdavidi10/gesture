(() => {
  const Mazal = (window.Mazal = window.Mazal || {});
  const SIDE = 20;
  const STIR = 8;

  const createTouch = host => {
    const state = { x: 0, y: 0, down: false, hover: false, last: performance.now() };
    const listeners = { press: new Set(), move: new Set(), lift: new Set() };
    const fingers = new Map();
    let leader = null;

    const tell = (type, event) => {
      state.last = performance.now();
      for (const listener of [...listeners[type]]) listener(state, event);
    };

    const lead = (finger, event) => {
      leader = finger;
      finger.resting = false;
      Object.assign(state, finger.at, { down: true });
      tell('press', event);
    };

    const retire = event => {
      leader = null;
      state.down = false;
      tell('lift', event);
    };

    const place = event => ({ x: event.clientX, y: event.clientY });
    const nearSide = ({ x }) => Math.min(x, innerWidth - x) < SIDE;
    const stirs = ({ at, from }) => !nearSide(at) && Math.hypot(at.x - from.x, at.y - from.y) > STIR;

    const land = event => {
      state.last = performance.now();
      if (event.button !== 0 || event.target.closest('[data-own-touch]')) return;
      const at = place(event);
      const side = nearSide(at);
      const finger = { at, from: at, side, resting: side };
      fingers.set(event.pointerId, finger);
      host.setPointerCapture(event.pointerId);
      if (side) return;
      if (leader && leader.side) {
        Object.assign(leader, { from: leader.at, resting: true });
        retire(event);
      }
      if (!leader) lead(finger, event);
    };

    const travel = event => {
      const finger = fingers.get(event.pointerId);
      if (!finger) {
        if (!leader && event.pointerType === 'mouse') Object.assign(state, place(event), { hover: true });
        return;
      }
      finger.at = place(event);
      if (finger === leader) {
        Object.assign(state, finger.at);
        tell('move', event);
      } else if (!leader && finger.resting && stirs(finger)) lead(finger, event);
    };

    const leave = event => {
      const finger = fingers.get(event.pointerId);
      fingers.delete(event.pointerId);
      if (!finger || finger !== leader) return;
      retire(event);
      const next = [...fingers.values()].find(({ resting }) => !resting);
      if (next && !leader) lead(next, event);
    };

    host.addEventListener('pointerdown', land);
    host.addEventListener('pointermove', travel);
    host.addEventListener('pointerup', leave);
    host.addEventListener('pointercancel', leave);
    host.addEventListener('lostpointercapture', leave);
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
