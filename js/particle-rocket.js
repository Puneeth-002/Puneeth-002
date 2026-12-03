/**
 * Interactive 3D Particle Rocket & Deep-Space Starfield Engine
 * Inspired by cosmic 3D WebGL agency portfolios.
 * Zero external dependencies — pure HTML5 Canvas 3D projection & spring physics.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class ParticleRocketScene {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d', { alpha: true });

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Interaction state
      this.mouse = { x: 0, y: 0, nx: 0, ny: 0, active: false };
      this.targetRot = { x: 0, y: 0 };
      this.currentRot = { x: 0, y: 0 };
      this.scrollProgress = 0;

      // Boost / warp state
      this.boostAmount = 0;
      this.targetBoost = 0;
      this.boostTimer = null;

      // Motion state
      this.isPaused = prefersReducedMotion;
      this.densityMultiplier = 1;
      this.rafId = null;
      this.time = 0;

      // Particle pools
      this.rocketParticles = [];
      this.exhaustParticles = [];
      this.stars = [];

      // Pre-rendered radial glow sprites for blazing 60fps performance
      this.sprites = {};
      this.buildGlowSprites();

      this.resize();
      this.buildStars();
      this.buildRocket();
      this.buildExhaustPool();
      this.bindEvents();

      if (this.isPaused) {
        this.renderFrame(0.016);
      } else {
        this.startLoop();
      }
    }

    buildGlowSprites() {
      const palette = {
        gold: ['rgba(255, 224, 130, 1)', 'rgba(245, 158, 11, 0.55)', 'rgba(224, 109, 52, 0)'],
        amber: ['rgba(255, 175, 85, 1)', 'rgba(234, 88, 12, 0.5)', 'rgba(234, 88, 12, 0)'],
        dimGold: ['rgba(180, 120, 60, 0.7)', 'rgba(120, 75, 35, 0.25)', 'rgba(0, 0, 0, 0)'],
        blue: ['rgba(186, 230, 253, 1)', 'rgba(56, 189, 248, 0.6)', 'rgba(37, 99, 235, 0)'],
        deepBlue: ['rgba(147, 197, 253, 0.95)', 'rgba(59, 130, 246, 0.5)', 'rgba(29, 78, 216, 0)'],
        white: ['rgba(255, 255, 255, 1)', 'rgba(219, 234, 254, 0.55)', 'rgba(56, 189, 248, 0)']
      };

      Object.keys(palette).forEach((key) => {
        const size = 32;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const gctx = c.getContext('2d');
        const grad = gctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, palette[key][0]);
        grad.addColorStop(0.32, palette[key][1]);
        grad.addColorStop(1, palette[key][2]);
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, size, size);
        this.sprites[key] = c;
      });
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    buildStars() {
      this.stars = [];
      const count = this.width < 768 ? 200 : 380;
      for (let i = 0; i < count; i++) {
        const toneRoll = Math.random();
        let color = '#ffffff';
        if (toneRoll > 0.85) color = '#93c5fd';
        else if (toneRoll > 0.72) color = '#fcd34d';

        this.stars.push({
          x: (Math.random() - 0.5) * 2600,
          y: (Math.random() - 0.5) * 1800,
          z: Math.random() * 1400 + 120,
          size: Math.random() * 1.9 + 0.5,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 2 + 0.8,
          color
        });
      }
    }

    /**
     * Parametric 3D Rocket Geometry (Ogive hull, circular porthole, 3 swept fins, engine collar)
     */
    buildRocket() {
      this.rocketParticles = [];
      const scale = 1.0;

      // Helper for fuselage radius along Y in [-1.05, 1.38]
      const getRadius = (y) => {
        const t = Math.max(0, Math.min(1, (1.38 - y) / 2.43));
        return 0.58 * Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI * 0.83), 0.76);
      };

      // 1. Fuselage Hull Particles (~1,850 particles)
      const hullCount = 1850;
      for (let i = 0; i < hullCount; i++) {
        // Slightly denser toward the nose and mid-body
        const u = Math.pow(Math.random(), 0.92);
        const y = 1.38 - u * 2.43;
        const rMax = getRadius(y);
        const angle = Math.random() * Math.PI * 2;

        // Concentrate particles on outer surface with slight volumetric scatter inside
        const shellFactor = Math.random() > 0.25 ? 0.94 + Math.random() * 0.08 : 0.45 + Math.random() * 0.5;
        const r = rMax * shellFactor;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;

        // Check if inside the front cockpit porthole cutout zone
        const windowCenterY = 0.36;
        const windowCenterZ = getRadius(windowCenterY) * 0.82;
        const distToWindow = Math.hypot(x - (-0.06), y - windowCenterY);
        if (z > 0.12 && distToWindow < 0.235) {
          continue; // Leave dark cutout for the luminous blue/white porthole
        }

        // Color grading matching the reference image:
        // Nose tip & upper-left lit edge = bright gold/amber; diagonal core stripe = fiery gold; shadow side = dimGold
        let sprite = 'dimGold';
        const isNose = y > 0.88;
        const isStripe = Math.abs((y - 0.1) * 0.55 - x * 0.95) < 0.11 && z > 0.05 && y < 0.55 && y > -0.65;
        const isRim = shellFactor > 0.95 && (x < 0.15 || y > 0.5);

        if (isNose) {
          sprite = Math.random() > 0.25 ? 'gold' : 'amber';
        } else if (isStripe) {
          sprite = Math.random() > 0.35 ? 'amber' : 'gold';
        } else if (isRim && z > -0.15) {
          sprite = Math.random() > 0.55 ? 'gold' : 'dimGold';
        } else if (Math.random() > 0.85) {
          sprite = 'white';
        }

        // Subtle rim scatter on silhouette
        const jitter = Math.random() > 0.82 ? 0.045 : 0.014;

        this.rocketParticles.push({
          bx: (x + (Math.random() - 0.5) * jitter) * scale,
          by: (y + (Math.random() - 0.5) * jitter) * scale,
          bz: (z + (Math.random() - 0.5) * jitter) * scale,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          size: Math.random() * 2.1 + 1.1,
          sprite,
          alpha: Math.random() * 0.45 + 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }

      // 2. Cockpit Porthole / Window (~420 glowing icy-white & electric-blue particles)
      const windowY = 0.36;
      const windowX = -0.06;
      const windowZ = getRadius(windowY) * 0.92;
      const windowRadius = 0.255;

      for (let i = 0; i < 420; i++) {
        const isRim = i < 200;
        const theta = Math.random() * Math.PI * 2;
        const rad = isRim
          ? windowRadius * (0.82 + Math.random() * 0.24)
          : windowRadius * Math.sqrt(Math.random()) * 0.84;

        const px = windowX + Math.cos(theta) * rad;
        const py = windowY + Math.sin(theta) * rad;
        // Curve slightly onto hull surface
        const pz = windowZ - (rad * rad) * 0.55 + (Math.random() - 0.5) * 0.03;

        let sprite = 'blue';
        if (isRim && Math.random() > 0.4) sprite = 'white';
        else if (!isRim && Math.random() > 0.72) sprite = 'white';

        this.rocketParticles.push({
          bx: px * scale,
          by: py * scale,
          bz: pz * scale,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          size: isRim ? Math.random() * 2.2 + 1.4 : Math.random() * 1.8 + 1.0,
          sprite,
          alpha: isRim ? 0.95 : 0.72,
          phase: Math.random() * Math.PI * 2
        });
      }

      // 3. Swept Aerodynamic Fins (~560 electric blue & cyan particles)
      // Three fins positioned at 15°, 195° (prominent left/right wings) and 105° (rear/lower stabilizer)
      const finAngles = [0.18, Math.PI + 0.18, -Math.PI / 2 + 0.2];
      finAngles.forEach((finAngle, idx) => {
        const particlesPerFin = idx < 2 ? 210 : 140;
        const cosA = Math.cos(finAngle);
        const sinA = Math.sin(finAngle);

        for (let i = 0; i < particlesPerFin; i++) {
          // Swept fin profile: attaches along hull from y=-0.22 down to y=-1.04
          const u = Math.random(); // span out from hull (0 to 1)
          const v = Math.random(); // height along chord

          const baseTopY = -0.22 - u * 0.42;
          const baseBotY = -0.96 - u * 0.24;
          const fy = baseTopY + v * (baseBotY - baseTopY);

          const hullR = getRadius(Math.max(-1.05, Math.min(1.3, fy))) * 0.88;
          const finSpan = 0.52;
          const fr = hullR + u * finSpan;

          // Thickness tapers toward trailing tip
          const thickness = (1 - u * 0.7) * 0.045;
          const perp = (Math.random() - 0.5) * thickness;

          const fx = cosA * fr - sinA * perp;
          const fz = sinA * fr + cosA * perp;

          const isOuterEdge = u > 0.82 || v < 0.12;
          let sprite = isOuterEdge ? 'blue' : 'deepBlue';
          if (isOuterEdge && Math.random() > 0.72) sprite = 'white';

          this.rocketParticles.push({
            bx: fx * scale,
            by: fy * scale,
            bz: fz * scale,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            size: isOuterEdge ? Math.random() * 2.2 + 1.3 : Math.random() * 1.8 + 1.0,
            sprite,
            alpha: isOuterEdge ? 0.92 : 0.75,
            phase: Math.random() * Math.PI * 2
          });
        }
      });

      // 4. Engine Collar & Nozzle Ring (~120 golden/white particles)
      for (let i = 0; i < 120; i++) {
        const theta = Math.random() * Math.PI * 2;
        const rad = 0.22 + Math.random() * 0.14;
        const py = -1.04 - Math.random() * 0.14;
        this.rocketParticles.push({
          bx: Math.cos(theta) * rad * scale,
          by: py * scale,
          bz: Math.sin(theta) * rad * scale,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          size: Math.random() * 2.0 + 1.2,
          sprite: Math.random() > 0.4 ? 'gold' : 'white',
          alpha: 0.9,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    buildExhaustPool() {
      this.exhaustParticles = [];
      for (let i = 0; i < 260; i++) {
        this.exhaustParticles.push(this.createExhaustParticle(true));
      }
    }

    createExhaustParticle(randomLife = false) {
      const theta = Math.random() * Math.PI * 2;
      const nozzleR = Math.random() * 0.21;
      return {
        x: Math.cos(theta) * nozzleR,
        y: -1.12 - Math.random() * 0.08,
        z: Math.sin(theta) * nozzleR,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -(0.85 + Math.random() * 0.95),
        vz: (Math.random() - 0.5) * 0.32,
        life: randomLife ? Math.random() : 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: Math.random() * 2.4 + 1.2
      };
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.buildStars();
        if (this.isPaused) this.renderFrame(0.016);
      });

      window.addEventListener('mousemove', (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
        this.mouse.nx = (e.clientX / this.width) * 2 - 1;
        this.mouse.ny = (e.clientY / this.height) * 2 - 1;
        this.mouse.active = true;

        this.targetRot.y = this.mouse.nx * 0.28;
        this.targetRot.x = this.mouse.ny * 0.22;
      }, { passive: true });

      window.addEventListener('mouseleave', () => {
        this.mouse.active = false;
        this.targetRot.x = 0;
        this.targetRot.y = 0;
      });

      window.addEventListener('scroll', () => {
        const heroEl = document.getElementById('hero');
        const heroHeight = heroEl ? heroEl.offsetHeight : this.height;
        this.scrollProgress = Math.min(Math.max(window.scrollY / (heroHeight * 1.1), 0), 1.5);
      }, { passive: true });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopLoop();
        } else if (!this.isPaused) {
          this.startLoop();
        }
      });
    }

    triggerBoost(durationMs = 2400) {
      this.targetBoost = 1;
      if (this.isPaused) {
        this.isPaused = false;
        this.startLoop();
      }
      clearTimeout(this.boostTimer);
      this.boostTimer = setTimeout(() => {
        this.targetBoost = 0;
      }, durationMs);
    }

    togglePause() {
      this.isPaused = !this.isPaused;
      if (this.isPaused) {
        this.stopLoop();
        this.renderFrame(0.016);
      } else {
        this.startLoop();
      }
      return this.isPaused;
    }

    resetView() {
      this.targetRot = { x: 0, y: 0 };
      this.currentRot = { x: 0, y: 0 };
      this.targetBoost = 0;
      this.boostAmount = 0;
      this.rocketParticles.forEach((p) => {
        p.ox = 0;
        p.oy = 0;
        p.vx = 0;
        p.vy = 0;
      });
      if (this.isPaused) this.renderFrame(0.016);
    }

    startLoop() {
      if (this.rafId) return;
      let lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        this.renderFrame(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    renderFrame(dt) {
      this.time += dt;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Smooth boost & mouse rotation interpolation
      this.boostAmount += (this.targetBoost - this.boostAmount) * 0.08;
      this.currentRot.x += (this.targetRot.x - this.currentRot.x) * 0.06;
      this.currentRot.y += (this.targetRot.y - this.currentRot.y) * 0.06;

      // 1. Render Deep-Space Starfield (always visible across the entire site)
      this.renderStars(ctx, dt);

      // 2. Render 3D Particle Rocket (Hero centerpiece, smoothly flies off & fades on scroll)
      const rocketVisibility = Math.max(0, 1 - this.scrollProgress * 1.15);
      if (rocketVisibility > 0.02) {
        this.renderRocket(ctx, dt, rocketVisibility);
      }
    }

    renderStars(ctx, dt) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const warpSpeed = 28 + this.boostAmount * 420;

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        if (!this.isPaused) {
          s.z -= warpSpeed * dt;
          if (s.z <= 20) {
            s.z = 1400;
            s.x = (Math.random() - 0.5) * 2600;
            s.y = (Math.random() - 0.5) * 1800;
          }
        }

        const fov = 560;
        const scale = fov / s.z;
        const px = cx + (s.x - this.currentRot.y * 180) * scale;
        const py = cy + (s.y - this.currentRot.x * 140 - window.scrollY * 0.18) * scale;

        if (px < -20 || px > this.width + 20 || py < -20 || py > this.height + 20) continue;

        const twinkle = 0.55 + 0.45 * Math.sin(this.time * s.twinkleSpeed + s.twinklePhase);
        const depthAlpha = Math.min(1, (1400 - s.z) / 800);
        const alpha = depthAlpha * twinkle * 0.85;
        const radius = Math.max(0.5, s.size * scale * 1.25);

        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;

        if (this.boostAmount > 0.15) {
          // Warp streak toward center
          const prevScale = fov / (s.z + warpSpeed * 0.06);
          const ox = cx + (s.x - this.currentRot.y * 180) * prevScale;
          const oy = cy + (s.y - this.currentRot.x * 140 - window.scrollY * 0.18) * prevScale;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(0.8, radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    renderRocket(ctx, dt, visibility) {
      const isMobile = this.width < 920;

      // Position rocket on right half on desktop (matching reference image), centered lower on mobile
      const anchorX = isMobile ? this.width * 0.52 : this.width * 0.69;
      const scrollLiftY = -this.scrollProgress * 220;
      const idleFloatY = Math.sin(this.time * 1.45) * 9;
      const boostThrustY = -this.boostAmount * 22;
      const anchorY = (isMobile ? this.height * 0.62 : this.height * 0.49) + scrollLiftY + idleFloatY + boostThrustY;

      const rocketScale = isMobile
        ? Math.min(this.width, this.height) * 0.25
        : Math.min(this.width * 0.24, this.height * 0.34);

      // Tilted diagonally up-left (~ -42 deg) like the reference monitor rocket!
      const tiltZ = -0.74 + Math.sin(this.time * 0.7) * 0.025;
      const rotY = -0.45 + this.currentRot.y + Math.sin(this.time * 0.55) * 0.09;
      const rotX = 0.22 + this.currentRot.x + this.boostAmount * 0.08;

      const cosZ = Math.cos(tiltZ), sinZ = Math.sin(tiltZ);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      // Helper to project local 3D (lx, ly, lz) -> screen (sx, sy, depthScale)
      const project = (lx, ly, lz) => {
        // Rotate around Y
        const x1 = lx * cosY + lz * sinY;
        const z1 = -lx * sinY + lz * cosY;
        const y1 = ly;

        // Rotate around X
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;
        const x2 = x1;

        // Tilt Z (diagonal launch angle)
        const x3 = x2 * cosZ - y2 * sinZ;
        const y3 = x2 * sinZ + y2 * cosZ;
        const z3 = z2;

        const perspective = 4.2 / (4.2 - z3 * 0.75);
        return {
          sx: anchorX + x3 * rocketScale * perspective,
          sy: anchorY - y3 * rocketScale * perspective,
          depth: z3,
          pScale: perspective
        };
      };

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Ambient cosmic nebula halo behind rocket
      const haloGrad = ctx.createRadialGradient(
        anchorX, anchorY, rocketScale * 0.1,
        anchorX, anchorY, rocketScale * 1.45
      );
      haloGrad.addColorStop(0, `rgba(245, 158, 11, ${(0.12 + this.boostAmount * 0.14) * visibility})`);
      haloGrad.addColorStop(0.55, `rgba(56, 189, 248, ${(0.08 + this.boostAmount * 0.08) * visibility})`);
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, rocketScale * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Update & draw live exhaust particles
      const exhaustSpeedMult = 1 + this.boostAmount * 2.2;
      for (let i = 0; i < this.exhaustParticles.length; i++) {
        const ep = this.exhaustParticles[i];
        if (!this.isPaused) {
          ep.life += dt * exhaustSpeedMult;
          if (ep.life >= ep.maxLife) {
            Object.assign(ep, this.createExhaustParticle(false));
          } else {
            ep.x += ep.vx * dt * exhaustSpeedMult;
            ep.y += ep.vy * dt * exhaustSpeedMult;
            ep.z += ep.vz * dt * exhaustSpeedMult;
          }
        }

        const lifeRatio = ep.life / ep.maxLife;
        const proj = project(ep.x, ep.y, ep.z);
        const spriteKey = lifeRatio < 0.2 ? 'white' : lifeRatio < 0.55 ? 'gold' : 'amber';
        const alpha = (1 - lifeRatio) * (0.7 + this.boostAmount * 0.3) * visibility;
        const drawSize = ep.size * (1.8 + this.boostAmount * 1.1) * proj.pScale * (1 - lifeRatio * 0.4);

        if (alpha > 0.02) {
          ctx.globalAlpha = Math.min(1, alpha);
          ctx.drawImage(
            this.sprites[spriteKey],
            proj.sx - drawSize,
            proj.sy - drawSize,
            drawSize * 2,
            drawSize * 2
          );
        }
      }

      // Draw structural rocket particles with mouse repulsion spring physics
      const step = this.densityMultiplier < 1 ? 2 : 1;
      const repelRadius = 115;

      for (let i = 0; i < this.rocketParticles.length; i += step) {
        const p = this.rocketParticles[i];
        const proj = project(p.bx, p.by, p.bz);

        // Mouse magnetic repulsion
        if (this.mouse.active && !this.isPaused) {
          const dx = proj.sx + p.ox - this.mouse.x;
          const dy = proj.sy + p.oy - this.mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.1) {
            const force = ((repelRadius - dist) / repelRadius) * 24;
            p.vx += (dx / dist) * force * dt * 16;
            p.vy += (dy / dist) * force * dt * 16;
          }
        }

        // Spring back toward home position
        if (!this.isPaused) {
          p.vx += (-p.ox * 9.5) * dt;
          p.vy += (-p.oy * 9.5) * dt;
          p.vx *= 0.84;
          p.vy *= 0.84;
          p.ox += p.vx;
          p.oy += p.vy;
        }

        // Subtle organic shimmer
        const shimmer = 0.82 + 0.18 * Math.sin(this.time * 2.6 + p.phase);
        const depthAlpha = Math.max(0.28, Math.min(1, (proj.depth + 1.1) / 1.9));
        const finalAlpha = p.alpha * shimmer * depthAlpha * visibility;

        const drawX = proj.sx + p.ox;
        const drawY = proj.sy + p.oy;
        const drawSize = p.size * proj.pScale * (p.sprite === 'white' ? 2.1 : 1.75);

        ctx.globalAlpha = Math.min(1, finalAlpha);
        ctx.drawImage(
          this.sprites[p.sprite],
          drawX - drawSize,
          drawY - drawSize,
          drawSize * 2,
          drawSize * 2
        );
      }

      ctx.restore();
    }
  }

  // Initialize once DOM is ready
  window.addEventListener('DOMContentLoaded', () => {
    const scene = new ParticleRocketScene('particleRocketCanvas');
    window.__particleRocket = scene;
  });
})();
