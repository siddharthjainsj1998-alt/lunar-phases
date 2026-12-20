/**
 * SELENE — Lunar Observatory Application Controller
 */

import {
  getLunarState,
  getUpcomingPhases,
  getMonthCalendar,
  getYearMajorPhases,
  normalizeDeg,
} from './astronomy.js';

import {
  MONTH_NAMES,
  FULL_MOON_NAMES,
  SPECIAL_EVENTS_2026,
  EIGHT_PHASES_GUIDE,
  LUNAR_LANDMARKS,
  HISTORY_TIMELINE,
  SELENOPHILE_FACTS,
} from './data.js';

import {
  loadMoonTextures,
  renderInteractiveMoon,
  renderPhaseDisc,
} from './moon-renderer.js';

import { initUniverseBackground } from './universe-bg.js';

// Global interactive state
const state = {
  now: new Date(),
  baseDate: new Date(),
  activeDate: new Date(),
  // Hero 3D drag rotation
  heroRotLon: 0,
  heroRotLat: 0,
  // SVS Observatory 3D rotation & toggles
  svsRotLon: 0,
  svsRotLat: 0,
  svsTargetLon: 0,
  southernHemisphere: false,
  eclipseMode: false,
  showLandmarks: false,
  playingPhase: false,
  // Orbit animation
  orbitAngleDeg: 0,
  orbitPlaying: false,
  orbitWheelEnabled: true,
  selectedOrbitPhaseIdx: 0,
  // Calendar state
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  almanacYear: new Date().getFullYear(),
  // Modal target date
  modalDate: null,
};

let phaseAnimFrame = null;
let orbitAnimFrame = null;
let spinLerpFrame = null;

function formatShortDate(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatMonthDay(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isoDateKey(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function localInputDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
  initUniverseBackground('universe-canvas');
  setupNavigation();
  setupModal();
  setupHistoryTimeline();
  setupScrollReveals();
  setupSelenophileFacts();
  setupCalendarTabs();
  setupSVSControls();
  setupOrbitControls();
  setupMoonPortalScroll();

  // Start live UTC clock immediately
  updateClock();
  setInterval(updateClock, 1000);

  // Load real NASA LRO mosaics then render all realistic lunar surfaces
  await loadMoonTextures();

  renderHero();
  renderArchedRibbon();
  renderSVSObservatory();
  setupMoonDrag('hero-moon-canvas', 'hero');
  setupMoonDrag('svs-moon-canvas', 'svs');
  renderOrbitDiagram();
  renderFannedDeck();
  renderMonthCalendar(state.calYear, state.calMonth);
  renderYearAlmanac(state.almanacYear);
});

// ==================== LIVE CLOCK & HEADER ====================
function updateClock() {
  const now = new Date();
  const clockEl = document.getElementById('live-utc-clock');
  if (clockEl) {
    clockEl.textContent = now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }
  const st = getLunarState(now);
  const utPhase = document.getElementById('utility-phase-text');
  if (utPhase) {
    utPhase.textContent = `${st.phaseName} (${st.illuminationPct.toFixed(1)}% lit)`;
  }
  const nextFull = getUpcomingPhases(now).find((p) => p.id === 'full');
  const utNext = document.getElementById('utility-next-full');
  if (utNext && nextFull) {
    utNext.textContent = `Next Full Moon: ${formatMonthDay(nextFull.date)} (${nextFull.daysAway.toFixed(1)}d)`;
  }
}

// ==================== NAVIGATION & SMOOTH SCROLL ====================
function setupNavigation() {
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (links) links.classList.remove('open');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.remove('section-flash');
      void target.offsetWidth;
      target.classList.add('section-flash');
    });
  });

  // Active nav spy
  const sections = ['home', 'current-phase', 'phases-orbit', 'calendar-journey', 'moon-history'];
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        document.querySelectorAll('.nav-links a').forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
}

function setupScrollReveals() {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
}

// ==================== HERO SECTION ====================
function renderHero() {
  const live = getLunarState(state.now);
  const canvas = document.getElementById('hero-moon-canvas');
  if (canvas) {
    renderInteractiveMoon(canvas, {
      elongationDeg: live.elongation,
      rotLonDeg: state.heroRotLon + live.librationLon,
      rotLatDeg: state.heroRotLat + live.librationLat,
      southernHemisphere: state.southernHemisphere,
      earthshine: 0.18,
    });
  }

  const guide = EIGHT_PHASES_GUIDE.find((p) => p.id === live.phaseId) || EIGHT_PHASES_GUIDE[0];
  document.getElementById('hero-phase-name').textContent = live.phaseName;
  document.getElementById('hero-phase-desc').textContent = guide.description;
  document.getElementById('hero-illum').textContent = `${live.illuminationPct.toFixed(1)}%`;
  document.getElementById('hero-age').textContent = `${live.ageDays.toFixed(1)} days`;
  document.getElementById('hero-distance').textContent = `${Math.round(live.distanceKm).toLocaleString()} km`;
  document.getElementById('hero-zodiac').textContent = `${live.zodiac.symbol} ${live.zodiac.name}`;

  const badge = document.getElementById('hero-live-badge');
  badge.textContent = live.isWaxing ? 'Live • Waxing Cycle' : 'Live • Waning Cycle';

  // Upcoming principal phases
  const strip = document.getElementById('hero-upcoming-strip');
  strip.innerHTML = '';
  getUpcomingPhases(state.now).forEach((p) => {
    const div = document.createElement('div');
    div.className = 'upcoming-chip';
    div.innerHTML = `<span>${p.name}</span><strong>${formatMonthDay(p.date)}</strong>`;
    strip.appendChild(div);
  });

  // Highlight next special event in 2026
  const alertText = document.getElementById('supermoon-alert-text');
  const todayKey = isoDateKey(state.now);
  const upcomingEv = Object.entries(SPECIAL_EVENTS_2026).find(([k]) => k >= todayKey);
  if (upcomingEv && alertText) {
    const [dStr, ev] = upcomingEv;
    alertText.textContent = `${ev.label} — ${dStr}`;
  } else if (alertText) {
    alertText.textContent = `Next Full Moon — ${formatShortDate(getUpcomingPhases(state.now).find((p) => p.id === 'full').date)}`;
  }

  // Sync orbit starting angle to current live phase
  state.orbitAngleDeg = live.elongation;
}

