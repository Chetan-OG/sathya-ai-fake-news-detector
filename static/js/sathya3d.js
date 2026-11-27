/**
 * SATHYA AI - 3D Holographic Truth Core & Arrival Engine
 * Pure 60fps HTML5 Canvas 3D Geometry + Perspective Projection + Interactive Physics
 * Zero external dependencies — guaranteed instant load & smooth HiDPI rendering.
 */

(function () {
  "use strict";

  const PHI = (1 + Math.sqrt(5)) / 2;

  // Build normalized Icosahedron (Inner Truth Crystal Core)
  function createIcosahedron(radius) {
    const rawVerts = [
      [-1,  PHI,  0], [ 1,  PHI,  0], [-1, -PHI,  0], [ 1, -PHI,  0],
      [ 0, -1,  PHI], [ 0,  1,  PHI], [ 0, -1, -PHI], [ 0,  1, -PHI],
      [ PHI,  0, -1], [ PHI,  0,  1], [-PHI,  0, -1], [-PHI,  0,  1]
    ];
    const vertices = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: (x / len) * radius, y: (y / len) * radius, z: (z / len) * radius };
    });

    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    const edgeSet = new Set();
    const edges = [];
    faces.forEach(([a, b, c]) => {
      [[a, b], [b, c], [c, a]].forEach(([u, v]) => {
        const key = u < v ? `${u}-${v}` : `${v}-${u}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([u, v]);
        }
      });
    });

    return { vertices, faces, edges };
  }

  // Build Octahedron (Outer Shield Lattice)
  function createOctahedron(radius) {
    const vertices = [
      { x:  radius, y: 0, z: 0 },
      { x: -radius, y: 0, z: 0 },
      { x: 0, y:  radius, z: 0 },
      { x: 0, y: -radius, z: 0 },
      { x: 0, y: 0, z:  radius },
      { x: 0, y: 0, z: -radius }
    ];
    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];
    const faces = [
      [2, 4, 0], [2, 0, 5], [2, 5, 1], [2, 1, 4],
      [3, 0, 4], [3, 5, 0], [3, 1, 5], [3, 4, 1]
    ];
    return { vertices, edges, faces };
  }

  // Build 3D Orbital Ring Points
  function createRing(radius, segments, tiltX, tiltY, tiltZ) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      let p = { x: Math.cos(a) * radius, y: 0, z: Math.sin(a) * radius };
      p = rotatePoint(p, tiltX, tiltY, tiltZ);
      pts.push(p);
    }
    return pts;
  }

  function rotatePoint(p, rx, ry, rz) {
    let { x, y, z } = p;
    // Rotate X
    const cy = Math.cos(rx), sy = Math.sin(rx);
    let y1 = y * cy - z * sy;
    let z1 = y * sy + z * cy;
    y = y1; z = z1;

    // Rotate Y
    const cx = Math.cos(ry), sx = Math.sin(ry);
    let x1 = x * cx + z * sx;
    let z2 = -x * sx + z * cx;
    x = x1; z = z2;

    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    let x2 = x * cz - y * sz;
    let y2 = x * sz + y * cz;
    return { x: x2, y: y2, z: z };
  }

  function subVec(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  }

  function crossVec(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }

  function normVec(v) {
    const l = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / l, y: v.y / l, z: v.z / l };
  }

  class Sathya3DCore {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.mode = options.mode || "hero"; // "splash" | "hero"
      this.size = options.size || (this.mode === "splash" ? 380 : 170);
      this.coreRadius = options.coreRadius || (this.mode === "splash" ? 86 : 42);
      this.shieldRadius = this.coreRadius * 1.48;
      this.ringRadius = this.coreRadius * 1.95;

      this.ico = createIcosahedron(this.coreRadius);
      this.octa = createOctahedron(this.shieldRadius);
      this.rings = [
        { pts: createRing(this.ringRadius, 56, 0.55, 0.2, 0.35), color: "rgba(56, 226, 148, 0.55)", speed: 0.012 },
        { pts: createRing(this.ringRadius * 1.12, 56, -0.65, 0.4, -0.45), color: "rgba(250, 204, 21, 0.45)", speed: -0.009 },
        { pts: createRing(this.ringRadius * 0.92, 48, 1.15, -0.35, 0.1), color: "rgba(110, 231, 183, 0.4)", speed: 0.015 }
      ];

      this.satellites = [
        { label: "AI", angle: 0, ringIdx: 0, color: "#38e294" },
        { label: "NLP", angle: Math.PI, ringIdx: 0, color: "#86efac" },
        { label: "FACT", angle: 1.2, ringIdx: 1, color: "#fde047" },
        { label: "LIVE", angle: 4.3, ringIdx: 1, color: "#34d399" },
        { label: "25K", angle: 2.4, ringIdx: 2, color: "#a7f3d0" }
      ];

      this.particles = Array.from({ length: this.mode === "splash" ? 64 : 26 }, () => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = this.coreRadius * (1.7 + Math.random() * 1.5);
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.sin(phi) * Math.sin(theta),
          z: r * Math.cos(phi),
          size: 1.2 + Math.random() * 2.2,
          alpha: 0.35 + Math.random() * 0.65,
          gold: Math.random() > 0.78
        };
      });

      this.rotX = 0.35;
      this.rotY = 0.0;
      this.velX = 0.004;
      this.velY = 0.011;
      this.shieldRotY = 0;

      // Arrival state
      this.arrivalProgress = options.startArriving ? 0 : 1;
      this.pulseWave = 0;
      this.isAnalyzing = false;
      this.dragging = false;
      this.lastMouse = { x: 0, y: 0 };
      this.hoverTilt = { x: 0, y: 0 };

      this._running = true;
      this._rafId = null;

      this.resize();
      this.bindEvents();
      this.animate();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const w = rect.width || this.size;
      const h = rect.height || this.size;
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.pulseWave = 1.0;
        this.canvas.setPointerCapture?.(e.pointerId);
      });

      window.addEventListener("pointermove", (e) => {
        if (this.dragging) {
          const dx = e.clientX - this.lastMouse.x;
          const dy = e.clientY - this.lastMouse.y;
          this.velY = dx * 0.009;
          this.velX = dy * 0.009;
          this.rotY += dx * 0.012;
          this.rotX += dy * 0.012;
          this.lastMouse = { x: e.clientX, y: e.clientY };
        }
      });

      window.addEventListener("pointerup", () => {
        this.dragging = false;
      });

      this.canvas.addEventListener("mousemove", (e) => {
        if (!this.dragging) {
          const r = this.canvas.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          this.hoverTilt = { x: ny * 0.25, y: nx * 0.25 };
        }
      });

      this.canvas.addEventListener("mouseleave", () => {
        this.hoverTilt = { x: 0, y: 0 };
      });
    }

    triggerArrival() {
      this.arrivalProgress = 0;
      this.pulseWave = 1.0;
      this.velY = 0.065;
      this.velX = 0.025;
    }

    setAnalyzing(active) {
      this.isAnalyzing = !!active;
      if (active) this.pulseWave = 1.0;
    }

    project(p, camDist, cx, cy, scaleMult = 1) {
      const fov = 420;
      const zAdj = p.z + camDist;
      const factor = fov / Math.max(40, zAdj);
      return {
        x: cx + p.x * factor * scaleMult,
        y: cy + p.y * factor * scaleMult,
        z: p.z,
        scale: factor * scaleMult
      };
    }

    animate() {
      if (!this._running) return;
      this.draw();
      this._rafId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
      this._running = false;
      if (this._rafId) cancelAnimationFrame(this._rafId);
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);

      // Update arrival curve
      if (this.arrivalProgress < 1) {
        this.arrivalProgress = Math.min(1, this.arrivalProgress + 0.018);
      }
      const easeOut = 1 - Math.pow(1 - this.arrivalProgress, 4);
      const scaleMult = 0.22 + 0.78 * easeOut;
      const camZ = 420 + (1 - easeOut) * 680;

      // Update rotation physics
      const baseSpin = this.isAnalyzing ? 0.036 : 0.01;
      if (!this.dragging) {
        this.velY += (baseSpin - this.velY) * 0.04;
        this.velX += (0.0035 - this.velX) * 0.04;
        this.rotY += this.velY;
        this.rotX += this.velX;
      }
      this.shieldRotY -= baseSpin * 0.75;

      const rx = this.rotX + this.hoverTilt.x;
      const ry = this.rotY + this.hoverTilt.y;
      const cx = w / 2;
      const cy = h / 2;

      // Ambient radial aura
      const auraR = this.coreRadius * 2.25 * scaleMult;
      const auraGrad = ctx.createRadialGradient(cx, cy, auraR * 0.08, cx, cy, auraR);
      if (this.isAnalyzing) {
        auraGrad.addColorStop(0, "rgba(250, 204, 21, 0.35)");
        auraGrad.addColorStop(0.45, "rgba(50, 181, 120, 0.22)");
        auraGrad.addColorStop(1, "rgba(5, 143, 109, 0)");
      } else {
        auraGrad.addColorStop(0, "rgba(56, 226, 148, 0.28)");
        auraGrad.addColorStop(0.5, "rgba(5, 143, 109, 0.14)");
        auraGrad.addColorStop(1, "rgba(5, 143, 109, 0)");
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Pulse Shockwave Ring
      if (this.pulseWave > 0.01) {
        const waveR = this.coreRadius * (1.2 + (1 - this.pulseWave) * 2.1) * scaleMult;
        ctx.strokeStyle = `rgba(134, 239, 172, ${this.pulseWave * 0.65})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.stroke();
        this.pulseWave *= 0.94;
      }

      // 1. Background Star / Truth Particles
      this.particles.forEach((pt) => {
        const rp = rotatePoint(pt, rx * 0.4, ry * 0.55, 0);
        const pp = this.project(rp, camZ, cx, cy, scaleMult);
        if (pp.z < -this.coreRadius * 0.3) return;
        const alpha = pt.alpha * easeOut * Math.min(1, Math.max(0.25, (pp.z + 180) / 300));
        ctx.fillStyle = pt.gold
          ? `rgba(253, 224, 71, ${alpha})`
          : `rgba(110, 231, 183, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, pt.size * pp.scale * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Outer Gyroscopic Telemetry Rings
      this.rings.forEach((ring, idx) => {
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = this.mode === "splash" ? 1.6 : 1.15;
        ctx.beginPath();
        ring.pts.forEach((p, i) => {
          const rp = rotatePoint(p, rx * 0.55 + idx * 0.12, ry + this.shieldRotY * 0.3, 0);
          const pp = this.project(rp, camZ, cx, cy, scaleMult);
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.closePath();
        ctx.stroke();
      });

      // 3. Outer Counter-Rotating Shield Lattice (Octahedron)
      const octaTrans = this.octa.vertices.map((v) => rotatePoint(v, -rx * 0.6, this.shieldRotY, 0.25));
      const octaProj = octaTrans.map((v) => this.project(v, camZ, cx, cy, scaleMult));

      ctx.lineWidth = this.mode === "splash" ? 1.4 : 1.0;
      this.octa.edges.forEach(([i, j]) => {
        const a = octaProj[i], b = octaProj[j];
        const depthAlpha = Math.max(0.18, Math.min(0.65, 0.42 + (a.z + b.z) / (this.shieldRadius * 4)));
        ctx.strokeStyle = `rgba(167, 243, 208, ${depthAlpha * easeOut})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Shield vertex beacons
      octaProj.forEach((v) => {
        ctx.fillStyle = `rgba(253, 224, 71, ${0.8 * easeOut})`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, this.mode === "splash" ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Inner 3D Icosahedron Truth Core (Depth-sorted glowing crystal facets)
      const icoTrans = this.ico.vertices.map((v) => rotatePoint(v, rx, ry, 0.15));
      const icoProj = icoTrans.map((v) => this.project(v, camZ, cx, cy, scaleMult));
      const lightDir = normVec({ x: 0.45, y: -0.65, z: 0.8 });

      const sortedFaces = this.ico.faces.map((f) => {
        const v0 = icoTrans[f[0]], v1 = icoTrans[f[1]], v2 = icoTrans[f[2]];
        const avgZ = (v0.z + v1.z + v2.z) / 3;
        const normal = normVec(crossVec(subVec(v1, v0), subVec(v2, v0)));
        const lightDot = normal.x * lightDir.x + normal.y * lightDir.y + normal.z * lightDir.z;
        return { f, avgZ, lightDot, normalZ: normal.z };
      }).sort((a, b) => a.avgZ - b.avgZ);

      sortedFaces.forEach(({ f, lightDot, normalZ }) => {
        const p0 = icoProj[f[0]], p1 = icoProj[f[1]], p2 = icoProj[f[2]];
        const intensity = Math.max(0.15, Math.min(1.0, (lightDot + 1) * 0.5));
        const frontFace = normalZ > -0.15;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();

        if (this.isAnalyzing) {
          ctx.fillStyle = frontFace
            ? `rgba(${Math.round(45 + intensity * 160)}, ${Math.round(180 + intensity * 55)}, ${Math.round(90 + intensity * 40)}, ${0.55 * easeOut})`
            : `rgba(6, 78, 59, ${0.28 * easeOut})`;
        } else {
          ctx.fillStyle = frontFace
            ? `rgba(${Math.round(10 + intensity * 46)}, ${Math.round(135 + intensity * 95)}, ${Math.round(95 + intensity * 65)}, ${0.52 * easeOut})`
            : `rgba(5, 65, 48, ${0.24 * easeOut})`;
        }
        ctx.fill();

        ctx.strokeStyle = frontFace
          ? `rgba(134, 239, 172, ${(0.45 + intensity * 0.5) * easeOut})`
          : `rgba(50, 181, 120, ${0.22 * easeOut})`;
        ctx.lineWidth = frontFace ? (this.mode === "splash" ? 1.5 : 1.05) : 0.6;
        ctx.stroke();
      });

      // Core inner luminous nucleus
      const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, this.coreRadius * 0.55 * scaleMult);
      coreGlow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
      coreGlow.addColorStop(0.35, "rgba(134, 239, 172, 0.55)");
      coreGlow.addColorStop(1, "rgba(5, 143, 109, 0)");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, this.coreRadius * 0.55 * scaleMult, 0, Math.PI * 2);
      ctx.fill();

      // 5. Orbiting Telemetry Satellites (in Splash & Hero modes)
      this.satellites.forEach((sat) => {
        const ring = this.rings[sat.ringIdx];
        sat.angle += ring.speed * (this.isAnalyzing ? 2.4 : 1);
        const ptIdx = Math.floor(((sat.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2) * ring.pts.length);
        const rawPt = ring.pts[ptIdx % ring.pts.length];
        const rp = rotatePoint(rawPt, rx * 0.55 + sat.ringIdx * 0.12, ry + this.shieldRotY * 0.3, 0);
        const pp = this.project(rp, camZ, cx, cy, scaleMult);

        if (pp.z > -this.ringRadius * 0.8) {
          ctx.fillStyle = sat.color;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y, (this.mode === "splash" ? 4.2 : 2.6) * pp.scale, 0, Math.PI * 2);
          ctx.fill();

          if (this.mode === "splash" && easeOut > 0.6) {
            ctx.font = `700 ${Math.round(10 * pp.scale)}px "Plus Jakarta Sans", sans-serif`;
            ctx.fillStyle = `rgba(255, 255, 255, ${0.88 * easeOut})`;
            ctx.fillText(sat.label, pp.x + 8 * pp.scale, pp.y + 3 * pp.scale);
          }
        }
      });
    }
  }

  // ===========================================================================
  // GLOBAL INITIALIZATION & ARRIVAL ORCHESTRATION
  // ===========================================================================
  let splashCore = null;
  let heroCore = null;
  let splashTimer = null;

  function dismissSplash() {
    const splashEl = document.getElementById("sathya3dSplash");
    if (!splashEl || splashEl.classList.contains("dismissed")) return;

    splashEl.classList.add("dismissed");
    if (splashTimer) {
      clearTimeout(splashTimer);
      splashTimer = null;
    }

    // Trigger landing pulse on the docked Hero 3D structure
    if (heroCore) {
      heroCore.triggerArrival();
    }

    setTimeout(() => {
      splashEl.style.display = "none";
    }, 650);
  }

  function showSplashArrival() {
    const splashEl = document.getElementById("sathya3dSplash");
    const splashCanvas = document.getElementById("sathya3dSplashCanvas");
    if (!splashEl || !splashCanvas) return;

    splashEl.style.display = "flex";
    // Trigger reflow before removing dismissed class
    void splashEl.offsetWidth;
    splashEl.classList.remove("dismissed");

    if (!splashCore) {
      splashCore = new Sathya3DCore(splashCanvas, {
        mode: "splash",
        size: 380,
        coreRadius: 72,
        startArriving: true
      });
    } else {
      splashCore.resize();
      splashCore.triggerArrival();
    }

    if (splashTimer) clearTimeout(splashTimer);
    splashTimer = setTimeout(dismissSplash, 3400);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Docked Persistent 3D Core in Hero Section
    const heroCanvas = document.getElementById("sathyaHero3dCanvas");
    if (heroCanvas) {
      heroCore = new Sathya3DCore(heroCanvas, {
        mode: "hero",
        size: 88,
        coreRadius: 18,
        startArriving: true
      });
    }

    // 2. Trigger Full-Viewport 3D Structure Arrival on Website Open
    showSplashArrival();

    // 3. Wire Enter / Skip button on Splash
    const enterBtn = document.getElementById("enterDashboard3dBtn");
    if (enterBtn) {
      enterBtn.addEventListener("click", dismissSplash);
    }

    // 4. Wire Replay 3D Arrival button in Navbar / Hero
    const replayBtn = document.getElementById("replay3dBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", showSplashArrival);
    }

    // Expose global hooks so sathya.js can energize the 3D core during live AI verification
    window.Sathya3DEngine = {
      replayArrival: showSplashArrival,
      dismissSplash: dismissSplash,
      setAnalyzing: (state) => {
        if (heroCore) heroCore.setAnalyzing(state);
      },
      pulse: () => {
        if (heroCore) {
          heroCore.pulseWave = 1.0;
          heroCore.velY = 0.055;
        }
      }
    };
  });
})();
