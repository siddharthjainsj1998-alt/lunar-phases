/**
 * SELENE — Lunar Ephemeris & Astronomical Calculation Engine
 * Based on Jean Meeus ("Astronomical Algorithms") simplified lunar theory.
 * Accurate to ~minutes for phase angles, ~0.2% illumination, and ~300 km distance.
 */

export const SYNODIC_MONTH = 29.530588861;
export const EARTH_RADIUS_KM = 6371.0;
export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export function normalizeDeg(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function toJulianDate(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

export function fromJulianDate(jd) {
  return new Date((jd - 2440587.5) * 86400000);
}

const ZODIAC_SIGNS = [
  { name: 'Aries', symbol: '♈', element: 'Fire' },
  { name: 'Taurus', symbol: '♉', element: 'Earth' },
  { name: 'Gemini', symbol: '♊', element: 'Air' },
  { name: 'Cancer', symbol: '♋', element: 'Water' },
  { name: 'Leo', symbol: '♌', element: 'Fire' },
  { name: 'Virgo', symbol: '♍', element: 'Earth' },
  { name: 'Libra', symbol: '♎', element: 'Air' },
  { name: 'Scorpio', symbol: '♏', element: 'Water' },
  { name: 'Sagittarius', symbol: '♐', element: 'Fire' },
  { name: 'Capricorn', symbol: '♑', element: 'Earth' },
  { name: 'Aquarius', symbol: '♒', element: 'Air' },
  { name: 'Pisces', symbol: '♓', element: 'Water' },
];

export const PHASE_NAMES = [
  { id: 'new', name: 'New Moon', min: 0, max: 11.25 },
  { id: 'waxing-crescent', name: 'Waxing Crescent', min: 11.25, max: 78.75 },
  { id: 'first-quarter', name: 'First Quarter', min: 78.75, max: 101.25 },
  { id: 'waxing-gibbous', name: 'Waxing Gibbous', min: 101.25, max: 168.75 },
  { id: 'full', name: 'Full Moon', min: 168.75, max: 191.25 },
  { id: 'waning-gibbous', name: 'Waning Gibbous', min: 191.25, max: 258.75 },
  { id: 'last-quarter', name: 'Last Quarter', min: 258.75, max: 281.25 },
  { id: 'waning-crescent', name: 'Waning Crescent', min: 281.25, max: 348.75 },
  { id: 'new', name: 'New Moon', min: 348.75, max: 360.01 },
];

export function getPhaseMeta(elongationDeg) {
  const e = normalizeDeg(elongationDeg);
  for (const p of PHASE_NAMES) {
    if (e >= p.min && e < p.max) return p;
  }
  return PHASE_NAMES[0];
}

/**
 * Full lunar state for any JS Date.
 */
export function getLunarState(date) {
  const jd = toJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  // Sun's mean longitude & mean anomaly (deg)
  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
  const Mrad = M * DEG2RAD;

  // Sun equation of center & true longitude
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const sunLon = normalizeDeg(L0 + C);

  // Moon's fundamental arguments (Meeus Ch. 47)
  const Lp = normalizeDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
  const D = normalizeDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
  const Mp = normalizeDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
  const F = normalizeDeg(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

  const Drad = D * DEG2RAD;
  const Mprad = Mp * DEG2RAD;
  const Frad = F * DEG2RAD;

  // Periodic perturbations in lunar longitude (deg)
  const dLon =
    6.288774 * Math.sin(Mprad) +
    1.274027 * Math.sin(2 * Drad - Mprad) +
    0.658314 * Math.sin(2 * Drad) +
    0.213618 * Math.sin(2 * Mprad) -
    0.185116 * Math.sin(Mrad) -
    0.114332 * Math.sin(2 * Frad) +
    0.058793 * Math.sin(2 * Drad - 2 * Mprad) +
    0.057066 * Math.sin(2 * Drad - Mrad - Mprad) +
    0.053322 * Math.sin(2 * Drad + Mprad) +
    0.045758 * Math.sin(2 * Drad - Mrad) -
    0.040923 * Math.sin(Mrad - Mprad) -
    0.034720 * Math.sin(Drad) -
    0.030383 * Math.sin(Mrad + Mprad);

  const moonLon = normalizeDeg(Lp + dLon);

  // Periodic perturbations in lunar latitude (deg)
  const moonLat =
    5.128122 * Math.sin(Frad) +
    0.280602 * Math.sin(Mprad + Frad) +
    0.277693 * Math.sin(Mprad - Frad) +
    0.173237 * Math.sin(2 * Drad - Frad) +
    0.055413 * Math.sin(2 * Drad - Mprad + Frad) +
    0.046271 * Math.sin(2 * Drad - Mprad - Frad) +
    0.032573 * Math.sin(2 * Drad + Frad);

  // Distance to Moon (km) - Meeus principal terms
  const distanceKm =
    385000.56 -
    20905.355 * Math.cos(Mprad) -
    3699.111 * Math.cos(2 * Drad - Mprad) -
    2955.968 * Math.cos(2 * Drad) -
    569.925 * Math.cos(2 * Mprad) +
    246.158 * Math.cos(2 * Drad - 2 * Mprad) -
    204.586 * Math.cos(2 * Drad - Mrad) -
    170.733 * Math.cos(2 * Drad + Mprad) -
    152.138 * Math.cos(2 * Drad - Mrad - Mprad) -
    129.620 * Math.cos(Mprad - Mrad) +
    108.743 * Math.cos(Drad) +
    104.755 * Math.cos(Mprad + Mrad);

  // Geocentric elongation (0 = New, 90 = First Quarter, 180 = Full, 270 = Last Quarter)
  const elongation = normalizeDeg(moonLon - sunLon);
  const elongationRad = elongation * DEG2RAD;

  // Phase angle i (approx 180 - elongation, corrected for latitude)
  const cosPsi = Math.max(-1, Math.min(1, Math.cos(moonLat * DEG2RAD) * Math.cos(elongationRad)));
  const psi = Math.acos(cosPsi);
  const phaseAngle = Math.PI - psi; // radians: pi at New, 0 at Full
  const illumination = ((1 - cosPsi) / 2); // 0..1

  // Approximate phase age in days (0..29.53)
  const ageDays = (elongation / 360) * SYNODIC_MONTH;
  const ageWholeDays = Math.floor(ageDays);
  const ageRemainderHours = (ageDays - ageWholeDays) * 24;
  const ageWholeHours = Math.floor(ageRemainderHours);
  const ageMinutes = Math.floor((ageRemainderHours - ageWholeHours) * 60);

  // Apparent angular diameter (arcseconds)
  const diameterArcsec = 2 * Math.asin(1737.4 / distanceKm) * RAD2DEG * 3600;
  const distanceEarthRadii = distanceKm / EARTH_RADIUS_KM;

  // Optical libration estimate (simplified physical tilt)
  const librationLon = -6.29 * Math.sin(Mprad) + 1.27 * Math.sin(2 * Drad - Mprad);
  const librationLat = -6.68 * Math.sin(Frad);

  // Subsolar point approximation (selenographic)
  const subsolarLon = normalizeDeg(180 - elongation);
  const subsolarLonSigned = subsolarLon > 180 ? subsolarLon - 360 : subsolarLon;
  const subsolarLat = 1.54 * Math.sin(Frad);

  // Equatorial RA/Dec estimate (obliquity epsilon = 23.4393 deg)
  const eps = 23.4393 * DEG2RAD;
  const lonRad = moonLon * DEG2RAD;
  const latRad = moonLat * DEG2RAD;
  const sinDec = Math.sin(latRad) * Math.cos(eps) + Math.cos(latRad) * Math.sin(eps) * Math.sin(lonRad);
  const decDeg = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD2DEG;
  const raRad = Math.atan2(
    Math.sin(lonRad) * Math.cos(eps) - Math.tan(latRad) * Math.sin(eps),
    Math.cos(lonRad)
  );
  const raHours = normalizeDeg(raRad * RAD2DEG) / 15;

  // Position angle of lunar bright limb / axis tilt (visual flair accurate to obliquity)
  const posAngle = (340 + 22 * Math.sin(lonRad) + librationLon * 0.4) % 360;

  // Zodiac sign
  const zodiacIndex = Math.floor(moonLon / 30) % 12;
  const zodiacDegree = moonLon % 30;
  const zodiac = {
    ...ZODIAC_SIGNS[zodiacIndex],
    degree: zodiacDegree,
  };

  // Phase metadata
  const phaseMeta = getPhaseMeta(elongation);
  const isWaxing = elongation < 180;

  // Supermoon / Micromoon proximity indicator
  const isPerigee = distanceKm < 363300;
  const isApogee = distanceKm > 403000;

  // Format RA & Dec strings
  const raH = Math.floor(raHours);
  const raM = Math.floor((raHours - raH) * 60);
  const raS = Math.floor(((raHours - raH) * 60 - raM) * 60);
  const decSign = decDeg >= 0 ? '+' : '-';
  const absDec = Math.abs(decDeg);
  const decD = Math.floor(absDec);
  const decM = Math.floor((absDec - decD) * 60);

  return {
    date: new Date(date.getTime()),
    jd,
    elongation,
    phaseAngleRad: phaseAngle,
    phaseFraction: elongation / 360,
    illumination, // 0..1
    illuminationPct: illumination * 100,
    isWaxing,
    phaseId: phaseMeta.id,
    phaseName: phaseMeta.name,
    ageDays,
    ageFormatted: `${ageWholeDays}d ${String(ageWholeHours).padStart(2, '0')}h ${String(ageMinutes).padStart(2, '0')}m`,
    distanceKm,
    distanceEarthRadii,
    diameterArcsec,
    librationLon,
    librationLat,
    subsolarLon: subsolarLonSigned,
    subsolarLat,
    moonLon,
    moonLat,
    sunLon,
    raFormatted: `${String(raH).padStart(2, '0')}h ${String(raM).padStart(2, '0')}m ${String(raS).padStart(2, '0')}s`,
    decFormatted: `${decSign}${String(decD).padStart(2, '0')}° ${String(decM).padStart(2, '0')}'`,
    posAngle,
    zodiac,
    isPerigee,
    isApogee,
  };
}

/**
 * Find the next timestamp (after startDate) when elongation reaches targetDeg (0, 90, 180, 270).
 */
export function findNextPhaseDate(startDate, targetDeg) {
  const startState = getLunarState(startDate);
  let diff = normalizeDeg(targetDeg - startState.elongation);
  if (diff < 0.25) diff += 360;
  // Initial estimate
  let t = startDate.getTime() + (diff / 360) * SYNODIC_MONTH * 86400000;

  // Iterative secant/Newton refinement (converges to < 1 minute in 5 iterations)
  for (let i = 0; i < 7; i++) {
    const cur = getLunarState(new Date(t));
    let err = normalizeDeg(targetDeg - cur.elongation);
    if (err > 180) err -= 360;
    t += (err / 360) * SYNODIC_MONTH * 86400000;
  }
  return new Date(t);
}

/**
 * Returns the 4 upcoming principal phases sorted chronologically.
 */
export function getUpcomingPhases(fromDate) {
  const targets = [
    { deg: 0, id: 'new', name: 'New Moon' },
    { deg: 90, id: 'first-quarter', name: 'First Quarter' },
    { deg: 180, id: 'full', name: 'Full Moon' },
    { deg: 270, id: 'last-quarter', name: 'Last Quarter' },
  ];
  return targets
    .map((t) => {
      const date = findNextPhaseDate(fromDate, t.deg);
      const state = getLunarState(date);
      const daysAway = (date.getTime() - fromDate.getTime()) / 86400000;
      return { ...t, date, daysAway, distanceKm: state.distanceKm, isPerigee: state.isPerigee };
    })
    .sort((a, b) => a.date - b.date);
}

/**
 * Generate calendar entries for an entire month (year, month 0..11).
 */
export function getMonthCalendar(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayWeekday = new Date(year, month, 1).getDay(); // 0=Sun
  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(Date.UTC(year, month, day, 12, 0, 0));
    days.push({
      day,
      month,
      year,
      date: dt,
      state: getLunarState(dt),
    });
  }
  return { year, month, daysInMonth, firstDayWeekday, days };
}

/**
 * Find all major lunar phase instants (New, First Quarter, Full, Last Quarter) within a calendar year.
 */
export function getYearMajorPhases(year) {
  const events = [];
  const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0));
  const targets = [
    { deg: 0, id: 'new', name: 'New Moon' },
    { deg: 90, id: 'first-quarter', name: 'First Quarter' },
    { deg: 180, id: 'full', name: 'Full Moon' },
    { deg: 270, id: 'last-quarter', name: 'Last Quarter' },
  ];

  for (const t of targets) {
    let cursor = new Date(start.getTime() - 2 * 86400000);
    while (true) {
      const next = findNextPhaseDate(cursor, t.deg);
      if (next >= end) break;
      if (next >= start) {
        const st = getLunarState(next);
        events.push({
          ...t,
          date: next,
          month: next.getUTCMonth(),
          day: next.getUTCDate(),
          distanceKm: st.distanceKm,
          isPerigee: st.isPerigee,
          isApogee: st.isApogee,
          zodiac: st.zodiac,
        });
      }
      cursor = new Date(next.getTime() + 18 * 86400000);
    }
  }
  return events.sort((a, b) => a.date - b.date);
}