// ==================== ARCHED 8-PHASE RIBBON ====================
function renderArchedRibbon() {
  const track = document.getElementById('phase-arch-track');
  if (!track) return;
  track.innerHTML = '';

  const live = getLunarState(state.now);
  const archOffsets = [46, 24, 8, 0, 0, 8, 24, 46]; // gentle arch curve like reference banner

  EIGHT_PHASES_GUIDE.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.className = 'arch-item' + (p.id === live.phaseId ? ' is-current' : '');
    btn.style.marginBottom = `${archOffsets[idx]}px`;
    btn.setAttribute('role', 'listitem');
    btn.setAttribute('title', `Inspect ${p.name}`);

    const cv = document.createElement('canvas');
    cv.width = 96;
    cv.height = 96;
    renderPhaseDisc(cv, p.elongation, { southernHemisphere: state.southernHemisphere });

    const label = document.createElement('span');
    label.textContent = p.name.replace(' ', '\u00A0');

    btn.appendChild(cv);
    btn.appendChild(label);
    btn.addEventListener('click', () => openPhaseModal(p));
    track.appendChild(btn);
  });
}

// ==================== INTERACTIVE 3D DRAG HANDLER ====================
function setupMoonDrag(canvasId, target) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    if (target === 'hero') {
      state.heroRotLon -= dx * 0.55;
      state.heroRotLat = Math.max(-52, Math.min(52, state.heroRotLat + dy * 0.45));
      const live = getLunarState(state.now);
      renderInteractiveMoon(canvas, {
        elongationDeg: live.elongation,
        rotLonDeg: state.heroRotLon + live.librationLon,
        rotLatDeg: state.heroRotLat + live.librationLat,
        southernHemisphere: state.southernHemisphere,
        earthshine: 0.18,
      });
    } else {
      state.svsRotLon -= dx * 0.55;
      state.svsRotLat = Math.max(-65, Math.min(65, state.svsRotLat + dy * 0.45));
      state.svsTargetLon = state.svsRotLon;
      renderSVSObservatory();
    }
  });

  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
}

// ==================== NASA SVS TELEMETRY OBSERVATORY ====================
function setupSVSControls() {
  const datePicker = document.getElementById('date-picker');
  const scrubber = document.getElementById('phase-scrubber');
  const playBtn = document.getElementById('btn-play-phase');
  const resetBtn = document.getElementById('btn-reset-now');
  const landmarksBtn = document.getElementById('toggle-landmarks');
  const farBtn = document.getElementById('toggle-farside');
  const hemiBtn = document.getElementById('toggle-hemi');
  const eclipseBtn = document.getElementById('toggle-eclipse');

  datePicker.value = localInputDate(state.activeDate);

  datePicker.addEventListener('change', () => {
    if (!datePicker.value) return;
    const [y, m, d] = datePicker.value.split('-').map(Number);
    state.baseDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    state.activeDate = new Date(state.baseDate.getTime());
    scrubber.value = '0';
    renderSVSObservatory();
  });

  scrubber.addEventListener('input', () => {
    const offsetDays = parseFloat(scrubber.value);
    state.activeDate = new Date(state.baseDate.getTime() + offsetDays * 86400000);
    datePicker.value = localInputDate(state.activeDate);
    renderSVSObservatory();
  });

  playBtn.addEventListener('click', () => {
    state.playingPhase = !state.playingPhase;
    playBtn.textContent = state.playingPhase ? '❚❚ Pause Cycle' : '▶ Play Cycle';
    if (state.playingPhase) {
      let last = performance.now();
      const tick = (now) => {
        if (!state.playingPhase) return;
        const dt = (now - last) / 1000;
        last = now;
        // Advance 2.8 lunar days per second
        state.activeDate = new Date(state.activeDate.getTime() + dt * 2.8 * 86400000);
        const offset = (state.activeDate.getTime() - state.baseDate.getTime()) / 86400000;
        if (offset > 15 || offset < -15) {
          state.baseDate = new Date(state.activeDate.getTime());
          scrubber.value = '0';
        } else {
          scrubber.value = offset.toFixed(1);
        }
        datePicker.value = localInputDate(state.activeDate);
        renderSVSObservatory();
        phaseAnimFrame = requestAnimationFrame(tick);
      };
      phaseAnimFrame = requestAnimationFrame(tick);
    } else if (phaseAnimFrame) {
      cancelAnimationFrame(phaseAnimFrame);
    }
  });

  resetBtn.addEventListener('click', () => {
    state.playingPhase = false;
    playBtn.textContent = '▶ Play Cycle';
    if (phaseAnimFrame) cancelAnimationFrame(phaseAnimFrame);
    state.now = new Date();
    state.baseDate = new Date(state.now.getTime());
    state.activeDate = new Date(state.now.getTime());
    scrubber.value = '0';
    datePicker.value = localInputDate(state.activeDate);
    animateSVSLonTo(0);
    state.svsRotLat = 0;
    farBtn.classList.remove('active');
    renderSVSObservatory();
  });

  landmarksBtn.addEventListener('click', () => {
    state.showLandmarks = !state.showLandmarks;
    landmarksBtn.classList.toggle('active', state.showLandmarks);
    const layer = document.getElementById('landmarks-layer');
    layer.hidden = !state.showLandmarks;
    if (state.showLandmarks) renderLandmarks();
  });

  farBtn.addEventListener('click', () => {
    const goFar = !farBtn.classList.contains('active');
    farBtn.classList.toggle('active', goFar);
    animateSVSLonTo(goFar ? 180 : 0);
  });

  hemiBtn.addEventListener('click', () => {
    state.southernHemisphere = !state.southernHemisphere;
    hemiBtn.classList.toggle('active', state.southernHemisphere);
    hemiBtn.textContent = state.southernHemisphere ? 'Hemisphere: South' : 'Hemisphere: North';
    renderHero();
    renderArchedRibbon();
    renderSVSObservatory();
    renderOrbitDiagram();
    renderMonthCalendar(state.calYear, state.calMonth);
    if (state.showLandmarks) renderLandmarks();
  });

  eclipseBtn.addEventListener('click', () => {
    state.eclipseMode = !state.eclipseMode;
    eclipseBtn.classList.toggle('active', state.eclipseMode);
    document.getElementById('svs-moon-halo').classList.toggle('eclipse-active', state.eclipseMode);
    renderSVSObservatory();
  });
}

