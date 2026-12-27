(() => {
  const Mazal = (window.Mazal = window.Mazal || {});

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const scaleBy = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const unit = a => scaleBy(a, 1 / Math.hypot(a[0], a[1], a[2]));

  const facing = (forward, up) => {
    const f = unit(forward);
    const r = unit(cross(f, up));
    return [...r, ...cross(r, f), ...f];
  };

  const rows = m => [m.slice(0, 3), m.slice(3, 6), m.slice(6, 9)];
  const apply = (m, v) => rows(m).map(row => dot(row, v));
  const transpose = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  const multiply = (a, b) => {
    const columns = rows(transpose(b));
    return rows(a).flatMap(row => columns.map(column => dot(row, column)));
  };

  const roll = (m, angle) => {
    const [r, u, f] = rows(m);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [...plus(scaleBy(r, c), scaleBy(u, s)), ...plus(scaleBy(u, c), scaleBy(r, -s)), ...f];
  };

  const toQuaternion = m => {
    const trace = m[0] + m[4] + m[8];
    if (trace > 0) {
      const s = Math.sqrt(trace + 1) * 2;
      return [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4];
    }
    if (m[0] > m[4] && m[0] > m[8]) {
      const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
      return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s];
    }
    if (m[4] > m[8]) {
      const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
      return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s];
    }
    const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
  };

  const toMatrix = ([x, y, z, w]) => [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  ];

  const mirrored = m => [...m.slice(0, 6), -m[6], -m[7], -m[8]];

  const between = (from, to) => {
    const a = toQuaternion(mirrored(from));
    let b = toQuaternion(mirrored(to));
    let cosine = a.reduce((sum, value, i) => sum + value * b[i], 0);
    if (cosine < 0) {
      b = b.map(value => -value);
      cosine = -cosine;
    }
    const angle = Math.acos(Math.min(1, cosine));
    return x => {
      if (angle < 1e-4) return to;
      const near = Math.sin((1 - x) * angle) / Math.sin(angle);
      const far = Math.sin(x * angle) / Math.sin(angle);
      return mirrored(toMatrix(a.map((value, i) => value * near + b[i] * far)));
    };
  };

  const halfTangent = degrees => Math.tan((degrees * Math.PI) / 360);

  Mazal.space = { dot, cross, plus, scaleBy, unit, facing, rows, apply, transpose, multiply, roll, between, halfTangent };
})();
