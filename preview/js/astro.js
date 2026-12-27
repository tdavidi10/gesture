(() => {
  const Mazal = (window.Mazal = window.Mazal || {});

  const DAY_MS = 86400000;
  const J2000_MS = Date.UTC(2000, 0, 1, 12);
  const DAYS_PER_CENTURY = 36525;
  const ARCSECONDS = 3600;
  const J2000_OBLIQUITY = 84381.448 / ARCSECONDS;
  const OBLIQUITY_PER_CENTURY = -46.815 / ARCSECONDS;
  const SOLAR_ABERRATION = -0.00569;

  const MOON_LONGITUDE_TERMS = [
    [6.288774, 0, 0, 1, 0],
    [1.274027, 2, 0, -1, 0],
    [0.658314, 2, 0, 0, 0],
    [0.213618, 0, 0, 2, 0],
    [-0.185116, 0, 1, 0, 0],
    [-0.114332, 0, 0, 0, 2],
    [0.058793, 2, 0, -2, 0],
    [0.057066, 2, -1, -1, 0],
    [0.053322, 2, 0, 1, 0],
    [0.045758, 2, -1, 0, 0],
    [-0.040923, 0, 1, -1, 0],
    [-0.03472, 1, 0, 0, 0],
    [-0.030383, 0, 1, 1, 0],
    [0.015327, 2, 0, 0, -2],
    [-0.012528, 0, 0, 1, 2],
    [0.01098, 0, 0, 1, -2],
    [0.010675, 4, 0, -1, 0],
    [0.010034, 0, 0, 3, 0],
    [0.008548, 4, 0, -2, 0],
    [-0.007888, 2, 1, -1, 0],
    [-0.006766, 2, 1, 0, 0],
    [-0.005163, 1, 0, -1, 0],
  ];

  const ISRAEL = { lat: 32.0, lon: 34.8 };
  const ISRAEL_ZONES = ['Asia/Jerusalem', 'Asia/Tel_Aviv', 'Asia/Hebron', 'Asia/Gaza', 'Israel'];
  const NORTHERN_LATITUDE = 38;
  const SOUTHERN_LATITUDE = -33;
  const SOUTHERN_ZONE_PREFIXES = [
    'Australia/',
    'Antarctica/',
    'America/Argentina/',
    'America/Buenos_Aires',
    'America/Sao_Paulo',
    'America/Santiago',
    'America/Punta_Arenas',
    'America/Montevideo',
    'America/Asuncion',
    'Africa/Johannesburg',
    'Africa/Maputo',
    'Africa/Harare',
    'Africa/Windhoek',
    'Africa/Gaborone',
    'Africa/Maseru',
    'Africa/Mbabane',
    'Pacific/Auckland',
    'Pacific/Chatham',
    'NZ',
  ];

  const radians = (angle) => (angle * Math.PI) / 180;
  const degrees = (angle) => (angle * 180) / Math.PI;
  const sin = (angle) => Math.sin(radians(angle));
  const cos = (angle) => Math.cos(radians(angle));
  const wrap = (angle) => ((angle % 360) + 360) % 360;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  const centuriesSinceJ2000 = (ms) => (ms - J2000_MS) / DAY_MS / DAYS_PER_CENTURY;

  const toUnit = (raDeg, decDeg) => [cos(decDeg) * cos(raDeg), cos(decDeg) * sin(raDeg), sin(decDeg)];

  const eclipticToEquatorial = ([x, y, z], obliquity) => [
    x,
    y * cos(obliquity) - z * sin(obliquity),
    y * sin(obliquity) + z * cos(obliquity),
  ];

  const eclipticToUnit = (lonDeg, latDeg) => eclipticToEquatorial(toUnit(lonDeg, latDeg), J2000_OBLIQUITY);

  const turnAroundPole = ([x, y, z], angle) => [x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), z];

  const tipPole = ([x, y, z], angle) => [x * cos(angle) + z * sin(angle), y, z * cos(angle) - x * sin(angle)];

  const precessionAngles = (t) => ({
    zeta: (t * (2306.2181 + t * (0.30188 + t * 0.017998))) / ARCSECONDS,
    theta: (t * (2004.3109 - t * (0.42665 + t * 0.041833))) / ARCSECONDS,
    z: (t * (2306.2181 + t * (1.09468 + t * 0.018203))) / ARCSECONDS,
  });

  const fromDateToJ2000 = (vector, { zeta, theta, z }) => turnAroundPole(tipPole(turnAroundPole(vector, -z), theta), -zeta);

  const siderealTime = (ms, lonDeg) => {
    const t = centuriesSinceJ2000(ms);
    const turns = 360.98564736629 * t * DAYS_PER_CENTURY;
    return wrap(280.46061837 + turns + t * t * 0.000387933 + lonDeg);
  };

  const horizontal = (ms, latDeg, lonDeg) => {
    const meridian = siderealTime(ms, lonDeg);
    const precession = precessionAngles(centuriesSinceJ2000(ms));
    const east = toUnit(meridian + 90, 0);
    const up = toUnit(meridian, latDeg);
    const north = toUnit(meridian + 180, 90 - latDeg);
    return [east, up, north].flatMap((axis) => fromDateToJ2000(axis, precession));
  };

  const sunLongitude = (t) => {
    const meanLongitude = 280.46646 + t * (36000.76983 + t * 0.0003032);
    const anomaly = 357.52911 + t * (35999.05029 - t * 0.0001537);
    const center =
      (1.914602 - t * 0.004817) * sin(anomaly) + (0.019993 - t * 0.000101) * sin(2 * anomaly) + 0.000289 * sin(3 * anomaly);
    return meanLongitude + center + SOLAR_ABERRATION;
  };

  const moonLongitude = (t) => {
    const meanLongitude = 218.3164477 + t * (481267.88123421 - t * 0.0015786);
    const elongation = 297.8501921 + t * (445267.1114034 - t * 0.0018819);
    const sunAnomaly = 357.5291092 + t * 35999.0502909;
    const moonAnomaly = 134.9633964 + t * (477198.8675055 + t * 0.0087414);
    const nodeDistance = 93.272095 + t * (483202.0175233 - t * 0.0036539);
    return MOON_LONGITUDE_TERMS.reduce(
      (longitude, [size, d, m, n, f]) =>
        longitude + size * sin(d * elongation + m * sunAnomaly + n * moonAnomaly + f * nodeDistance),
      meanLongitude,
    );
  };

  const sunAltitude = (ms, latDeg, lonDeg) => {
    const t = centuriesSinceJ2000(ms);
    const sun = eclipticToEquatorial(toUnit(sunLongitude(t), 0), J2000_OBLIQUITY + OBLIQUITY_PER_CENTURY * t);
    const zenith = toUnit(siderealTime(ms, lonDeg), latDeg);
    return degrees(Math.asin(dot(sun, zenith)));
  };

  const moonPhase = (ms) => {
    const t = centuriesSinceJ2000(ms);
    return wrap(moonLongitude(t) - sunLongitude(t)) / 360;
  };

  const isSouthern = (timeZone) => SOUTHERN_ZONE_PREFIXES.some((prefix) => timeZone.startsWith(prefix));

  const place = (timeZone, standardOffsetMinutes) => {
    const zone = String(timeZone);
    if (ISRAEL_ZONES.includes(zone)) return { ...ISRAEL };
    return {
      lat: isSouthern(zone) ? SOUTHERN_LATITUDE : NORTHERN_LATITUDE,
      lon: wrap(standardOffsetMinutes / 4 + 180) - 180,
    };
  };

  Mazal.astro = {
    horizontal,
    sunAltitude,
    moonPhase,
    place,
    toUnit,
    eclipticToUnit,
    northEclipticPole: Object.freeze(eclipticToUnit(0, 90)),
  };
})();