function animateSVSLonTo(targetDeg) {
  if (spinLerpFrame) cancelAnimationFrame(spinLerpFrame);
  state.svsTargetLon = targetDeg;
  const step = () => {
    const diff = state.svsTargetLon - state.svsRotLon;
    if (Math.abs(diff) < 0.6) {
      state.svsRotLon = state.svsTargetLon;
      renderSVSObservatory();
      return;
    }
    state.svsRotLon += diff * 0.14;
    renderSVSObservatory();
    spinLerpFrame = requestAnimationFrame(step);
  };
  spinLerpFrame = requestAnimationFrame(step);
}

function renderSVSObservatory() {
  const st = getLunarState(state.activeDate);
  const canvas = document.getElementById('svs-moon-canvas');
  if (canvas) {
    renderInteractiveMoon(canvas, {
      elongationDeg: state.eclipseMode ? 180 : st.elongation,
      rotLonDeg: state.svsRotLon + st.librationLon,
      rotLatDeg: state.svsRotLat + st.librationLat,
      southernHemisphere: state.southernHemisphere,
      eclipse: state.eclipseMode ? 0.92 : 0,
      earthshine: 0.16,
    });
  }

  // Labels & Dials
  const normalizedLon = normalizeDeg(state.svsRotLon);
  const isFacingFar = normalizedLon > 95 && normalizedLon < 265;
  document.getElementById('svs-view-label').textContent = isFacingFar
    ? 'Far Side — Hidden From Earth'
    : 'Near Side — Facing Earth';
  document.getElementById('svs-phase-banner').textContent = state.eclipseMode
    ? 'Total Lunar Eclipse (Blood Moon)'
    : `${st.phaseName} • ${st.illuminationPct.toFixed(1)}%`;

  document.getElementById('scrubber-date-label').textContent = formatShortDate(state.activeDate);

  // Hide landmarks overlay when spun to Far Side
  const lmLayer = document.getElementById('landmarks-layer');
  if (lmLayer && state.showLandmarks) {
    lmLayer.style.opacity = isFacingFar ? '0' : '1';
    lmLayer.style.pointerEvents = isFacingFar ? 'none' : 'auto';
  }

  // Top-down Orbit Dial dot
  const orbitDot = document.getElementById('svs-orbit-dot-group');
  if (orbitDot) {
    const rad = (st.elongation * Math.PI) / 180;
    const x = 90 + Math.cos(Math.PI - rad) * 70;
    const y = 90 + Math.sin(Math.PI - rad) * 70;
    orbitDot.innerHTML = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#e6e2ff" stroke="rgba(124,58,237,0.9)" stroke-width="1.5" />`;
  }

  // Libration & axis needle dial
  const needle = document.getElementById('svs-libration-needle');
  if (needle) needle.setAttribute('transform', `rotate(${st.posAngle.toFixed(1)} 90 90)`);
  const libPt = document.getElementById('svs-libration-point');
  if (libPt) {
    libPt.setAttribute('cx', (90 + st.librationLon * 4.5).toFixed(1));
    libPt.setAttribute('cy', (90 - st.librationLat * 4.5).toFixed(1));
  }

  // Telemetry values
  document.getElementById('tel-year-tag').textContent = st.date.getUTCFullYear();
  document.getElementById('tel-time').textContent = st.date.toISOString().replace('T', ' ').slice(0, 16) + ' UT';
  document.getElementById('tel-phase').textContent = `${st.illuminationPct.toFixed(1)}% (${st.isWaxing ? 'Wax' : 'Wan'})`;
  document.getElementById('tel-age').textContent = st.ageFormatted;
  document.getElementById('tel-diameter').textContent = `${st.diameterArcsec.toFixed(1)}"`;
  document.getElementById('tel-distance').textContent = `${Math.round(st.distanceKm).toLocaleString()} km (${st.distanceEarthRadii.toFixed(1)} R⊕)`;
  document.getElementById('tel-position').textContent = `${st.raFormatted} / ${st.decFormatted}`;
  document.getElementById('tel-subsolar').textContent = `${st.subsolarLon.toFixed(1)}° / ${st.subsolarLat.toFixed(1)}°`;
  document.getElementById('tel-libration').textContent = `${st.librationLon.toFixed(1)}° / ${st.librationLat.toFixed(1)}°`;
  document.getElementById('tel-posangle').textContent = `${st.posAngle.toFixed(1)}°`;
  document.getElementById('tel-zodiac').textContent = `${st.zodiac.symbol} ${st.zodiac.name} ${st.zodiac.degree.toFixed(0)}°`;

  const note = document.getElementById('tel-special-note');
  const key = isoDateKey(st.date);
  if (SPECIAL_EVENTS_2026[key]) {
    note.textContent = `✦ ${SPECIAL_EVENTS_2026[key].label}: ${SPECIAL_EVENTS_2026[key].note}`;
    note.style.color = '#fde68a';
  } else if (st.isPerigee) {
    note.textContent = '✦ Near lunar perigee — appears slightly larger & brighter in the sky.';
    note.style.color = '#fde68a';
  } else if (st.isApogee) {
    note.textContent = '✦ Near lunar apogee — farthest point of its elliptical orbit.';
    note.style.color = '#bae6fd';
  } else {
    note.textContent = 'Drag the Moon sphere directly to spin 360° around to its hidden Far Side.';
    note.style.color = '';
  }
}

function renderLandmarks() {
  const layer = document.getElementById('landmarks-layer');
  layer.innerHTML = '';
  const flip = state.southernHemisphere ? -1 : 1;

  LUNAR_LANDMARKS.forEach((lm) => {
    const pin = document.createElement('button');
    pin.className = `landmark-pin ${lm.type}`;
    const px = 50 + lm.x * flip * 45;
    const py = 50 + lm.y * flip * 45;
    pin.style.left = `${px}%`;
    pin.style.top = `${py}%`;
    pin.textContent = lm.type === 'apollo' ? `● ${lm.name}` : lm.name;
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      openLandmarkModal(lm);
    });
    layer.appendChild(pin);
  });
}

