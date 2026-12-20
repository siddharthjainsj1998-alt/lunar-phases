/**
 * SELENE — Atmospheric Deep-Space Universe Canvas Background
 * Recreates the obsidian-amethyst nebula, drifting stardust, twinkling stars,
 * subtle shooting stars, and delicate mystical depth inspired by the user's reference design.
 */

export function initUniverseBackground(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  let stars = [];
  let meteors = [];
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let lastMeteorTime = performance.now();

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function buildStars() {
    const count = Math.min(340, Math.floor((w * h) / 4200));
    stars = [];
    for (let i = 0; i < count; i++) {
      const tintPick = Math.random();
      let color = '240, 238, 255'; // cool starlight white
      if (tintPick > 0.85) color = '196, 172, 255'; // soft lavender star
      else if (tintPick > 0.72) color = '173, 206, 255'; // faint blue giant
      else if (tintPick > 0.65) color = '255, 224, 186'; // warm amber dwarf

      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.08 ? 1.5 + Math.random() * 0.9 : 0.4 + Math.random() * 0.95,
        baseAlpha: 0.18 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.4,
        color,
        drift: 0.004 + Math.random() * 0.012,
      });
    }
  }

  function spawnMeteor() {
    const startX = Math.random() * w * 0.85 + w * 0.1;
    const startY = Math.random() * h * 0.35;
    const angle = Math.PI * (0.18 + Math.random() * 0.15);
    const speed = 7 + Math.random() * 5;
    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 45 + Math.random() * 25,
      len: 75 + Math.random() * 70,
    });
  }

  function drawNebulae(t) {
    // Deep obsidian base
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#07040e');
    base.addColorStop(0.5, '#0b0617');
    base.addColorStop(1, '#05030b');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Subtle drifting amethyst / indigo nebula clouds matching reference graphic design
    const drift1 = Math.sin(t * 0.00018) * 30;
    const drift2 = Math.cos(t * 0.00014) * 35;

    const clouds = [
      { x: w * 0.24 + drift1, y: h * 0.28, r: Math.max(w, h) * 0.46, c1: 'rgba(82, 42, 138, 0.20)', c2: 'rgba(42, 20, 78, 0)' },
      { x: w * 0.78 - drift2, y: h * 0.38, r: Math.max(w, h) * 0.44, c1: 'rgba(56, 36, 118, 0.17)', c2: 'rgba(20, 14, 52, 0)' },
      { x: w * 0.52 + drift2 * 0.7, y: h * 0.78, r: Math.max(w, h) * 0.48, c1: 'rgba(98, 48, 132, 0.13)', c2: 'rgba(20, 12, 40, 0)' },
      { x: w * 0.12, y: h * 0.85, r: Math.max(w, h) * 0.34, c1: 'rgba(32, 48, 108, 0.12)', c2: 'rgba(10, 14, 34, 0)' },
    ];

    for (const cl of clouds) {
      const g = ctx.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, cl.r);
      g.addColorStop(0, cl.c1);
      g.addColorStop(0.55, cl.c1.replace(/[\d.]+\)$/, '0.05)'));
      g.addColorStop(1, cl.c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function frame(now) {
    drawNebulae(now);

    const scrollShift = (window.scrollY || 0) * 0.06;

    // Stars
    for (const s of stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(now * 0.001 * s.speed + s.phase);
      const alpha = s.baseAlpha * twinkle;
      const py = ((s.y - scrollShift * (s.r * 0.9)) % h + h) % h;

      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
      ctx.arc(s.x, py, s.r, 0, Math.PI * 2);
      ctx.fill();

      // Tiny soft halo on brightest stars
      if (s.r > 1.45) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.color}, ${(alpha * 0.18).toFixed(3)})`;
        ctx.arc(s.x, py, s.r * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Occasional faint shooting star (every ~7–12 seconds)
    if (now - lastMeteorTime > 8500 && Math.random() < 0.02) {
      spawnMeteor();
      lastMeteorTime = now;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life++;
      const p = m.life / m.maxLife;
      const alpha = Math.sin(p * Math.PI) * 0.72;

      const tailX = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.len;
      const tailY = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.len;

      const mg = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      mg.addColorStop(0, `rgba(244, 236, 255, ${alpha})`);
      mg.addColorStop(0.35, `rgba(179, 146, 255, ${alpha * 0.45})`);
      mg.addColorStop(1, 'rgba(130, 90, 220, 0)');

      ctx.strokeStyle = mg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      if (m.life >= m.maxLife) meteors.splice(i, 1);
    }

    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}
