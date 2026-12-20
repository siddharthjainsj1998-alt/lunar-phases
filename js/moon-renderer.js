/**
 * SELENE — Photorealistic Lunar Sphere & Phase Renderer
 * Uses authentic NASA LRO mosaics (`lroc_color_1k.jpg` and `moon-full-nasa.jpg`)
 * with true spherical normals, Lommel-Seeliger lunar dust reflectance,
 * realistic Earthshine on the unlit limb, optical libration, optional
 * Northern/Southern hemisphere inversion, and Blood Moon eclipse tinting.
 */

const DEG2RAD = Math.PI / 180;

const assets = {
  nearside: { img: null, pixels: null, w: 0, h: 0, ready: false },
  equirect: { img: null, pixels: null, w: 0, h: 0, ready: false },
  promise: null,
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function extractPixels(img, maxW) {
  const scale = maxW ? Math.min(1, maxW / img.width) : 1;
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  return { pixels: ctx.getImageData(0, 0, w, h).data, w, h };
}

export function loadMoonTextures() {
  if (assets.promise) return assets.promise;
  assets.promise = Promise.all([
    loadImage('assets/moon-full-nasa.jpg').then((img) => {
      assets.nearside.img = img;
      const ext = extractPixels(img, 640);
      assets.nearside.pixels = ext.pixels;
      assets.nearside.w = ext.w;
      assets.nearside.h = ext.h;
      assets.nearside.ready = true;
    }),
    loadImage('assets/lroc_color_1k.jpg').then((img) => {
      assets.equirect.img = img;
      const ext = extractPixels(img, 1024);
      assets.equirect.pixels = ext.pixels;
      assets.equirect.w = ext.w;
      assets.equirect.h = ext.h;
      assets.equirect.ready = true;
    }),
  ]).catch((err) => {
    console.warn('Texture load issue:', err);
  });
  return assets.promise;
}

/**
 * Sample bilinear-filtered RGB from an equirectangular texture pixel buffer.
 */
function sampleEquirect(src, lonRad, latRad) {
  const { pixels, w, h } = src;
  // Center of lroc_color_1k.jpg is 0° longitude (Sub-Earth point, Near Side)
  let u = (lonRad / (2 * Math.PI) + 0.5) * w;
  let v = (0.5 - latRad / Math.PI) * h;

  u = ((u % w) + w) % w;
  v = Math.max(0, Math.min(h - 1.001, v));

  const x0 = Math.floor(u);
  const y0 = Math.floor(v);
  const x1 = (x0 + 1) % w;
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = u - x0;
  const fy = v - y0;

  const i00 = (y0 * w + x0) * 4;
  const i10 = (y0 * w + x1) * 4;
  const i01 = (y1 * w + x0) * 4;
  const i11 = (y1 * w + x1) * 4;

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  return [
    pixels[i00] * w00 + pixels[i10] * w10 + pixels[i01] * w01 + pixels[i11] * w11,
    pixels[i00 + 1] * w00 + pixels[i10 + 1] * w10 + pixels[i01 + 1] * w01 + pixels[i11 + 1] * w11,
    pixels[i00 + 2] * w00 + pixels[i10 + 2] * w10 + pixels[i01 + 2] * w01 + pixels[i11 + 2] * w11,
  ];
}

/**
 * Compute realistic lunar lighting intensity for a pixel normal (nx, ny, nz)
 * lit by sun vector (sx, sy, sz).
 * Uses a blend of Lommel-Seeliger + Lambert reflectance so the Moon reads as
 * powdery silicate regolith (flatter near Full, crisp relief along the terminator).
 */
function lunarShade(dot, nz) {
  if (dot <= 0) return 0;
  const mu0 = dot;
  const mu = Math.max(0.05, nz);
  // Lommel-Seeliger term (powdery planetary regolith) + mild Lambert curve
  const ls = (mu0 / (mu0 + mu)) * 1.92;
  const lamb = mu0;
  let shade = ls * 0.65 + lamb * 0.48;
  // Soft terminator micro-contrast
  const edge = Math.min(1, dot * 9.5);
  shade *= 0.25 + 0.75 * edge;
  return Math.min(1.18, shade);
}

/**
 * Render an interactive high-detail 3D lunar sphere onto a canvas using NASA's
 * global equirectangular LRO texture. Supports full 360° user rotation!
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} opts
 *   - elongationDeg: 0..360 (0=New, 90=1Q, 180=Full, 270=3Q)
 *   - rotLonDeg: camera view longitude offset (0 = Near Side, 180 = Far Side)
 *   - rotLatDeg: camera view latitude offset (libration/tilt)
 *   - southernHemisphere: boolean (flips Moon view upside-down like from Southern Hemisphere)
 *   - eclipse: number 0..1 (0 = normal, 1 = deep Blood Moon total lunar eclipse)
 *   - earthshine: number 0..1 (strength of subtle bluish glow on night side)
 */
export function renderInteractiveMoon(canvas, opts = {}) {
  const {
    elongationDeg = 180,
    rotLonDeg = 0,
    rotLatDeg = 0,
    southernHemisphere = false,
    eclipse = 0,
    earthshine = 0.14,
  } = opts;

  const size = Math.min(canvas.width, canvas.height);
  const ctx = canvas.getContext('2d');
  if (!assets.equirect.ready) return;

  const imgData = ctx.createImageData(canvas.width, canvas.height);
  const out = imgData.data;
  const cx = canvas.width * 0.5;
  const cy = canvas.height * 0.5;
  const r = size * 0.46;
  const rInv = 1 / r;

  // Sun direction in camera space:
  // Elongation 0 (New): Sun behind Moon (0, 0, -1)
  // Elongation 90 (First Quarter): Sun from right (+1, 0, 0) in Northern Hemisphere
  // Elongation 180 (Full): Sun behind observer (0, 0, +1)
  // Elongation 270 (Last Quarter): Sun from left (-1, 0, 0)
  const eRad = elongationDeg * DEG2RAD;
  const sx = Math.sin(eRad);
  const sy = -0.025 * Math.cos(eRad); // subtle axial slant
  const sz = -Math.cos(eRad);

  const yaw = rotLonDeg * DEG2RAD;
  const pitch = rotLatDeg * DEG2RAD;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const hemiFlip = southernHemisphere ? -1 : 1;

  for (let py = 0; py < canvas.height; py++) {
    const nyRaw = (py - cy) * rInv;
    const ny2 = nyRaw * nyRaw;
    if (ny2 > 1.04) continue;

    for (let px = 0; px < canvas.width; px++) {
      const nxRaw = (px - cx) * rInv;
      const dist2 = nxRaw * nxRaw + ny2;
      if (dist2 > 1.02) continue;

      // Soft anti-aliased silhouette edge
      const dist = Math.sqrt(dist2);
      const alphaEdge = dist <= 0.992 ? 1 : Math.max(0, 1 - (dist - 0.992) / 0.015);
      if (alphaEdge <= 0) continue;

      const nx = nxRaw * hemiFlip;
      const ny = nyRaw * hemiFlip;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, dist2)));

      // Rotate normal by camera pitch (X axis) then yaw (Y axis) to get selenographic coord
      const ry = ny * cosP - nz * sinP;
      const rz0 = ny * sinP + nz * cosP;
      const rx = nx * cosY + rz0 * sinY;
      const rz = -nx * sinY + rz0 * cosY;

      const lat = Math.asin(Math.max(-1, Math.min(1, -ry)));
      const lon = Math.atan2(rx, rz);

      const [tr, tg, tb] = sampleEquirect(assets.equirect, lon, lat);

      // Compute dot product with sun light vector in view-aligned moon frame
      // (Sun stays attached to sky relative to Earth, so rotating viewer spins the Moon while Sun shines from phase angle)
      const dot = nxRaw * sx + nyRaw * sy + nz * sz;
      const lit = lunarShade(dot, nz);

      // Subtle earthshine stronger near crescent phases
      const esMask = Math.max(0, 1 - dot * 3.5);
      const esFactor = earthshine * esMask * (0.45 + 0.55 * (1 - Math.abs(sz * 0.5 + 0.5) * 0.6));

      // Limb softening so edge feels authentically photographic
      const limb = Math.pow(nz, 0.12);

      let rr = (tr * lit * 1.04 + tr * esFactor * 0.62 + 12 * esFactor) * limb;
      let gg = (tg * lit * 1.01 + tg * esFactor * 0.78 + 20 * esFactor) * limb;
      let bb = (tb * lit * 0.96 + tb * esFactor * 1.08 + 38 * esFactor) * limb;

      // Blood Moon / Total Lunar Eclipse copper-crimson Rayleigh glow
      if (eclipse > 0) {
        const lum = 0.299 * tr + 0.587 * tg + 0.114 * tb;
        const ecR = lum * 1.18 + 26;
        const ecG = lum * 0.36;
        const ecB = lum * 0.17;
        const mix = eclipse * (0.35 + 0.65 * Math.min(1, nz * 1.15));
        // Slight brighter rim like real Earth's atmosphere ring
        const rimGlow = Math.pow(1 - nz, 2.5) * 0.35 * eclipse;
        rr = rr * (1 - mix) + (ecR + rimGlow * 140) * mix;
        gg = gg * (1 - mix) + (ecG + rimGlow * 48) * mix;
        bb = bb * (1 - mix) + (ecB + rimGlow * 22) * mix;
      }

      const idx = (py * canvas.width + px) * 4;
      out[idx] = Math.max(0, Math.min(255, rr));
      out[idx + 1] = Math.max(0, Math.min(255, gg));
      out[idx + 2] = Math.max(0, Math.min(255, bb));
      out[idx + 3] = Math.round(alphaEdge * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Fast high-realism phase renderer using the authentic NASA Full Moon Near Side photograph
 * (`moon-full-nasa.jpg`) masked with an exact 3D spherical terminator + subtle earthshine.
 * Great for the arched 8-phase strip, calendar cells, orbit "As Seen From Earth" icons, and modals.
 */
export function renderPhaseDisc(canvas, elongationDeg, opts = {}) {
  const {
    southernHemisphere = false,
    eclipse = 0,
    earthshine = 0.15,
    dimUnlit = true,
  } = opts;

  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  if (!assets.nearside.ready) {
    // Graceful minimalist fallback while texture finishes loading
    ctx.fillStyle = '#181426';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.45, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const src = assets.nearside;
  const imgData = ctx.createImageData(w, h);
  const out = imgData.data;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.46;
  const rInv = 1 / r;

  const eRad = elongationDeg * DEG2RAD;
  const sx = Math.sin(eRad);
  const sy = -0.02 * Math.cos(eRad);
  const sz = -Math.cos(eRad);
  const hemi = southernHemisphere ? -1 : 1;

  for (let py = 0; py < h; py++) {
    const ny = (py - cy) * rInv;
    const ny2 = ny * ny;
    if (ny2 > 1.03) continue;

    for (let px = 0; px < w; px++) {
      const nx = (px - cx) * rInv;
      const dist2 = nx * nx + ny2;
      if (dist2 > 1.02) continue;

      const dist = Math.sqrt(dist2);
      const alpha = dist <= 0.985 ? 1 : Math.max(0, 1 - (dist - 0.985) / 0.025);
      if (alpha <= 0) continue;

      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, dist2)));

      // Map directly to NASA moon-full-nasa.jpg (centered circular mosaic)
      const u = Math.max(0, Math.min(src.w - 1, Math.round((0.5 + nx * hemi * 0.492) * src.w)));
      const v = Math.max(0, Math.min(src.h - 1, Math.round((0.5 + ny * hemi * 0.492) * src.h)));
      const si = (v * src.w + u) * 4;
      const tr = src.pixels[si];
      const tg = src.pixels[si + 1];
      const tb = src.pixels[si + 2];

      const dot = nx * sx + ny * sy + nz * sz;
      let lit = 0;
      if (dot > 0) {
        const edge = Math.min(1, dot * 12.0);
        const flatLift = 0.72 + 0.34 * Math.pow(dot, 0.45);
        lit = flatLift * edge;
      }

      const es = dimUnlit ? earthshine * (0.65 + 0.35 * (1 - nz)) : 0;

      let rr = tr * lit * 1.02 + tr * es * 0.55 + 10 * es;
      let gg = tg * lit * 1.0 + tg * es * 0.72 + 16 * es;
      let bb = tb * lit * 0.97 + tb * es * 1.05 + 34 * es;

      if (eclipse > 0) {
        const lum = 0.299 * tr + 0.587 * tg + 0.114 * tb;
        rr = rr * (1 - eclipse) + (lum * 1.15 + 30) * eclipse;
        gg = gg * (1 - eclipse) + (lum * 0.32) * eclipse;
        bb = bb * (1 - eclipse) + (lum * 0.16) * eclipse;
      }

      const oi = (py * w + px) * 4;
      out[oi] = Math.max(0, Math.min(255, rr));
      out[oi + 1] = Math.max(0, Math.min(255, gg));
      out[oi + 2] = Math.max(0, Math.min(255, bb));
      out[oi + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}