// ==================== PHASES & REVOLUTION ORBIT DIAGRAM ====================
function pauseOrbitAnimation() {
  if (state.orbitPlaying) {
    state.orbitPlaying = false;
    const playBtn = document.getElementById('btn-orbit-play');
    if (playBtn) playBtn.textContent = '▶ Animate Revolution';
    if (orbitAnimFrame) cancelAnimationFrame(orbitAnimFrame);
  }
}

function pointerToOrbitAngle(clientX, clientY, svg) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return state.orbitAngleDeg;
  const svgP = pt.matrixTransform(ctm.inverse());
  const nx = (svgP.x - 470) / 285;
  const ny = (svgP.y - 240) / 138;
  const theta = Math.atan2(ny, nx);
  return normalizeDeg(((Math.PI - theta) * 180) / Math.PI);
}

function setupOrbitControls() {
  const playBtn = document.getElementById('btn-orbit-play');
  const wheelBtn = document.getElementById('btn-orbit-wheel-toggle');
  const detailBtn = document.getElementById('orbit-open-detail');
  const stage = document.getElementById('orbit-stage');
  const svg = document.getElementById('orbit-ellipse-svg');
  const marker = document.getElementById('orbit-live-marker');
  const hitRing = document.getElementById('orbit-hit-ring');
  const slider = document.getElementById('orbit-angle-slider');

  playBtn.addEventListener('click', () => {
    state.orbitPlaying = !state.orbitPlaying;
    playBtn.textContent = state.orbitPlaying ? '❚❚ Pause Revolution' : '▶ Animate Revolution';
    if (state.orbitPlaying) {
      let last = performance.now();
      const tick = (now) => {
        if (!state.orbitPlaying) return;
        const dt = (now - last) / 1000;
        last = now;
        state.orbitAngleDeg = normalizeDeg(state.orbitAngleDeg + dt * 28);
        updateOrbitMarker();
        orbitAnimFrame = requestAnimationFrame(tick);
      };
      orbitAnimFrame = requestAnimationFrame(tick);
    } else if (orbitAnimFrame) {
      cancelAnimationFrame(orbitAnimFrame);
    }
  });

  if (wheelBtn) {
    wheelBtn.addEventListener('click', () => {
      state.orbitWheelEnabled = !state.orbitWheelEnabled;
      wheelBtn.classList.toggle('active', state.orbitWheelEnabled);
      wheelBtn.textContent = state.orbitWheelEnabled ? 'Wheel Scroll: On' : 'Wheel Scroll: Off';
    });
  }

  detailBtn.addEventListener('click', () => {
    const phase = EIGHT_PHASES_GUIDE[state.selectedOrbitPhaseIdx] || EIGHT_PHASES_GUIDE[0];
    openPhaseModal(phase);
  });

  // Slider scrub
  if (slider) {
    slider.addEventListener('input', () => {
      pauseOrbitAnimation();
      state.orbitAngleDeg = normalizeDeg(parseFloat(slider.value));
      updateOrbitMarker();
    });
  }

  // Pointer drag on marker or anywhere along the ellipse track
  if (svg && stage) {
    let draggingOrbit = false;

    const startDrag = (e) => {
      e.preventDefault();
      e.stopPropagation();
      pauseOrbitAnimation();
      draggingOrbit = true;
      stage.classList.add('is-scrubbing');
      state.orbitAngleDeg = pointerToOrbitAngle(e.clientX, e.clientY, svg);
      updateOrbitMarker();
      if (e.target.setPointerCapture) {
        try { e.target.setPointerCapture(e.pointerId); } catch {}
      }
    };

    const moveDrag = (e) => {
      if (!draggingOrbit) return;
      state.orbitAngleDeg = pointerToOrbitAngle(e.clientX, e.clientY, svg);
      updateOrbitMarker();
    };

    const endDrag = () => {
      draggingOrbit = false;
      stage.classList.remove('is-scrubbing');
    };

    if (marker) {
      marker.addEventListener('pointerdown', startDrag);
      marker.addEventListener('pointermove', moveDrag);
      marker.addEventListener('pointerup', endDrag);
      marker.addEventListener('pointercancel', endDrag);
      marker.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          pauseOrbitAnimation();
          state.orbitAngleDeg = normalizeDeg(state.orbitAngleDeg + (e.shiftKey ? 15 : 5));
          updateOrbitMarker();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          pauseOrbitAnimation();
          state.orbitAngleDeg = normalizeDeg(state.orbitAngleDeg - (e.shiftKey ? 15 : 5));
          updateOrbitMarker();
        }
      });
    }
    if (hitRing) {
      hitRing.addEventListener('pointerdown', startDrag);
      hitRing.addEventListener('pointermove', moveDrag);
      hitRing.addEventListener('pointerup', endDrag);
      hitRing.addEventListener('pointercancel', endDrag);
    }
    window.addEventListener('pointermove', moveDrag);
    window.addEventListener('pointerup', endDrag);

    // Mouse-wheel / trackpad scrolling around the ellipse!
    stage.addEventListener(
      'wheel',
      (e) => {
        if (!state.orbitWheelEnabled) return;
        e.preventDefault();
        pauseOrbitAnimation();
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        state.orbitAngleDeg = normalizeDeg(state.orbitAngleDeg + delta * 0.18);
        updateOrbitMarker();
      },
      { passive: false }
    );
  }
}

// ==================== SCROLL-DRIVEN MOON ZOOM → HORIZONTAL SURFACE → PROJECTION ====================
function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// C² continuous curve (zero abrupt acceleration/deceleration at phase boundaries)
function smootherstep(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function setupMoonPortalScroll() {
  const runway = document.getElementById('moon-portal-runway');
  const moonStage = document.getElementById('hero-moon-stage');
  const mandala = document.getElementById('hero-mandala-svg');
  const readout = document.getElementById('hero-readout');
  const dragHint = document.getElementById('hero-drag-hint');
  const horizon = document.getElementById('lunar-horizon-backdrop');
  const beamWrap = document.getElementById('projection-beam-wrap');
  const beam = beamWrap ? beamWrap.querySelector('.projection-beam') : null;
  const projection = document.getElementById('phase-arch-projection');
  const progressFill = document.getElementById('portal-progress-fill');
  const stepLabel = document.getElementById('portal-step-label');

  if (!runway || !moonStage || !horizon || !projection) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mandalaGroups = mandala ? mandala.querySelectorAll('g') : [];

  // Exact optical center offset calculated cleanly on load/resize
  let centerShiftX = 240;
  function measureCenterOffset() {
    if (window.innerWidth <= 1024) {
      centerShiftX = 0;
      return;
    }
    const prev = moonStage.style.transform;
    moonStage.style.transform = 'none';
    const r = moonStage.getBoundingClientRect();
    moonStage.style.transform = prev;
    centerShiftX = window.innerWidth * 0.5 - (r.left + r.width * 0.5);
  }

  const clearInlineStyles = () => {
    [moonStage, mandala, readout, dragHint, horizon, beamWrap, beam, projection].forEach((el) => {
      if (el) el.style.cssText = '';
    });
    mandalaGroups.forEach((g) => { g.style.animationPlayState = 'running'; });
    projection.classList.add('is-interactive');
  };

  let targetP = 0;
  let currentP = 0;
  let rafId = null;
  let lastFrame = 0;

  function readScrollProgress() {
    const rect = runway.getBoundingClientRect();
    const scrollable = runway.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp01(-rect.top / scrollable);
  }

  function applyPortal(p) {
    // Phase A (0.00 → 0.58): Silky zoom straight into the Moon along the exact optical centerline
    const zoomT = smootherstep(clamp01(p / 0.58));
    const readoutFade = smootherstep(clamp01(p / 0.24));
    const mandalaFade = smootherstep(clamp01(p / 0.34));

    // Scale gently & drift downward so the Moon's curve naturally morphs into a horizontal horizon
    const moonScale = 1 + zoomT * 1.65;
    const moonShiftY = zoomT * window.innerHeight * 0.29;
    const moonFadeOut = smootherstep(clamp01((p - 0.38) / 0.28));

    moonStage.style.transform = `translate3d(${(centerShiftX * zoomT).toFixed(2)}px, ${moonShiftY.toFixed(2)}px, 0) scale(${moonScale.toFixed(4)})`;
    moonStage.style.opacity = (1 - moonFadeOut).toFixed(4);
    moonStage.style.pointerEvents = p > 0.14 ? 'none' : 'auto';

    if (mandala) {
      const mOp = 1 - mandalaFade;
      mandala.style.opacity = mOp.toFixed(4);
      mandala.style.transform = `translate3d(0, 0, 0) scale(${(1 + mandalaFade * 0.55).toFixed(4)})`;
      const play = mOp > 0.02 ? 'running' : 'paused';
      mandalaGroups.forEach((g) => { g.style.animationPlayState = play; });
    }
    if (readout) {
      readout.style.opacity = (1 - readoutFade).toFixed(4);
      readout.style.transform = `translate3d(${(readoutFade * 64).toFixed(2)}px, 0, 0)`;
      readout.style.pointerEvents = p > 0.16 ? 'none' : 'auto';
    }
    if (dragHint) {
      dragHint.style.opacity = (1 - smootherstep(clamp01(p / 0.14))).toFixed(4);
    }

    // Phase B (0.26 → 0.68): Long velvety crossfade into horizontal cratered NASA lunar surface
    const horizonT = smootherstep(clamp01((p - 0.26) / 0.42));
    horizon.style.opacity = horizonT.toFixed(4);
    horizon.style.transform = `translate3d(0, ${((1 - horizonT) * 18).toFixed(2)}%, 0) scale(${(1.05 - horizonT * 0.05).toFixed(4)})`;

    // Phase C (0.42 → 0.94): Feathered vertical beam & Eight Sacred Phases unfold cleanly upright
    const beamT = smootherstep(clamp01((p - 0.42) / 0.34));
    const projT = smootherstep(clamp01((p - 0.50) / 0.42));

    if (beamWrap) beamWrap.style.opacity = beamT.toFixed(4);
    if (beam) beam.style.transform = `translate3d(0, 0, 0) scaleY(${(0.08 + beamT * 0.92).toFixed(4)})`;

    const projY = (1 - projT) * 92;
    const projScale = 0.78 + projT * 0.22;
    const projRotateX = (1 - projT) * 62;
    projection.style.opacity = projT.toFixed(4);
    projection.style.transform = `translate3d(-50%, ${projY.toFixed(2)}px, 0) scale(${projScale.toFixed(4)}) rotateX(${projRotateX.toFixed(2)}deg)`;
    projection.classList.toggle('is-interactive', projT > 0.62);

    // Subtle scroll cue
    if (progressFill) progressFill.style.width = `${(p * 100).toFixed(2)}%`;
    if (stepLabel) {
      if (p < 0.12) stepLabel.textContent = 'Scroll to zoom into the Moon';
      else if (p < 0.40) stepLabel.textContent = 'Descending toward the lunar surface';
      else if (p < 0.68) stepLabel.textContent = 'Lunar horizon reached • Projecting phases';
      else stepLabel.textContent = 'Eight Sacred Phases projected above surface';
    }
  }

  function animate(now) {
    if (prefersReduced || window.innerWidth <= 1024) {
      rafId = null;
      clearInlineStyles();
      return;
    }

    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
    lastFrame = now;

    // Frame-rate independent exponential damping (feels identical at 60Hz, 120Hz, 144Hz!)
    const factor = 1 - Math.exp(-dt * 8.5);
    currentP += (targetP - currentP) * factor;

    if (Math.abs(targetP - currentP) < 0.00035) {
      currentP = targetP;
      applyPortal(currentP);
      rafId = null;
      lastFrame = 0;
      return;
    }

    applyPortal(currentP);
    rafId = requestAnimationFrame(animate);
  }

  function kickLoop() {
    targetP = readScrollProgress();
    if (!rafId) {
      lastFrame = 0;
      rafId = requestAnimationFrame(animate);
    }
  }

  const onResize = () => {
    measureCenterOffset();
    if (prefersReduced || window.innerWidth <= 1024) {
      clearInlineStyles();
    } else {
      targetP = readScrollProgress();
      currentP = targetP;
      applyPortal(currentP);
    }
  };

  measureCenterOffset();
  window.addEventListener('scroll', kickLoop, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  // Snap cleanly to initial position on first load
  targetP = readScrollProgress();
  currentP = targetP;
  if (prefersReduced || window.innerWidth <= 1024) {
    clearInlineStyles();
  } else {
    applyPortal(currentP);
  }
}

function renderOrbitDiagram() {
  const container = document.getElementById('orbit-stations');
  if (!container) return;
  container.innerHTML = '';

  // Ellipse center matches SVG viewBox (900x480): cx=470, cy=240, rx=285, ry=138
  // Sun is on the LEFT (elongation 0° = left side = angle π)
  EIGHT_PHASES_GUIDE.forEach((phase, idx) => {
    const theta = Math.PI - (phase.elongation * Math.PI) / 180;
    const xPct = ((470 + Math.cos(theta) * 335) / 900) * 100;
    const yPct = ((240 + Math.sin(theta) * 176) / 480) * 100;

    const btn = document.createElement('button');
    btn.className = 'orbit-station' + (idx === state.selectedOrbitPhaseIdx ? ' active' : '');
    btn.style.left = `${xPct}%`;
    btn.style.top = `${yPct}%`;
    btn.setAttribute('aria-label', `Select ${phase.name}`);

    const cv = document.createElement('canvas');
    cv.width = 76;
    cv.height = 76;
    renderPhaseDisc(cv, phase.elongation, { southernHemisphere: state.southernHemisphere });

    const label = document.createElement('span');
    label.textContent = phase.name;

    btn.appendChild(cv);
    btn.appendChild(label);
    btn.addEventListener('click', () => {
      state.selectedOrbitPhaseIdx = idx;
      state.orbitAngleDeg = phase.elongation;
      state.orbitPlaying = false;
      document.getElementById('btn-orbit-play').textContent = '▶ Animate Revolution';
      if (orbitAnimFrame) cancelAnimationFrame(orbitAnimFrame);
      document.querySelectorAll('.orbit-station').forEach((el, i) => {
        el.classList.toggle('active', i === idx);
      });
      updateOrbitMarker();
    });

    container.appendChild(btn);
  });

  updateOrbitMarker();
}

function updateOrbitMarker() {
  const deg = state.orbitAngleDeg;
  const theta = Math.PI - (deg * Math.PI) / 180;
  const mx = 470 + Math.cos(theta) * 285;
  const my = 240 + Math.sin(theta) * 138;

  const marker = document.getElementById('orbit-live-marker');
  if (marker) {
    marker.setAttribute('transform', `translate(${mx.toFixed(1)}, ${my.toFixed(1)})`);
    marker.setAttribute('aria-valuenow', String(Math.round(deg)));
  }

  // Sync accessible ellipse slider
  const slider = document.getElementById('orbit-angle-slider');
  if (slider && document.activeElement !== slider) {
    slider.value = deg.toFixed(1);
  }

  // Glowing trail arc along ellipse from New Moon (0°) to current angle
  const trail = document.getElementById('orbit-trail-arc');
  if (trail) {
    if (deg < 0.8) {
      trail.setAttribute('d', '');
    } else {
      const steps = Math.max(8, Math.ceil(deg / 6));
      let d = '';
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * deg;
        const th = Math.PI - (a * Math.PI) / 180;
        const x = (470 + Math.cos(th) * 285).toFixed(1);
        const y = (240 + Math.sin(th) * 138).toFixed(1);
        d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      trail.setAttribute('d', d);
    }
  }

  // Find nearest named phase
  let bestIdx = 0;
  let bestDiff = 999;
  EIGHT_PHASES_GUIDE.forEach((p, idx) => {
    let diff = Math.abs(normalizeDeg(deg - p.elongation));
    if (diff > 180) diff = 360 - diff;
    if (diff < bestDiff) { bestDiff = diff; bestIdx = idx; }
  });
  state.selectedOrbitPhaseIdx = bestIdx;
  const phase = EIGHT_PHASES_GUIDE[bestIdx];

  const preview = document.getElementById('orbit-preview-moon');
  if (preview) renderPhaseDisc(preview, deg, { southernHemisphere: state.southernHemisphere });

  const illum = (((1 - Math.cos((deg * Math.PI) / 180)) / 2) * 100).toFixed(1);
  document.getElementById('orbit-active-angle').textContent = `Elongation ${Math.round(deg)}° • ${illum}% Lit`;
  document.getElementById('orbit-active-name').textContent = phase.name;
  document.getElementById('orbit-active-desc').textContent = phase.tagline + ' — ' + phase.description;

  document.querySelectorAll('.orbit-station').forEach((el, i) => {
    el.classList.toggle('active', i === bestIdx);
  });
}

function renderFannedDeck() {
  const deck = document.getElementById('fanned-deck');
  if (!deck) return;
  deck.innerHTML = '';
  const quarters = ['new', 'first-quarter', 'full', 'last-quarter'];
  quarters.forEach((id) => {
    const p = EIGHT_PHASES_GUIDE.find((x) => x.id === id);
    const card = document.createElement('button');
    card.className = 'fan-card';
    const cv = document.createElement('canvas');
    cv.width = 110;
    cv.height = 110;
    renderPhaseDisc(cv, p.elongation, { southernHemisphere: state.southernHemisphere });
    card.innerHTML = '';
    card.appendChild(cv);
    const h4 = document.createElement('h4');
    h4.textContent = p.name;
    const desc = document.createElement('p');
    desc.textContent = `${p.illumination} • ${p.tagline}`;
    card.appendChild(h4);
    card.appendChild(desc);
    card.addEventListener('click', () => openPhaseModal(p));
    deck.appendChild(card);
  });
}

// ==================== CALENDAR & YEARLY ALMANAC ====================
function setupCalendarTabs() {
  document.querySelectorAll('[data-cal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.calTab;
      document.querySelectorAll('[data-cal-tab]').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      document.getElementById('panel-month').classList.toggle('active', tab === 'month');
      document.getElementById('panel-year').classList.toggle('active', tab === 'year');
    });
  });

  document.getElementById('cal-prev-month').addEventListener('click', () => {
    state.calMonth--;
    if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
    renderMonthCalendar(state.calYear, state.calMonth);
  });
  document.getElementById('cal-next-month').addEventListener('click', () => {
    state.calMonth++;
    if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
    renderMonthCalendar(state.calYear, state.calMonth);
  });
  document.getElementById('cal-jump-today').addEventListener('click', () => {
    const n = new Date();
    state.calYear = n.getFullYear();
    state.calMonth = n.getMonth();
    renderMonthCalendar(state.calYear, state.calMonth);
  });

  document.getElementById('year-prev').addEventListener('click', () => {
    state.almanacYear--;
    renderYearAlmanac(state.almanacYear);
  });
  document.getElementById('year-next').addEventListener('click', () => {
    state.almanacYear++;
    renderYearAlmanac(state.almanacYear);
  });
}

function renderMonthCalendar(year, month) {
  const heading = document.getElementById('cal-month-heading');
  heading.textContent = `${MONTH_NAMES[month]} ${year}`;
  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  const cal = getMonthCalendar(year, month);
  const todayKey = localInputDate(new Date());

  // Compute exact principal phase dates in this month so each badge lands on one exact day
  const exactPhaseMap = {};
  getYearMajorPhases(year)
    .filter((e) => e.month === month)
    .forEach((e) => {
      exactPhaseMap[e.day] =
        e.id === 'new' ? 'New' :
        e.id === 'full' ? 'Full' :
        e.id === 'first-quarter' ? '1st Qtr' : 'Last Qtr';
    });

  for (let i = 0; i < cal.firstDayWeekday; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day-empty';
    grid.appendChild(empty);
  }

  cal.days.forEach((item) => {
    const key = isoDateKey(item.date);
    const special = SPECIAL_EVENTS_2026[key];
    const isToday = key === todayKey;

    let badgeText = '';
    let badgeClass = '';
    if (special) {
      badgeText = special.badge;
      badgeClass = special.type;
    } else if (exactPhaseMap[item.day]) {
      badgeText = exactPhaseMap[item.day];
    }

    const cell = document.createElement('button');
    cell.className = 'cal-day' + (isToday ? ' is-today' : '') + (special ? ' is-special' : '');

    const num = document.createElement('span');
    num.className = 'cal-day-num';
    num.textContent = item.day;

    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const eclipseVal = special && special.type === 'eclipse' ? 0.8 : 0;
    renderPhaseDisc(cv, item.state.elongation, {
      southernHemisphere: state.southernHemisphere,
      eclipse: eclipseVal,
    });

    const pct = document.createElement('span');
    pct.className = 'cal-day-pct';
    pct.textContent = `${Math.round(item.state.illuminationPct)}%`;

    cell.appendChild(num);
    if (badgeText) {
      const b = document.createElement('span');
      b.className = `cal-badge ${badgeClass}`;
      b.textContent = badgeText;
      cell.appendChild(b);
    }
    cell.appendChild(cv);
    cell.appendChild(pct);

    cell.addEventListener('click', () => openDateModal(item.date, item.state, special));
    grid.appendChild(cell);
  });
}

function renderYearAlmanac(year) {
  document.getElementById('year-heading').textContent = `${year} Lunar Almanac`;

  // Special Highlights Banner (2026 verified astronomical highlights)
  const banner = document.getElementById('year-events-banner');
  banner.innerHTML = '';
  if (year === 2026) {
    Object.entries(SPECIAL_EVENTS_2026).forEach(([dateKey, ev]) => {
      const chip = document.createElement('button');
      chip.className = `event-chip ${ev.type}`;
      chip.innerHTML = `
        <span class="ev-date">${dateKey}</span>
        <strong>${ev.label}</strong>
        <p>${ev.note}</p>
      `;
      chip.addEventListener('click', () => {
        const [y, m, d] = dateKey.split('-').map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
        openDateModal(dt, getLunarState(dt), ev);
      });
      banner.appendChild(chip);
    });
  } else {
    const info = document.createElement('div');
    info.className = 'event-chip';
    info.style.gridColumn = '1 / -1';
    info.innerHTML = `<span class="ev-date">Dynamic Ephemeris</span><strong>Viewing ${year}</strong><p>All principal New Moons, Quarters, Full Moons, and perigee supermoon candidates calculated live in your browser.</p>`;
    banner.appendChild(info);
  }

  const events = getYearMajorPhases(year);
  const grid = document.getElementById('year-grid');
  grid.innerHTML = '';

  for (let m = 0; m < 12; m++) {
    const monthEvents = events.filter((e) => e.month === m);
    const meta = FULL_MOON_NAMES[m];
    const card = document.createElement('button');
    card.className = 'year-month-card';
    card.style.textAlign = 'left';

    const rowsHtml = monthEvents
      .map((e) => {
        const flag = e.id === 'full' && e.isPerigee ? ' ★' : '';
        return `<div class="ym-phase-row"><span>${e.name}${flag}</span><strong>${MONTH_NAMES[m].slice(0, 3)} ${e.day} • ${e.zodiac.symbol}</strong></div>`;
      })
      .join('');

    card.innerHTML = `
      <div class="ym-head">
        <h4>${MONTH_NAMES[m]}</h4>
        <span>${meta.name}</span>
      </div>
      <div class="ym-phases">${rowsHtml}</div>
      <p class="ym-lore">${meta.lore}</p>
    `;

    card.addEventListener('click', () => {
      state.calYear = year;
      state.calMonth = m;
      renderMonthCalendar(year, m);
      document.querySelector('[data-cal-tab="month"]').click();
      document.getElementById('calendar-journey').scrollIntoView({ behavior: 'smooth' });
    });

    grid.appendChild(card);
  }
}

// ==================== HISTORY TIMELINE ====================
function setupHistoryTimeline() {
  const tl = document.getElementById('history-timeline');
  if (!tl) return;
  tl.innerHTML = '';

  HISTORY_TIMELINE.forEach((chapter, idx) => {
    const item = document.createElement('article');
    item.className = 'timeline-item reveal' + (idx === 0 ? ' expanded' : '');
    item.innerHTML = `
      <div class="tl-top">
        <span class="tl-era">${chapter.era}</span>
        <span class="tl-tag">${chapter.tag}</span>
      </div>
      <h3>${chapter.title}</h3>
      <p class="tl-sub">${chapter.subtitle}</p>
      <p class="tl-summary">${chapter.summary}</p>
      <div class="tl-expand">
        <p>${chapter.details}</p>
        <span class="tl-metric">✦ ${chapter.metric}</span>
      </div>
      <span class="tl-hint">Click to expand full cosmic chapter ▾</span>
    `;
    item.addEventListener('click', () => {
      const wasOpen = item.classList.contains('expanded');
      document.querySelectorAll('.timeline-item').forEach((x) => x.classList.remove('expanded'));
      if (!wasOpen) item.classList.add('expanded');
    });
    tl.appendChild(item);
  });
}

function setupSelenophileFacts() {
  const grid = document.getElementById('selenophile-facts-grid');
  if (!grid) return;
  grid.innerHTML = SELENOPHILE_FACTS.map(
    (f) => `
    <div class="fact-box">
      <span class="f-label">${f.label}</span>
      <strong class="f-val">${f.value}</strong>
      <span class="f-det">${f.detail}</span>
    </div>`
  ).join('');
}

// ==================== POP-UP MODAL ====================
function setupModal() {
  const modal = document.getElementById('detail-modal');
  const closeBtn = document.getElementById('modal-close');
  const loadBtn = document.getElementById('modal-load-in-observatory');

  const close = () => { modal.hidden = true; };
  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });

  loadBtn.addEventListener('click', () => {
    if (state.modalDate) {
      state.baseDate = new Date(state.modalDate.getTime());
      state.activeDate = new Date(state.modalDate.getTime());
      document.getElementById('date-picker').value = localInputDate(state.activeDate);
      document.getElementById('phase-scrubber').value = '0';
      renderSVSObservatory();
    }
    close();
    document.getElementById('current-phase').scrollIntoView({ behavior: 'smooth' });
  });
}

function openPhaseModal(phase) {
  const modal = document.getElementById('detail-modal');
  const cv = document.getElementById('modal-moon-canvas');
  renderPhaseDisc(cv, phase.elongation, { southernHemisphere: state.southernHemisphere });

  document.getElementById('modal-eyebrow').textContent = 'Lunar Phase Guide';
  document.getElementById('modal-title').textContent = phase.name;
  document.getElementById('modal-badge').textContent = phase.ageRange;
  document.getElementById('modal-desc').textContent = phase.description;
  document.getElementById('modal-stats').innerHTML = `
    <div class="modal-stat"><span>Illumination</span><strong>${phase.illumination}</strong></div>
    <div class="modal-stat"><span>Elongation Angle</span><strong>${phase.elongation}°</strong></div>
    <div class="modal-stat"><span>Cycle Window</span><strong>${phase.ageRange}</strong></div>
    <div class="modal-stat"><span>Mood</span><strong>${phase.tagline}</strong></div>
  `;
  document.getElementById('modal-tip').textContent = `Selenophile Tip: ${phase.selenophileNote}`;
  document.getElementById('modal-load-in-observatory').hidden = true;
  state.modalDate = null;
  modal.hidden = false;
}

function openDateModal(date, st, special) {
  const modal = document.getElementById('detail-modal');
  const cv = document.getElementById('modal-moon-canvas');
  const isEclipse = special && special.type === 'eclipse';
  renderPhaseDisc(cv, st.elongation, {
    southernHemisphere: state.southernHemisphere,
    eclipse: isEclipse ? 0.88 : 0,
  });

  const guide = EIGHT_PHASES_GUIDE.find((p) => p.id === st.phaseId) || EIGHT_PHASES_GUIDE[0];
  document.getElementById('modal-eyebrow').textContent = formatShortDate(date);
  document.getElementById('modal-title').textContent = special ? special.label : st.phaseName;
  document.getElementById('modal-badge').textContent = special ? special.badge : `${st.illuminationPct.toFixed(1)}% Illuminated`;
  document.getElementById('modal-desc').textContent = special
    ? `${special.note} ${guide.description}`
    : guide.description;
  document.getElementById('modal-stats').innerHTML = `
    <div class="modal-stat"><span>Illumination</span><strong>${st.illuminationPct.toFixed(1)}%</strong></div>
    <div class="modal-stat"><span>Lunar Age</span><strong>${st.ageDays.toFixed(1)} days</strong></div>
    <div class="modal-stat"><span>Distance</span><strong>${Math.round(st.distanceKm).toLocaleString()} km</strong></div>
    <div class="modal-stat"><span>Zodiac</span><strong>${st.zodiac.symbol} ${st.zodiac.name}</strong></div>
  `;
  document.getElementById('modal-tip').textContent = `Observing Note: ${guide.selenophileNote}`;
  const btn = document.getElementById('modal-load-in-observatory');
  btn.hidden = false;
  btn.textContent = 'Inspect This Night in Live Telemetry';
  state.modalDate = new Date(date.getTime());
  modal.hidden = false;
}

function openLandmarkModal(lm) {
  const modal = document.getElementById('detail-modal');
  const cv = document.getElementById('modal-moon-canvas');
  renderPhaseDisc(cv, 180, { southernHemisphere: state.southernHemisphere });

  document.getElementById('modal-eyebrow').textContent = lm.type === 'apollo' ? 'Apollo Landing Site' : 'Lunar Surface Feature';
  document.getElementById('modal-title').textContent = lm.name;
  document.getElementById('modal-badge').textContent = lm.year;
  document.getElementById('modal-desc').textContent = lm.note;
  document.getElementById('modal-stats').innerHTML = `
    <div class="modal-stat"><span>Classification</span><strong>${lm.type.toUpperCase()}</strong></div>
    <div class="modal-stat"><span>Era / Mission</span><strong>${lm.year}</strong></div>
  `;
  document.getElementById('modal-tip').textContent = 'Tip: Toggle "Apollo & Craters" inside the live observatory to explore other famous near-side features.';
  document.getElementById('modal-load-in-observatory').hidden = true;
  state.modalDate = null;
  modal.hidden = false;
}
