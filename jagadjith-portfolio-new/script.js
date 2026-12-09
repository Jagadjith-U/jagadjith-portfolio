const compactViewportQuery = "(max-width: 760px), (max-width: 1000px) and (max-height: 520px)";
const isCompactViewport = () => window.matchMedia(compactViewportQuery).matches;
const wordmark = document.querySelector(".wordmark");
const anchors = [...document.querySelectorAll(".anchor-letter")];
const stage = document.querySelector(".stage");
const homepage = document.querySelector(".homepage");
const heroSection = document.querySelector(".hero-section");
const heroOverlay = document.querySelector(".hero-overlay");
const water = document.querySelector(".water-sequence");
const replay = document.querySelector(".replay");
const siteHeader = document.querySelector(".site-header");

document.documentElement.classList.add("has-js");

class SignalField {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: true });
    this.contextLost = false;
    this.modes = [
      { name: "Biosignal", detail: "Capturing the real world", color: [66, 174, 190] },
      { name: "Radio", detail: "Connecting beyond boundaries", color: [160, 103, 61] },
      { name: "Sensing", detail: "Perception into movement", color: [70, 145, 105] },
      { name: "Focus", detail: "Technology with intention", color: [73, 105, 161] },
    ];
    this.duration = 6200;
    this.mode = 0;
    const inheritedPalette = window.portfolioPageTransition?.getPalette();
    this.startedAt = performance.now() - (inheritedPalette?.elapsed || 0);
    this.frame = null;
    this.paletteTimer = null;
    this.running = false;
    this.frameInterval = 1000 / 60;
    this.lastRenderedAt = 0;
    this.lastPaletteUpdateAt = 0;
    this.detailScale = 0.82;
    this.targetFrameRate = 60;
    this.requestedFrameRate = 60;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, influence: 0, targetInfluence: 0 };
    this.readout = {
      index: document.querySelector(".signal-index"),
      name: document.querySelector(".signal-name"),
      detail: document.querySelector(".signal-detail"),
      label: document.querySelector(".field-label"),
    };

    this.render = this.render.bind(this);
    this.runPalette = this.runPalette.bind(this);
    window.addEventListener("resize", () => this.resize());
    this.canvas.addEventListener("contextlost", (event) => {
      event.preventDefault();
      this.contextLost = true;
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.frame = null;
    });
    this.canvas.addEventListener("contextrestored", () => {
      this.contextLost = false;
      this.resize();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (this.frame !== null) cancelAnimationFrame(this.frame);
        this.frame = null;
      } else {
        this.resize();
      }
    });
    window.addEventListener("pageshow", () => this.resize());
    window.addEventListener("pointermove", (event) => this.trackPointer(event), { passive: true });
    document.documentElement.addEventListener("pointerleave", () => {
      this.pointer.targetInfluence = 0;
    });
    this.updateReadout(0);
    this.resize();
  }

  resize() {
    this.setFrameRate(this.requestedFrameRate);
    const dpr = Math.min(window.devicePixelRatio || 1, isCompactViewport() ? 1 : 1.15);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const width = Math.round(this.width * dpr);
    const height = Math.round(this.height * dpr);
    // Assigning either canvas dimension clears its bitmap, even at the same size.
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    if (this.contextLost) return;
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw(performance.now());
    this.scheduleFrame();
  }

  trackPointer(event) {
    if (event.pointerType === "touch") return;
    this.pointer.targetX = event.clientX / this.width;
    this.pointer.targetY = event.clientY / this.height;
    this.pointer.targetInfluence = 1;
  }

  updateReadout(index) {
    const mode = this.modes[index];
    this.readout.index.textContent = `${String(index + 1).padStart(2, "0")} / 04`;
    this.readout.name.textContent = mode.name;
    this.readout.detail.textContent = mode.detail;
    this.readout.label.textContent = `Live signal / ${mode.name}`;
    stage.style.setProperty("--active-rgb", mode.color.join(" "));

    if (this.running && !this.reducedMotion) {
      [this.readout.index, this.readout.name, this.readout.detail, this.readout.label].forEach((element, order) => {
        element?.animate(
          [
            { opacity: 0.15, transform: "translateY(4px)", filter: "blur(2px)" },
            { opacity: 1, transform: "translateY(0)", filter: "blur(0)" },
          ],
          {
            duration: 520,
            delay: order * 42,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );
      });
    }
  }

  gaussian(value, center, width) {
    const distance = (value - center) / width;
    return Math.exp(-(distance * distance));
  }

  waveform(index, x, seconds) {
    if (index === 0) {
      const cycle = ((x * 2.35 - seconds * 0.055) % 1 + 1) % 1;
      return (
        0.035 * Math.sin(x * Math.PI * 8 - seconds * 0.8) +
        0.11 * this.gaussian(cycle, 0.3, 0.055) -
        0.2 * this.gaussian(cycle, 0.46, 0.018) +
        0.92 * this.gaussian(cycle, 0.5, 0.014) -
        0.34 * this.gaussian(cycle, 0.535, 0.021) +
        0.2 * this.gaussian(cycle, 0.71, 0.09)
      );
    }

    if (index === 1) {
      const envelope = 0.38 + 0.62 * Math.sin(x * Math.PI * 2.1 - seconds * 0.34) ** 2;
      return envelope * Math.sin(x * Math.PI * 24 - seconds * 2.15) * 0.28;
    }

    if (index === 2) {
      const sensor = ((x * 1.7 - seconds * 0.07) % 1 + 1) % 1;
      return (
        Math.sin(x * Math.PI * 4.2 + seconds * 0.35) * 0.15 +
        Math.sin(x * Math.PI * 10.5 - seconds * 0.7) * 0.045 +
        this.gaussian(sensor, 0.54, 0.105) * Math.sin((sensor - 0.54) * 58) * 0.36
      );
    }

    const breath = Math.sin(x * Math.PI * 3.25 - seconds * 0.38) * 0.12;
    const focus = Math.tanh(Math.sin(x * Math.PI * 7.4 - seconds * 0.82) * 3.4) * 0.075;
    return breath + focus;
  }

  smoothstep(value) {
    const clipped = Math.max(0, Math.min(1, value));
    return clipped * clipped * (3 - 2 * clipped);
  }

  mixColor(first, second, amount) {
    return first.map((channel, index) => Math.round(channel + (second[index] - channel) * amount));
  }

  pointAt(x, seconds, current, next, morph) {
    const first = this.waveform(current, x, seconds);
    const second = this.waveform(next, x, seconds);
    const wave = first + (second - first) * morph;
    const distance = (x - this.pointer.x) / 0.13;
    const pull = Math.exp(-(distance * distance)) * (this.pointer.y - 0.5) * this.height * 0.34 * this.pointer.influence;
    const edgeFade = Math.sin(Math.PI * Math.max(0, Math.min(1, x))) ** 0.55;
    return this.height * 0.5 + wave * Math.min(this.height * 0.22, 178) * edgeFade + pull;
  }

  tracePath(seconds, current, next, morph, offset = 0) {
    const path = new Path2D();
    const points = Math.max(96, Math.round(this.width / (this.detailScale < 1 ? 9 : 7)));
    for (let index = 0; index <= points; index += 1) {
      const x = index / points;
      const px = x * this.width;
      const py = this.pointAt(x, seconds, current, next, morph) + offset;
      if (index === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    return path;
  }

  getPaletteState(now) {
    const elapsed = Math.max(0, now - this.startedAt);
    const cycle = Math.floor(elapsed / this.duration);
    const current = cycle % this.modes.length;
    const next = (current + 1) % this.modes.length;
    const local = (elapsed % this.duration) / this.duration;
    const morph = this.smoothstep((local - 0.72) / 0.28);
    const color = this.mixColor(this.modes[current].color, this.modes[next].color, morph);

    if (current !== this.mode) {
      this.mode = current;
      this.updateReadout(current);
    }

    if (now - this.lastPaletteUpdateAt >= 50) {
      const paletteColor = color.join(" ");
      if (paletteColor !== this.lastPaletteColor) {
        stage.style.setProperty("--active-rgb", paletteColor);
        this.lastPaletteColor = paletteColor;
      }
      this.lastPaletteUpdateAt = now;
    }

    return { current, next, local, morph, color };
  }

  draw(now) {
    const { current, next, local, morph, color } = this.getPaletteState(now);
    const seconds = now / 1000;

    this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.045;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.045;
    this.pointer.influence += (this.pointer.targetInfluence - this.pointer.influence) * 0.04;

    const [red, green, blue] = color;
    const context = this.context;
    context.clearRect(0, 0, this.width, this.height);

    const wash = context.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      0,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.62,
    );
    wash.addColorStop(0, `rgba(${red}, ${green}, ${blue}, 0.085)`);
    wash.addColorStop(0.42, `rgba(${red}, ${green}, ${blue}, 0.026)`);
    wash.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = wash;
    context.fillRect(0, 0, this.width, this.height);

    const path = this.tracePath(seconds, current, next, morph);
    const lowDetail = this.detailScale < 1;
    const echo = lowDetail ? null : this.tracePath(seconds, current, next, morph, 15);
    const gradient = context.createLinearGradient(0, 0, this.width, 0);
    gradient.addColorStop(0, `rgba(${red}, ${green}, ${blue}, 0)`);
    gradient.addColorStop(0.12, `rgba(${red}, ${green}, ${blue}, 0.72)`);
    gradient.addColorStop(0.48, "rgba(242, 246, 244, 0.94)");
    gradient.addColorStop(0.56, "rgba(242, 246, 244, 0.94)");
    gradient.addColorStop(0.88, `rgba(${red}, ${green}, ${blue}, 0.72)`);
    gradient.addColorStop(1, `rgba(${red}, ${green}, ${blue}, 0)`);

    context.save();
    if (echo) {
      context.strokeStyle = `rgba(${red}, ${green}, ${blue}, 0.055)`;
      context.lineWidth = 1;
      context.stroke(echo);
    }

    context.strokeStyle = `rgba(${red}, ${green}, ${blue}, 0.09)`;
    context.lineWidth = lowDetail ? 10 : 16;
    context.shadowBlur = lowDetail ? 13 : 22;
    context.shadowColor = `rgba(${red}, ${green}, ${blue}, 0.52)`;
    context.stroke(path);

    context.strokeStyle = gradient;
    context.lineWidth = 1.35;
    context.shadowBlur = lowDetail ? 5 : 8;
    context.shadowColor = `rgba(${red}, ${green}, ${blue}, 0.9)`;
    context.stroke(path);

    const pulseX = (local * 1.24 - 0.12 + 1) % 1;
    const pulseY = this.pointAt(pulseX, seconds, current, next, morph);
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.shadowBlur = 16;
    context.shadowColor = `rgba(${red}, ${green}, ${blue}, 1)`;
    context.beginPath();
    context.arc(pulseX * this.width, pulseY, 2.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  render(now) {
    this.frame = null;
    if (!this.running || this.contextLost || document.hidden) return;
    if (this.targetFrameRate >= 55 || !this.lastRenderedAt || now - this.lastRenderedAt >= this.frameInterval - 1) {
      this.draw(now);
      this.lastRenderedAt = now;
    }
    this.scheduleFrame();
  }

  scheduleFrame() {
    if (this.running && !this.contextLost && !document.hidden && !this.reducedMotion && this.frame === null) {
      this.frame = requestAnimationFrame(this.render);
    }
  }

  runPalette() {
    this.paletteTimer = null;
    if (this.reducedMotion || this.running) return;
    this.getPaletteState(performance.now());
    this.paletteTimer = window.setTimeout(this.runPalette, 50);
  }

  startPaletteCycle() {
    if (this.reducedMotion || this.running || this.paletteTimer) return;
    this.getPaletteState(performance.now());
    this.paletteTimer = window.setTimeout(this.runPalette, 50);
  }

  stopPaletteCycle() {
    if (this.paletteTimer) window.clearTimeout(this.paletteTimer);
    this.paletteTimer = null;
  }

  reset() {
    this.stopPaletteCycle();
    this.running = false;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.lastRenderedAt = 0;
    this.lastPaletteUpdateAt = 0;
    this.detailScale = 0.82;
    this.mode = 0;
    this.startedAt = performance.now();
    this.pointer.targetInfluence = 0;
    this.updateReadout(0);
    this.draw(this.startedAt);
  }

  start(frameRate = 60, detailScale = 0.82) {
    this.stopPaletteCycle();
    this.setFrameRate(frameRate);
    this.detailScale = detailScale;
    this.lastRenderedAt = 0;
    this.startedAt = performance.now();
    this.running = !this.reducedMotion;
    // Populate the bitmap before the water reveal uncovers the homepage.
    if (!this.contextLost) this.draw(this.startedAt);
    this.scheduleFrame();
  }

  setFrameRate(frameRate) {
    this.requestedFrameRate = frameRate;
    this.targetFrameRate = isCompactViewport() ? Math.min(frameRate,30) : frameRate;
    this.frameInterval = 1000 / this.targetFrameRate;
    this.lastRenderedAt = 0;
  }

  pause() {
    if (this.running) {
      this.running = false;
      if (this.frame) cancelAnimationFrame(this.frame);
      this.frame = null;
    }
    this.startPaletteCycle();
  }

  resume() {
    this.stopPaletteCycle();
    if (this.reducedMotion) return;
    if (this.running) {
      this.scheduleFrame();
      return;
    }
    this.running = true;
    this.lastRenderedAt = 0;
    if (!this.contextLost) this.draw(performance.now());
    this.scheduleFrame();
  }
}

class RippleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.frame = null;
    this.running = false;
    this.contextLost = false;
    this.render = this.render.bind(this);
    window.addEventListener("resize", () => this.resize());
    this.canvas.addEventListener("contextlost", (event) => {
      event.preventDefault();
      this.contextLost = true;
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.frame = null;
    });
    this.canvas.addEventListener("contextrestored", () => {
      this.contextLost = false;
      this.context = this.canvas.getContext("2d");
      this.resize();
      if (this.running && this.frame === null) this.frame = requestAnimationFrame(this.render);
    });
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, isCompactViewport() ? 1 : 1.1);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  curve(progress) {
    const x1 = 0.32;
    const x2 = 0.15;
    const y1 = 0;
    const y2 = 1;
    const sample = (time, first, second) => {
      const inverse = 1 - time;
      return 3 * inverse * inverse * time * first + 3 * inverse * time * time * second + time ** 3;
    };
    const slope = (time, first, second) => {
      const inverse = 1 - time;
      return 3 * inverse * inverse * first + 6 * inverse * time * (second - first) + 3 * time * time * (1 - second);
    };

    let time = progress;
    for (let step = 0; step < 5; step += 1) {
      const difference = sample(time, x1, x2) - progress;
      const velocity = slope(time, x1, x2);
      if (Math.abs(velocity) < 0.0001) break;
      time = Math.max(0, Math.min(1, time - difference / velocity));
    }
    return sample(time, y1, y2);
  }

  drawRing(elapsed, delay, duration, strength) {
    if (elapsed < delay) return true;
    const progress = Math.min(1, (elapsed - delay) / duration);
    const radius = this.curve(progress) * Math.max(this.width, this.height) * 0.62;
    const alpha = strength * (1 - progress) ** 1.35;
    if (radius < 0.5 || alpha < 0.002) return progress < 1;

    const context = this.context;
    context.beginPath();
    context.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
    context.strokeStyle = `rgba(171, 213, 224, ${alpha * 0.12})`;
    context.lineWidth = 4;
    context.stroke();

    context.beginPath();
    context.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
    context.strokeStyle = `rgba(226, 244, 248, ${alpha})`;
    context.lineWidth = 1;
    context.stroke();
    return progress < 1;
  }

  render(now) {
    this.frame = null;
    if (!this.running || this.contextLost) return;
    // A frame timestamp is sampled before its callbacks run. Starting the
    // sequence later in that same frame can make this difference negative.
    // Keep the rings alive until their first visible frame instead of stopping.
    const elapsed = Math.max(0, now - this.startedAt);
    this.context.clearRect(0, 0, this.width, this.height);
    const active = [
      this.drawRing(elapsed, 0, this.duration, 0.58),
      this.drawRing(elapsed, 110, this.duration + 120, 0.3),
      this.drawRing(elapsed, 220, this.duration + 240, 0.16),
    ].some(Boolean);

    if (this.running && active) this.frame = requestAnimationFrame(this.render);
    else this.running = false;
  }

  start(duration) {
    this.reset();
    this.duration = duration;
    this.startedAt = performance.now();
    this.running = true;
    this.frame = requestAnimationFrame(this.render);
  }

  reset() {
    this.running = false;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.context.clearRect(0, 0, this.width, this.height);
  }
}

class PortfolioScroll {
  constructor(scroller, root) {
    this.scroller = scroller;
    this.root = root;
    this.control = document.querySelector(".site-progress");
    this.track = this.control?.querySelector(".site-progress-track");
    this.markers = [...(this.control?.querySelectorAll(".site-progress-marker") ?? [])];
    this.frame = null;
    this.dragging = false;
    this.dragTargetIndex = -1;
    this.dragSectionStops = [];
    this.dragJourneyScrubEnabled = false;
    this.dragVisualRatio = null;
    this.dragScrubTop = null;
    this.dragScrubFrame = null;
    this.parkedSectionStops = [];
    this.parkedProgressRatio = null;
    this.parkedTarget = null;
    this.parkedTargetTop = 0;
    this.parkedScrollable = 0;
    this.guidedProgressRatio = null;
    this.renderedProgress = null;
    this.progressLastFrameAt = 0;
    this.progressSmoothing = false;
    this.update = this.update.bind(this);
    this.requestUpdate = this.requestUpdate.bind(this);
    this.beginDrag = this.beginDrag.bind(this);
    this.drag = this.drag.bind(this);
    this.endDrag = this.endDrag.bind(this);
    this.handleKey = this.handleKey.bind(this);
    this.commitJourneyScrub = this.commitJourneyScrub.bind(this);

    this.scroller.addEventListener("scroll", this.requestUpdate, { passive: true });
    window.addEventListener("resize", this.requestUpdate, { passive: true });

    if (this.control && this.track) {
      this.control.addEventListener("pointerdown", this.beginDrag);
      this.control.addEventListener("pointermove", this.drag);
      this.control.addEventListener("pointerup", this.endDrag);
      this.control.addEventListener("pointercancel", this.endDrag);
      this.control.addEventListener("lostpointercapture", this.endDrag);
      this.control.addEventListener("keydown", this.handleKey);
      window.addEventListener("pointerup", this.endDrag);
      window.addEventListener("pointercancel", this.endDrag);
      window.addEventListener("blur", this.endDrag);
      this.markers.forEach((marker) => {
        marker.addEventListener("click", (event) => {
          event.stopPropagation();
          const target = document.getElementById(marker.dataset.target);
          if (target && this.scroller.classList.contains("is-ready")) navigateThroughSite(target);
        });
      });
    }

    this.update();
  }

  requestUpdate() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(this.update);
  }

  getMetrics() {
    const viewport = this.scroller.clientHeight || window.innerHeight;
    const scrollable = Math.max(1, this.scroller.scrollHeight - viewport);
    return { viewport, scrollable };
  }

  getSectionStops() {
    const { scrollable } = this.getMetrics();
    const rootRect = this.scroller.getBoundingClientRect();
    return this.markers.map((marker, index) => {
      const target = document.getElementById(marker.dataset.target);
      if (!target) return null;
      const top = Math.max(0, Math.min(
        scrollable,
        target.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop,
      ));
      return { index, target, top, ratio: top / scrollable };
    }).filter(Boolean);
  }

  parkLayout(sectionStops, target) {
    this.parkedSectionStops = Array.isArray(sectionStops) ? sectionStops : [];
    const targetStop = this.parkedSectionStops.find((stop) => stop.target === target);
    this.parkedProgressRatio = targetStop?.ratio ?? null;
    this.parkedTarget = targetStop?.target ?? null;
    this.parkedTargetTop = targetStop?.top ?? 0;
    this.parkedScrollable = targetStop?.ratio > 0
      ? targetStop.top / targetStop.ratio
      : this.getMetrics().scrollable;
    this.requestUpdate();
  }

  clearParkedLayout() {
    this.parkedSectionStops = [];
    this.parkedProgressRatio = null;
    this.parkedTarget = null;
    this.parkedTargetTop = 0;
    this.parkedScrollable = 0;
    this.requestUpdate();
  }

  beginGuidedProgress(target) {
    if (!target) return;
    const { scrollable } = this.getMetrics();
    const rootRect = this.scroller.getBoundingClientRect();
    const targetTop = target.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop;
    this.guidedProgressRatio = Math.max(0, Math.min(1, targetTop / scrollable));
    this.progressSmoothing = true;
    this.requestUpdate();
  }

  endGuidedProgress() {
    this.guidedProgressRatio = null;
    this.requestUpdate();
  }

  resetProgress() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.renderedProgress = 0;
    this.progressLastFrameAt = 0;
    this.progressSmoothing = false;
    this.guidedProgressRatio = null;
    this.parkedSectionStops = [];
    this.parkedProgressRatio = null;
    this.parkedTarget = null;
    this.parkedTargetTop = 0;
    this.parkedScrollable = 0;
    this.root.style.setProperty("--site-progress", "0");
    this.control?.setAttribute("aria-valuenow", "0");
  }

  scrollFromPointer(event) {
    const bounds = this.track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    const sectionStops = this.dragSectionStops.length ? this.dragSectionStops : this.getSectionStops();

    if (!sectionStops.length) return;
    this.dragVisualRatio = ratio;
    this.requestUpdate();
    const journeyStop = sectionStops.find(({ target }) => target.id === "journey");
    const projectsStop = sectionStops.find(({ target }) => target.id === "projects");

    if (
      this.dragJourneyScrubEnabled
      && journeyStop
      && projectsStop
      && ratio >= journeyStop.ratio
      && ratio <= projectsStop.ratio
    ) {
      cancelGuidedNavigation();
      this.dragTargetIndex = "journey-range";
      const journeyProgress = (ratio - journeyStop.ratio)
        / Math.max(0.0001, projectsStop.ratio - journeyStop.ratio);
      const top = journeyStop.top + (projectsStop.top - journeyStop.top) * journeyProgress;
      this.dragScrubTop = top;
      if (!this.dragScrubFrame) this.dragScrubFrame = requestAnimationFrame(this.commitJourneyScrub);
      return;
    }

    this.commitJourneyScrub();

    const stop = sectionStops.reduce((nearest, candidate) => (
      Math.abs(candidate.ratio - ratio) < Math.abs(nearest.ratio - ratio) ? candidate : nearest
    ));
    if (stop.index === this.dragTargetIndex) return;

    this.dragTargetIndex = stop.index;
    this.root.dispatchEvent(new CustomEvent("site:scrub", { detail: { top: stop.top } }));
    navigateThroughSite(stop.target);
  }

  commitJourneyScrub() {
    if (this.dragScrubFrame) cancelAnimationFrame(this.dragScrubFrame);
    this.dragScrubFrame = null;
    if (!Number.isFinite(this.dragScrubTop)) return;

    const top = this.dragScrubTop;
    this.dragScrubTop = null;
    this.root.dispatchEvent(new CustomEvent("site:scrub", { detail: { top } }));
    this.scroller.scrollTop = top;
    this.requestUpdate();
  }

  beginDrag(event) {
    if (event.button !== 0 || event.target.closest(".site-progress-marker")) return;
    event.preventDefault();
    this.dragging = true;
    this.dragTargetIndex = -1;
    this.dragVisualRatio = null;
    this.dragScrubTop = null;
    if (this.dragScrubFrame) cancelAnimationFrame(this.dragScrubFrame);
    this.dragScrubFrame = null;
    this.control.classList.add("is-dragging");
    this.scroller.classList.add("is-progress-dragging");
    this.root.dispatchEvent(new CustomEvent("site:scrubstart"));
    this.dragSectionStops = this.getSectionStops();
    const journeyStop = this.dragSectionStops.find(({ target }) => target.id === "journey");
    const projectsStop = this.dragSectionStops.find(({ target }) => target.id === "projects");
    const { viewport } = this.getMetrics();
    const journeyEdgeTolerance = Math.max(12, viewport * 0.03);
    this.dragJourneyScrubEnabled = Boolean(
      journeyStop
      && projectsStop
      && this.scroller.scrollTop > journeyStop.top + journeyEdgeTolerance
      && this.scroller.scrollTop < projectsStop.top - journeyEdgeTolerance,
    );
    this.control.setPointerCapture?.(event.pointerId);
    this.scrollFromPointer(event);
  }

  drag(event) {
    if (!this.dragging) return;
    event.preventDefault();
    this.scrollFromPointer(event);
  }

  endDrag(event) {
    if (!this.dragging) return;
    this.commitJourneyScrub();
    this.dragging = false;
    this.dragTargetIndex = -1;
    this.dragSectionStops = [];
    this.dragJourneyScrubEnabled = false;
    this.dragVisualRatio = null;
    this.control.classList.remove("is-dragging");
    this.scroller.classList.remove("is-progress-dragging");
    if (event?.pointerId !== undefined && this.control.hasPointerCapture?.(event.pointerId)) {
      this.control.releasePointerCapture(event.pointerId);
    }
    this.root.dispatchEvent(new CustomEvent("site:scrubend"));
    this.requestUpdate();
  }

  handleKey(event) {
    const { viewport, scrollable } = this.getMetrics();
    let destination = this.scroller.scrollTop;

    if (event.key === "ArrowDown") destination += viewport * 0.08;
    else if (event.key === "ArrowUp") destination -= viewport * 0.08;
    else if (event.key === "PageDown") destination += viewport;
    else if (event.key === "PageUp") destination -= viewport;
    else if (event.key === "Home") destination = 0;
    else if (event.key === "End") destination = scrollable;
    else return;

    event.preventDefault();
    destination = Math.max(0, Math.min(scrollable, destination));
    this.root.dispatchEvent(new CustomEvent("site:scrub", { detail: { top: destination } }));
    this.scroller.scrollTop = destination;
  }

  update(now = performance.now()) {
    this.frame = null;
    const { viewport, scrollable } = this.getMetrics();
    const scrollTop = this.scroller.scrollTop;
    const progress = Math.max(0, Math.min(1, scrollTop / scrollable));

    if (this.parkedTarget && this.parkedScrollable > 0) {
      const rootRect = this.scroller.getBoundingClientRect();
      const currentTargetTop = this.parkedTarget.getBoundingClientRect().top - rootRect.top + scrollTop;
      const projectOffset = Math.max(0, scrollTop - currentTargetTop);
      this.parkedProgressRatio = Math.max(0, Math.min(
        1,
        (this.parkedTargetTop + projectOffset) / this.parkedScrollable,
      ));
    }
    const targetProgress = this.dragging && Number.isFinite(this.dragVisualRatio)
      ? this.dragVisualRatio
      : Number.isFinite(this.guidedProgressRatio)
        ? this.guidedProgressRatio
      : Number.isFinite(this.parkedProgressRatio)
        ? this.parkedProgressRatio
        : progress;
    const guided = this.scroller.classList.contains("is-guided-navigation");

    if (this.renderedProgress === null || this.dragging) {
      this.renderedProgress = targetProgress;
      this.progressLastFrameAt = now;
    } else {
      if (guided) this.progressSmoothing = true;

      if (this.progressSmoothing) {
        const elapsed = this.progressLastFrameAt
          ? Math.min(48, Math.max(1, now - this.progressLastFrameAt))
          : 16.67;
        const response = 1 - Math.exp(-elapsed / 170);
        this.renderedProgress += (targetProgress - this.renderedProgress) * response;

        if (Math.abs(targetProgress - this.renderedProgress) <= 0.00035) {
          this.renderedProgress = targetProgress;
          if (!guided) this.progressSmoothing = false;
        } else {
          this.frame = requestAnimationFrame(this.update);
        }
      } else {
        this.renderedProgress = targetProgress;
      }

      this.progressLastFrameAt = now;
    }

    const visualProgress = Math.max(0, Math.min(1, this.renderedProgress));
    this.root.style.setProperty("--site-progress", visualProgress.toFixed(4));

    if (this.control) {
      this.control.setAttribute("aria-valuenow", String(Math.round(visualProgress * 100)));
      const focusPoint = scrollTop + viewport * 0.38;
      let currentMarker = this.markers[0] ?? null;
      const frozenStopList = this.dragging && this.dragSectionStops.length
        ? this.dragSectionStops
        : this.parkedSectionStops;
      const frozenStops = frozenStopList.length
        ? new Map(frozenStopList.map((stop) => [stop.target, stop]))
        : null;

      this.markers.forEach((marker) => {
        const section = document.getElementById(marker.dataset.target);
        if (!section) return;
        const frozenStop = frozenStops?.get(section);
        const rootRect = frozenStop ? null : this.scroller.getBoundingClientRect();
        const top = frozenStop
          ? frozenStop.top
          : section.getBoundingClientRect().top - rootRect.top + scrollTop;
        const position = frozenStop?.ratio ?? Math.max(0, Math.min(1, top / scrollable));
        marker.style.setProperty("--marker-position", position.toFixed(4));
        if (frozenStop ? position <= visualProgress + 0.0001 : top <= focusPoint) {
          currentMarker = marker;
        }
      });

      this.markers.forEach((marker) => {
        const isCurrent = marker === currentMarker;
        marker.classList.toggle("is-current", isCurrent);
        if (isCurrent) marker.setAttribute("aria-current", "location");
        else marker.removeAttribute("aria-current");
      });
      if (currentMarker) this.control.setAttribute("aria-valuetext", currentMarker.dataset.target);
    }

    if (this.scroller.classList.contains("is-ready")) {
      if (scrollTop > viewport * 1.02) signalField.pause();
      else signalField.resume();
    }
  }
}

class AboutTyping {
  constructor(section, scroller) {
    this.section = section;
    this.scroller = scroller;
    this.copy = section?.querySelector(".about-copy");
    this.output = section?.querySelector(".about-typed");
    this.caret = this.copy?.querySelector("i");
    this.text = this.copy?.dataset.copy ?? "";
    this.frame = null;
    this.focusFrame = null;
    this.focusing = false;
    this.started = false;
    this.complete = false;
    this.visible = false;
    this.timeBoost = 0;
    this.renderedCharacter = 0;
    this.currentCharacterNode = null;
    this.touchY = null;
    this.characterNodes = [];
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.render = this.render.bind(this);
    this.guardScroll = this.guardScroll.bind(this);
    this.blockScroll = this.blockScroll.bind(this);
    this.blockKeys = this.blockKeys.bind(this);
    this.positionCaret = this.positionCaret.bind(this);

    if (!this.section || !this.copy || !this.output) return;

    this.buildText();
    window.addEventListener("resize", this.positionCaret, { passive: true });

    if (this.reducedMotion) {
      this.section.classList.add("is-visible", "is-active", "is-complete");
      this.setCharacter(this.text.length);
      this.copy.classList.add("is-complete");
      this.complete = true;
      return;
    }

    this.scroller.addEventListener("scroll", this.guardScroll, { passive: true });
    this.scroller.addEventListener("touchstart", (event) => { this.touchY = event.touches[0]?.clientY ?? null; }, { passive: true });

    this.weights = [];
    let total = 0;
    for (const character of this.text) {
      this.weights.push(total);
      if (/[.!?]/.test(character)) total += 4.2;
      else if (/[,;—]/.test(character)) total += 2.5;
      else if (character === " ") total += 0.42;
      else total += 1;
    }
    this.totalWeight = Math.max(1, total);
    const wordCount = this.text.trim().split(/\s+/).filter(Boolean).length;
    const naturalReadingDuration = (wordCount / 190) * 60_000;
    this.duration = Math.max(12_000, Math.min(18_000, naturalReadingDuration));

  }

  buildText() {
    this.output.textContent = "";
    this.characterNodes = [];
    const fragment = document.createDocumentFragment();
    let word = null;

    for (const character of this.text) {
      if (character === "\n") {
        const mobileSpace = document.createElement("span");
        mobileSpace.className = "about-break-space";
        mobileSpace.textContent = " ";
        fragment.append(mobileSpace);
        fragment.append(document.createElement("br"));
        this.characterNodes.push(null);
        word = null;
        continue;
      }

      const characterNode = document.createElement("span");
      characterNode.className = "about-char";
      characterNode.textContent = character;

      if (/\s/.test(character)) {
        characterNode.classList.add("about-char--space");
        fragment.append(characterNode);
        word = null;
      } else {
        if (!word) {
          word = document.createElement("span");
          word.className = "about-word";
          fragment.append(word);
        }
        word.append(characterNode);
      }

      this.characterNodes.push(characterNode);
    }

    this.output.append(fragment);
  }

  getCharacterNode(index, direction = 1) {
    let cursor = index;
    while (cursor >= 0 && cursor < this.characterNodes.length) {
      if (this.characterNodes[cursor]) return this.characterNodes[cursor];
      cursor += direction;
    }
    return null;
  }

  positionCaret() {
    if (!this.caret || !this.copy.classList.contains("is-typing")) return;
    const next = this.getCharacterNode(this.renderedCharacter, 1);
    const previous = this.getCharacterNode(this.renderedCharacter - 1, -1);
    const anchor = next ?? previous;
    if (!anchor) return;

    const copyRect = this.copy.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    const left = (next ? anchorRect.left : anchorRect.right) - copyRect.left;
    const top = anchorRect.top - copyRect.top + Math.max(0, (anchorRect.height - this.caret.offsetHeight) / 2);
    this.caret.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
  }

  setCharacter(character) {
    const nextCharacter = Math.max(0, Math.min(this.text.length, character));
    if (nextCharacter === this.renderedCharacter && this.currentCharacterNode) return;

    if (nextCharacter > this.renderedCharacter) {
      for (let index = this.renderedCharacter; index < nextCharacter; index += 1) {
        this.characterNodes[index]?.classList.add("is-typed");
      }
    } else if (nextCharacter < this.renderedCharacter) {
      for (let index = nextCharacter; index < this.renderedCharacter; index += 1) {
        this.characterNodes[index]?.classList.remove("is-typed");
      }
    }

    this.currentCharacterNode?.classList.remove("is-current");
    this.renderedCharacter = nextCharacter;
    this.currentCharacterNode = this.getCharacterNode(nextCharacter, 1);
    this.currentCharacterNode?.classList.add("is-current");
    this.positionCaret();
  }

  accelerate(amount) {
    if (!this.started || this.complete) return;
    // Discard the arrival gesture, including its momentum. Begin accepting
    // acceleration only after the reader has seen typing at its normal pace.
    if (this.focusing || performance.now() < this.startedAt + 900 || this.renderedCharacter === 0) return;
    this.timeBoost = Math.min(this.duration, this.timeBoost + amount);
    this.section.classList.add("is-scroll-accelerated");
    window.clearTimeout(this.accelerationTimer);
    this.accelerationTimer = window.setTimeout(() => this.section.classList.remove("is-scroll-accelerated"), 180);
  }

  guardScroll() {
    if (!this.scroller.classList.contains("is-ready")) {
      if (this.scroller.scrollTop !== 0) this.scroller.scrollTop = 0;
      return;
    }

    const viewport = this.scroller.clientHeight || window.innerHeight;
    const entrancePoint = this.section.offsetTop - viewport * 0.72;
    if (!this.visible && this.scroller.scrollTop >= entrancePoint) {
      this.visible = true;
      this.section.classList.add("is-visible");
    }
    if (!this.started && this.scroller.scrollTop >= this.section.offsetTop - 1) this.start();
    if (this.started && !this.complete && !this.focusing && Math.abs(this.scroller.scrollTop - this.lockTop) > 1) {
      const lastReadingTop = Math.max(this.lockTop, this.section.offsetTop + this.section.offsetHeight - viewport);
      this.scroller.scrollTop = Math.max(this.lockTop, Math.min(lastReadingTop, this.scroller.scrollTop));
    }
  }

  blockScroll(event) {
    if (this.complete) return;
    const viewport = this.scroller.clientHeight || window.innerHeight;
    if (isCompactViewport() && this.section.offsetHeight > viewport + 2) {
      const touch = event.touches?.[0]?.clientY;
      const delta = "deltaY" in event ? event.deltaY : this.touchY === null ? 0 : this.touchY - touch;
      if (touch !== undefined) this.touchY = touch;
      const end = this.section.offsetTop + this.section.offsetHeight - viewport;
      if ((delta > 0 && this.scroller.scrollTop < end - 2) || (delta < 0 && this.scroller.scrollTop > this.lockTop + 2)) return;
    }
    event.preventDefault();
    const distance = "deltaY" in event ? Math.abs(event.deltaY) : 42;
    this.accelerate(Math.min(1100, 180 + distance * 4.2));
  }

  blockKeys(event) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
      event.preventDefault();
      this.accelerate(720);
    }
  }

  focusAbout() {
    const from = this.scroller.scrollTop;
    const to = this.lockTop;
    const distance = Math.abs(to - from);

    if (distance <= 1) {
      this.scroller.scrollTop = to;
      return 0;
    }

    const duration = Math.min(680, Math.max(420, distance * 0.42));
    const startedAt = performance.now();
    this.focusing = true;

    const settle = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      this.scroller.scrollTop = from + (to - from) * eased;

      if (progress < 1 && !this.complete) {
        this.focusFrame = requestAnimationFrame(settle);
        return;
      }

      this.scroller.scrollTop = to;
      this.focusing = false;
      this.focusFrame = null;
    };

    this.focusFrame = requestAnimationFrame(settle);
    return duration;
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.lockTop = Math.round(this.section.offsetTop);
    this.previousScrollBehavior = this.scroller.style.scrollBehavior;
    this.scroller.style.scrollBehavior = "auto";
    this.scroller.classList.add("is-about-locked");
    this.section.classList.add("is-active", "is-typing");
    this.copy.classList.add("is-typing");
    this.scroller.addEventListener("wheel", this.blockScroll, { passive: false });
    this.scroller.addEventListener("touchmove", this.blockScroll, { passive: false });
    window.addEventListener("keydown", this.blockKeys);
    this.startedAt = performance.now();
    this.focusAbout();
    this.frame = requestAnimationFrame(this.render);
  }

  completeImmediately() {
    if (this.complete) return;
    if (this.frame) cancelAnimationFrame(this.frame);
    if (this.focusFrame) cancelAnimationFrame(this.focusFrame);
    this.frame = null;
    this.focusFrame = null;
    this.focusing = false;
    this.started = true;
    this.visible = true;
    this.setCharacter(this.text.length);
    this.copy.classList.remove("is-typing");
    this.copy.classList.add("is-complete");
    this.section.classList.add("is-visible", "is-active", "is-complete");
    this.section.classList.remove("is-typing");
    this.complete = true;
    this.scroller.classList.remove("is-about-locked");
    if (this.previousScrollBehavior) this.scroller.style.scrollBehavior = this.previousScrollBehavior;
    else this.scroller.style.removeProperty("scroll-behavior");
    this.scroller.removeEventListener("wheel", this.blockScroll);
    this.scroller.removeEventListener("touchmove", this.blockScroll);
    this.scroller.removeEventListener("scroll", this.guardScroll);
    window.removeEventListener("keydown", this.blockKeys);
  }

  render(now) {
    const elapsed = Math.max(0, now - this.startedAt + this.timeBoost);
    const position = Math.min(this.totalWeight, (elapsed / this.duration) * this.totalWeight);
    let character = 0;
    while (character < this.weights.length && this.weights[character] <= position) character += 1;
    this.setCharacter(character);

    if (elapsed < this.duration) {
      this.frame = requestAnimationFrame(this.render);
      return;
    }

    this.setCharacter(this.text.length);
    this.copy.classList.remove("is-typing");
    this.copy.classList.add("is-complete");
    this.section.classList.remove("is-typing");
    this.section.classList.add("is-complete");
    this.complete = true;
    this.scroller.classList.remove("is-about-locked");
    if (this.previousScrollBehavior) this.scroller.style.scrollBehavior = this.previousScrollBehavior;
    else this.scroller.style.removeProperty("scroll-behavior");
    this.scroller.removeEventListener("wheel", this.blockScroll);
    this.scroller.removeEventListener("touchmove", this.blockScroll);
    window.removeEventListener("keydown", this.blockKeys);
    this.scroller.removeEventListener("scroll", this.guardScroll);
  }
}

class AboutPointerField {
  constructor(panel) {
    this.panel = panel;
    this.frame = null;
    this.point = { x: 0.72, y: 0.44 };
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches;

    if (!this.panel || this.reducedMotion) return;

    this.update = this.update.bind(this);
    this.panel.addEventListener("pointermove", (event) => this.move(event), { passive: true });
    this.panel.addEventListener("pointerleave", () => this.panel.classList.remove("is-pointer-active"));
  }

  move(event) {
    const bounds = this.panel.getBoundingClientRect();
    this.point.x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    this.point.y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    this.panel.classList.add("is-pointer-active");
    if (!this.frame) this.frame = requestAnimationFrame(this.update);
  }

  update() {
    this.frame = null;
    this.panel.style.setProperty("--about-pointer-x", `${(this.point.x * 100).toFixed(2)}%`);
    this.panel.style.setProperty("--about-pointer-y", `${(this.point.y * 100).toFixed(2)}%`);
  }
}

class JourneyMotion {
  constructor(section, scroller) {
    this.section = section;
    this.scroller = scroller;
    this.sticky = section?.querySelector(".journey-sticky");
    this.track = section?.querySelector(".journey-track");
    this.stops = [...(section?.querySelectorAll(".journey-stop") ?? [])];
    this.year = section?.querySelector(".journey-live-year");
    this.count = section?.querySelector(".journey-count");
    this.label = section?.querySelector(".journey-label");
    this.frame = null;
    this.renderedScenePosition = null;
    this.lastFrameAt = 0;
    this.activeIndex = -1;
    this.settleFrame = null;
    this.settleTimer = null;
    this.settleToken = 0;
    this.isSettling = false;
    this.navigationBypass = false;
    this.suppressNextActiveAnimation = false;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.mobile = window.matchMedia(compactViewportQuery);

    if (!this.section || !this.sticky || !this.track || !this.stops.length) return;

    this.requestUpdate = this.requestUpdate.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.handleSettleKey = this.handleSettleKey.bind(this);
    this.cancelSettle = this.cancelSettle.bind(this);
    this.settleToNearestStop = this.settleToNearestStop.bind(this);
    this.layout = this.layout.bind(this);
    this.update = this.update.bind(this);
    this.scroller.addEventListener("scroll", this.handleScroll, { passive: true });
    this.scroller.addEventListener("wheel", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("touchstart", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("pointerdown", this.cancelSettle, { passive: true });
    window.addEventListener("keydown", this.handleSettleKey);
    window.addEventListener("resize", this.layout, { passive: true });
    this.reducedMotion.addEventListener?.("change", this.layout);
    this.mobile.addEventListener?.("change", this.layout);
    this.layout();
  }

  get isStatic() {
    return this.reducedMotion.matches || this.mobile.matches;
  }

  layout() {
    if (this.navigationBypass) return;
    this.cancelSettle();
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.renderedScenePosition = null;
    this.lastFrameAt = 0;

    if (this.isStatic) {
      this.section.style.removeProperty("height");
      this.track.style.removeProperty("transform");
      this.activeIndex = -1;
      this.stops.forEach((stop) => {
        stop.classList.add("is-active");
        stop.style.removeProperty("--scene-opacity");
        stop.style.removeProperty("--scene-lift");
        stop.style.removeProperty("--scene-scale");
        stop.style.removeProperty("pointer-events");
      });
      return;
    }

    this.activeIndex = -1;
    this.stops.forEach((stop) => {
      stop.classList.remove("is-active");
      stop.style.removeProperty("--scene-lift");
      stop.style.removeProperty("--scene-scale");
    });

    this.viewportWidth = this.scroller.clientWidth || window.innerWidth;
    this.viewportHeight = this.scroller.clientHeight || window.innerHeight;
    this.sceneCount = Math.max(1, this.stops.length);
    this.sceneStep = this.viewportWidth;
    this.travel = this.sceneStep * Math.max(0, this.sceneCount - 1);
    this.section.style.height = `${Math.round(this.viewportHeight * this.sceneCount)}px`;
    this.update();
  }

  requestUpdate() {
    if (this.frame || this.isStatic || this.navigationBypass) return;
    this.frame = requestAnimationFrame(this.update);
  }

  handleScroll() {
    this.requestUpdate();
    if (
      this.isStatic
      || this.isSettling
      || this.navigationBypass
      || this.scroller.classList.contains("is-guided-navigation")
      || this.scroller.classList.contains("is-about-locked")
      || this.scroller.classList.contains("is-progress-dragging")
    ) return;

    window.clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(this.settleToNearestStop, 140);
  }

  handleSettleKey(event) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
      this.cancelSettle();
    }
  }

  cancelSettle() {
    window.clearTimeout(this.settleTimer);
    this.settleTimer = null;
    this.settleToken += 1;
    if (this.settleFrame) cancelAnimationFrame(this.settleFrame);
    this.settleFrame = null;
    this.isSettling = false;
    this.scroller.classList.remove("is-journey-settling");
  }

  settleToNearestStop() {
    this.settleTimer = null;
    if (
      this.isStatic
      || this.navigationBypass
      || !this.scroller.classList.contains("is-ready")
      || this.scroller.classList.contains("is-guided-navigation")
      || this.scroller.classList.contains("is-about-locked")
      || this.scroller.classList.contains("is-progress-dragging")
    ) return;

    const viewportHeight = this.scroller.clientHeight || window.innerHeight;
    const journeyStart = this.section.offsetTop;
    const journeyDistance = Math.max(1, this.section.offsetHeight - viewportHeight);
    const journeyEnd = journeyStart + journeyDistance;
    const currentTop = this.scroller.scrollTop;
    if (currentTop < journeyStart || currentTop > journeyEnd) return;

    const lastScene = Math.max(0, this.sceneCount - 1);
    if (!lastScene) return;

    const progress = Math.max(0, Math.min(1, (currentTop - journeyStart) / journeyDistance));
    const stopIndex = Math.round(progress * lastScene);
    const destination = journeyStart + (stopIndex / lastScene) * journeyDistance;
    const distance = destination - currentTop;
    const catchRange = viewportHeight * 0.06;
    if (Math.abs(distance) < 1 || Math.abs(distance) > catchRange) return;

    const token = ++this.settleToken;
    const duration = Math.min(320, Math.max(220, 220 + (Math.abs(distance) / catchRange) * 100));
    const startedAt = performance.now();
    this.isSettling = true;
    this.scroller.classList.add("is-journey-settling");

    const settle = (now) => {
      if (token !== this.settleToken) return;
      const settleProgress = Math.min(1, (now - startedAt) / duration);
      const eased = settleProgress ** 3 * (settleProgress * (settleProgress * 6 - 15) + 10);
      this.scroller.scrollTop = currentTop + distance * eased;

      if (settleProgress < 1) {
        this.settleFrame = requestAnimationFrame(settle);
        return;
      }

      this.scroller.scrollTop = destination;
      this.settleFrame = null;
      this.isSettling = false;
      this.scroller.classList.remove("is-journey-settling");
    };

    this.settleFrame = requestAnimationFrame(settle);
  }

  update(now = performance.now()) {
    this.frame = null;
    if (this.isStatic || this.navigationBypass) return;

    const viewportHeight = this.scroller.clientHeight || window.innerHeight;
    const distance = Math.max(1, this.section.offsetHeight - viewportHeight);
    const rawProgress = (this.scroller.scrollTop - this.section.offsetTop) / distance;
    const progress = Math.max(0, Math.min(1, rawProgress));
    const lastScene = Math.max(0, this.sceneCount - 1);
    const linearPosition = progress * lastScene;
    const sceneIndex = Math.min(lastScene, Math.floor(linearPosition));
    const localProgress = linearPosition - sceneIndex;
    const hold = 0.1;
    const transitionProgress = Math.max(0, Math.min(1, (localProgress - hold) / (1 - hold * 2)));
    const easedTransition = transitionProgress ** 3 * (transitionProgress * (transitionProgress * 6 - 15) + 10);
    const targetScenePosition = sceneIndex >= lastScene ? lastScene : sceneIndex + easedTransition;
    const isProgressDragging = this.scroller.classList.contains("is-progress-dragging");

    if (this.renderedScenePosition === null || isProgressDragging) {
      this.renderedScenePosition = targetScenePosition;
    } else {
      const elapsed = this.lastFrameAt ? Math.min(48, Math.max(0, now - this.lastFrameAt)) : 16.67;
      const response = 1 - Math.exp(-elapsed / 130);
      this.renderedScenePosition += (targetScenePosition - this.renderedScenePosition) * response;
      if (Math.abs(targetScenePosition - this.renderedScenePosition) < 0.00035) {
        this.renderedScenePosition = targetScenePosition;
      }
    }
    this.lastFrameAt = now;

    const scenePosition = this.renderedScenePosition;
    const translate = scenePosition * this.sceneStep;
    this.track.style.transform = `translate3d(${-translate.toFixed(3)}px, 0, 0)`;
    this.section.style.setProperty("--journey-progress", progress.toFixed(4));

    this.stops.forEach((stop, index) => {
      const distanceFromScene = Math.abs(index - scenePosition);
      const proximity = Math.max(0, 1 - Math.min(1, distanceFromScene));
      const easedDistance = (1 - proximity) ** 2 * (3 - 2 * (1 - proximity));
      stop.style.setProperty("--scene-opacity", (0.14 + proximity * 0.86).toFixed(4));
      stop.style.setProperty("--scene-lift", `${(easedDistance * 14).toFixed(3)}px`);
      stop.style.pointerEvents = distanceFromScene < 0.48 ? "auto" : "none";
    });

    const closestIndex = Math.max(0, Math.min(this.sceneCount - 1, Math.round(scenePosition)));
    this.setActive(closestIndex, !isProgressDragging);

    if (Math.abs(targetScenePosition - this.renderedScenePosition) >= 0.00035) {
      this.frame = requestAnimationFrame(this.update);
    }
  }

  setNavigationBypass(enabled) {
    if (this.navigationBypass === enabled || this.isStatic) return;
    this.cancelSettle();
    this.navigationBypass = enabled;
    this.section.classList.toggle("is-navigation-passing", enabled);

    if (!enabled) {
      this.suppressNextActiveAnimation = true;
      this.layout();
      return;
    }

    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.renderedScenePosition = 0;
    this.lastFrameAt = 0;
    this.track.style.transform = "translate3d(0, 0, 0)";
    this.section.style.setProperty("--journey-progress", "0");
    this.stops.forEach((stop, index) => {
      stop.style.setProperty("--scene-opacity", index === 0 ? "1" : "0");
      stop.style.setProperty("--scene-lift", "0px");
      stop.style.pointerEvents = "none";
    });
    this.activeIndex = -1;
    this.setActive(0, false);
  }

  setActive(index, animate = true) {
    if (index === this.activeIndex) return;
    const shouldAnimate = animate && !this.suppressNextActiveAnimation;
    this.suppressNextActiveAnimation = false;
    this.activeIndex = index;
    this.stops.forEach((stop, stopIndex) => stop.classList.toggle("is-active", stopIndex === index));
    const active = this.stops[index];
    this.year.textContent = active.dataset.year;
    this.count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(this.stops.length).padStart(2, "0")}`;
    this.label.textContent = active.dataset.label;
    [this.year, this.count, this.label].forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel());
      if (!shouldAnimate) return;
      element.animate(
        [
          { opacity: 0, transform: element === this.year ? "translate3d(18px, -50%, 0)" : "translateY(4px)" },
          { opacity: 1, transform: element === this.year ? "translate3d(0, -50%, 0)" : "translateY(0)" },
        ],
        { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  }
}

class ProjectsReveal {
  constructor(section, scroller) {
    this.section = section;
    this.scroller = scroller;
    this.intro = section?.querySelector(".projects-intro");
    this.cases = [...(section?.querySelectorAll(".project-case") ?? [])];
    this.panels = [this.intro, ...this.cases].filter(Boolean);
    this.frame = null;
    this.settleFrame = null;
    this.settleTimer = null;
    this.settleToken = 0;
    this.isSettling = false;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!this.section || !this.scroller || !this.cases.length) return;

    this.requestUpdate = this.requestUpdate.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.cancelSettle = this.cancelSettle.bind(this);
    this.handleSettleKey = this.handleSettleKey.bind(this);
    this.settleToNearestCase = this.settleToNearestCase.bind(this);
    this.update = this.update.bind(this);

    if (this.reducedMotion.matches) {
      this.cases.forEach((projectCase) => projectCase.classList.add("is-revealed", "is-current"));
      return;
    }

    if ("IntersectionObserver" in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add("is-revealed");
          });
        },
        {
          root: this.scroller,
          threshold: 0.16,
          rootMargin: "-8% 0px -8% 0px",
        },
      );
      this.cases.forEach((projectCase) => this.observer.observe(projectCase));
    } else {
      this.cases.forEach((projectCase) => projectCase.classList.add("is-revealed"));
    }

    this.scroller.classList.remove("is-projects-snap");
    this.scroller.addEventListener("scroll", this.handleScroll, { passive: true });
    this.scroller.addEventListener("wheel", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("touchstart", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("pointerdown", this.cancelSettle, { passive: true });
    window.addEventListener("keydown", this.handleSettleKey);
    window.addEventListener("resize", this.requestUpdate, { passive: true });
    this.update();
  }

  handleScroll() {
    this.requestUpdate();
    if (
      this.isSettling
      || this.scroller.classList.contains("is-guided-navigation")
      || this.scroller.classList.contains("is-progress-dragging")
      || this.scroller.classList.contains("is-project-detail-open")
    ) return;
    window.clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(this.settleToNearestCase, 130);
  }

  handleSettleKey(event) {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
      this.cancelSettle();
    }
  }

  cancelSettle() {
    window.clearTimeout(this.settleTimer);
    this.settleTimer = null;
    this.settleToken += 1;
    if (this.settleFrame) cancelAnimationFrame(this.settleFrame);
    this.settleFrame = null;
    this.isSettling = false;
    this.scroller.classList.remove("is-project-settling");
  }

  getCaseTop(projectCase) {
    const rootRect = this.scroller.getBoundingClientRect();
    return projectCase.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop;
  }

  settleToNearestCase() {
    this.settleTimer = null;
    if (
      !this.scroller.classList.contains("is-ready")
      || this.scroller.classList.contains("is-guided-navigation")
      || this.scroller.classList.contains("is-about-locked")
      || this.scroller.classList.contains("is-progress-dragging")
      || this.scroller.classList.contains("is-project-detail-open")
    ) return;

    const viewportHeight = this.scroller.clientHeight || window.innerHeight;
    const currentTop = this.scroller.scrollTop;
    const fittingPanels = this.panels.filter((panel) => panel.offsetHeight > 0 && panel.offsetHeight <= viewportHeight + 2);
    if (!fittingPanels.length) return;
    const panelTops = fittingPanels.map((panel) => this.getCaseTop(panel));
    const firstTop = panelTops[0];
    const lastTop = panelTops[panelTops.length - 1];

    const catchRange = viewportHeight * 0.12;
    if (currentTop < firstTop - catchRange || currentTop > lastTop + catchRange) return;

    const destination = panelTops.reduce((nearest, candidate) => (
      Math.abs(candidate - currentTop) < Math.abs(nearest - currentTop) ? candidate : nearest
    ));
    const distance = destination - currentTop;
    if (Math.abs(distance) < 1 || Math.abs(distance) > catchRange) return;

    const token = ++this.settleToken;
    const duration = Math.min(440, Math.max(260, 260 + (Math.abs(distance) / viewportHeight) * 900));
    const startedAt = performance.now();
    this.isSettling = true;
    this.scroller.classList.add("is-project-settling");

    const settle = (now) => {
      if (token !== this.settleToken) return;
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
      this.scroller.scrollTop = currentTop + distance * eased;

      if (progress < 1) {
        this.settleFrame = requestAnimationFrame(settle);
        return;
      }

      this.scroller.scrollTop = destination;
      this.settleFrame = null;
      this.isSettling = false;
      this.scroller.classList.remove("is-project-settling");
    };

    this.settleFrame = requestAnimationFrame(settle);
  }

  requestUpdate() {
    if (!this.frame) this.frame = requestAnimationFrame(this.update);
  }

  update() {
    this.frame = null;

    const rootRect = this.scroller.getBoundingClientRect();
    const viewportHeight = this.scroller.clientHeight || window.innerHeight;
    const viewportCenter = rootRect.top + viewportHeight / 2;
    let closestCase = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    this.cases.forEach((projectCase) => {
      if (!projectCase.offsetHeight) return;
      const rect = projectCase.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (rootRect.bottom - rect.top) / (viewportHeight + rect.height)));
      const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);

      projectCase.style.setProperty("--case-progress", progress.toFixed(4));
      if (distance < closestDistance) {
        closestDistance = distance;
        closestCase = projectCase;
      }
    });

    this.cases.forEach((projectCase) => {
      const isCurrent = projectCase === closestCase && closestDistance < viewportHeight * 0.9;
      projectCase.classList.toggle("is-current", isCurrent);
    });
  }
}

class ProjectDetailPanels {
  constructor(section, scroller) {
    this.section = section;
    this.scroller = scroller;
    this.panels = [...(section?.querySelectorAll(".project-system-shell") ?? [])];
    this.openPanel = null;
    this.touchY = null;
    this.lockFrame = null;

    if (!this.section || !this.scroller || !this.panels.length) return;

    this.handleOutsidePointer = this.handleOutsidePointer.bind(this);
    this.handleKey = this.handleKey.bind(this);
    this.handleWheel = this.handleWheel.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);

    this.panels.forEach((panel) => {
      const button = panel.querySelector(".project-detail-toggle");
      if (!button) return;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.toggle(panel);
      });
      panel.querySelector(".project-system")?.addEventListener("click", () => {
        if (!panel.classList.contains("is-detail-open")) button.click();
      });
    });

    document.addEventListener("pointerdown", this.handleOutsidePointer);
    window.addEventListener("keydown", this.handleKey);
    this.scroller.addEventListener("wheel", this.handleWheel, { passive: false, capture: true });
    this.scroller.addEventListener("touchstart", this.handleTouchStart, { passive: true, capture: true });
    this.scroller.addEventListener("touchmove", this.handleTouchMove, { passive: false, capture: true });
  }

  toggle(panel) {
    if (panel === this.openPanel) this.close(panel);
    else this.open(panel);
  }

  stabilizeScroll(lockedTop = this.scroller.scrollTop, duration = 820) {
    if (this.lockFrame) cancelAnimationFrame(this.lockFrame);
    const until = performance.now() + duration;

    const hold = (now) => {
      if (Math.abs(this.scroller.scrollTop - lockedTop) > 0.5) {
        this.scroller.scrollTop = lockedTop;
      }
      if (now < until) this.lockFrame = requestAnimationFrame(hold);
      else this.lockFrame = null;
    };

    this.lockFrame = requestAnimationFrame(hold);
  }

  open(panel) {
    if (this.openPanel && this.openPanel !== panel) this.close(this.openPanel, false);
    projectsReveal?.cancelSettle?.();
    const lockedTop = this.scroller.scrollTop;

    const projectCase = panel.closest(".project-case");
    const frame = panel.querySelector(".project-system");
    const button = panel.querySelector(".project-detail-toggle");
    const content = panel.querySelector(".project-detail-content");
    const label = button?.querySelector("span");

    this.openPanel = panel;
    this.section.classList.add("has-open-project-detail");
    this.scroller.classList.add("is-project-detail-open");
    projectCase?.classList.add("is-detail-focused");
    panel.classList.add("is-detail-open");
    frame?.classList.add("is-detail-open");
    button?.setAttribute("aria-expanded", "true");
    content?.setAttribute("aria-hidden", "false");
    if (label) label.textContent = "Close";
    this.stabilizeScroll(lockedTop);
    content?.focus({ preventScroll: true });
  }

  close(panel = this.openPanel, restoreFocus = false) {
    if (!panel) return;
    const lockedTop = this.scroller.scrollTop;

    const projectCase = panel.closest(".project-case");
    const frame = panel.querySelector(".project-system");
    const button = panel.querySelector(".project-detail-toggle");
    const content = panel.querySelector(".project-detail-content");
    const label = button?.querySelector("span");

    projectCase?.classList.remove("is-detail-focused");
    panel.classList.remove("is-detail-open");
    frame?.classList.remove("is-detail-open");
    button?.setAttribute("aria-expanded", "false");
    content?.setAttribute("aria-hidden", "true");
    if (label) label.textContent = "Know more";
    if (content) window.setTimeout(() => {
      if (!panel.classList.contains("is-detail-open")) content.scrollTop = 0;
    }, 720);
    if (this.openPanel === panel) this.openPanel = null;
    if (!this.openPanel) {
      this.section.classList.remove("has-open-project-detail");
      this.scroller.classList.remove("is-project-detail-open");
    }
    this.stabilizeScroll(lockedTop);
    if (restoreFocus) button?.focus({ preventScroll: true });
  }

  handleOutsidePointer(event) {
    const frame = this.openPanel?.querySelector(".project-system");
    if (this.openPanel && frame && !frame.contains(event.target)) {
      this.close(this.openPanel, false);
    }
  }

  handleKey(event) {
    if (!this.openPanel) return;

    if (event.key === "Escape") {
      event.preventDefault();
      this.close(this.openPanel, true);
      return;
    }

    const content = this.openPanel.querySelector(".project-detail-content");
    if (!content) return;
    const page = Math.max(80, content.clientHeight * 0.82);
    let destination = null;

    if (event.key === "ArrowDown") destination = content.scrollTop + 44;
    else if (event.key === "ArrowUp") destination = content.scrollTop - 44;
    else if (event.key === "PageDown" || (event.key === " " && !event.shiftKey)) destination = content.scrollTop + page;
    else if (event.key === "PageUp" || (event.key === " " && event.shiftKey)) destination = content.scrollTop - page;
    else if (event.key === "Home") destination = 0;
    else if (event.key === "End") destination = content.scrollHeight;

    if (destination === null) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    content.scrollTo({ top: destination, behavior: "smooth" });
  }

  handleWheel(event) {
    if (!this.openPanel) return;
    const content = this.openPanel.querySelector(".project-detail-content");
    if (!content) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    const multiplier = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? content.clientHeight : 1;
    content.scrollTop += event.deltaY * multiplier;
  }

  handleTouchStart(event) {
    if (!this.openPanel || event.touches.length !== 1) return;
    this.touchY = event.touches[0].clientY;
  }

  handleTouchMove(event) {
    if (!this.openPanel || this.touchY === null || event.touches.length !== 1) return;
    const content = this.openPanel.querySelector(".project-detail-content");
    if (!content) return;

    const currentY = event.touches[0].clientY;
    const delta = this.touchY - currentY;
    this.touchY = currentY;
    event.preventDefault();
    event.stopImmediatePropagation();
    content.scrollTop += delta;
  }
}

class DopamineTimer {
  constructor(section) {
    this.section = section;
    this.output = section?.querySelector(".dopamine-countdown");
    this.duration = 60;
    this.started = false;
    this.startedAt = 0;
    this.frame = null;
    this.lastRendered = null;

    if (!this.section || !this.output) return;

    this.tick = this.tick.bind(this);
    this.observe = new MutationObserver(() => {
      if (this.section.classList.contains("is-current")) this.start();
      else if (this.frame) {
        cancelAnimationFrame(this.frame);
        this.frame = null;
      }
    });
    this.observe.observe(this.section, { attributes: true, attributeFilter: ["class"] });
    this.render(this.duration);
    if (this.section.classList.contains("is-current")) this.start();
  }

  render(seconds) {
    if (seconds === this.lastRendered) return;
    this.lastRendered = seconds;
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    this.output.textContent = `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  start() {
    if (!this.started) {
      this.started = true;
      this.startedAt = performance.now();
      this.section.classList.add("is-timer-running");
    }
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  tick(now) {
    this.frame = null;
    if (!this.section.classList.contains("is-current")) return;
    const elapsed = Math.max(0, now - this.startedAt) / 1000;
    const cyclePosition = elapsed % (this.duration + 1);
    const remaining = Math.max(0, Math.ceil(this.duration - cyclePosition));
    const progress = Math.max(0, 1 - Math.min(cyclePosition, this.duration) / this.duration);
    this.section.style.setProperty("--timer-progress", progress.toFixed(5));
    this.render(remaining);
    this.frame = requestAnimationFrame(this.tick);
  }
}

class SiteHeaderState {
  constructor(header, scroller) {
    this.header = header;
    this.scroller = scroller;
    this.brand = header?.querySelector(".brand");
    this.links = [...(header?.querySelectorAll('nav a[href^="#"]') ?? [])];
    this.sections = ["home", "about", "journey", "projects", "toolkit", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    this.frame = null;
    this.currentId = "";
    this.navigationId = null;

    if (!this.header || !this.scroller || !this.sections.length) return;

    this.nav = this.header.querySelector("nav");
    this.indicator = document.createElement("span");
    this.indicator.className = "nav-travel-line";
    this.indicator.setAttribute("aria-hidden", "true");
    this.nav.append(this.indicator);
    this.nav.classList.add("has-travel-line");
    this.lineAnimation = null;
    this.lineTarget = null;
    this.mobileLayout = window.matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 520px)");
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.requestUpdate = this.requestUpdate.bind(this);
    this.update = this.update.bind(this);
    this.scroller.addEventListener("scroll", this.requestUpdate, { passive: true });
    window.addEventListener("resize", () => {
      this.lineTarget = null;
      this.requestUpdate();
    }, { passive: true });
    document.fonts?.ready.then(() => {
      this.lineTarget = null;
      this.requestUpdate();
    });
    this.update();
  }

  beginNavigation(target) {
    this.navigationId = target.closest("#about, #journey, #projects, #toolkit, #contact")?.id || "home";
    this.update();
  }

  endNavigation() {
    this.navigationId = null;
    this.requestUpdate();
  }

  moveLine(link) {
    if (this.mobileLayout.matches || !link) {
      this.lineAnimation?.cancel();
      this.lineAnimation = null;
      this.nav.classList.remove("is-line-travelling");
      this.indicator.style.opacity = "0";
      this.lineTarget = null;
      return;
    }
    const navRect = this.nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const padding = getComputedStyle(link);
    const left = linkRect.left - navRect.left + parseFloat(padding.paddingLeft);
    const width = linkRect.width - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
    const top = linkRect.bottom - navRect.top - 4;
    const target = `${left}:${width}:${top}`;
    if (this.lineTarget === target) return;
    const previous = this.indicator.getBoundingClientRect();
    const visible = this.lineTarget !== null;
    this.lineAnimation?.cancel();
    this.indicator.style.top = `${top}px`;
    const destination = `translateX(${left}px) scaleX(${width})`;
    this.indicator.style.transform = destination;
    this.lineTarget = target;
    if (!visible || this.reducedMotion.matches) {
      this.nav.classList.remove("is-line-travelling");
      this.indicator.style.opacity = "0";
      return;
    }

    // Lead with one edge, then draw the trailing edge into the new label.
    // Reading the visible bounds keeps rapid retargeting continuous.
    this.nav.classList.add("is-line-travelling");
    this.indicator.style.opacity = "1";
    const origin = previous.left - navRect.left;
    const bridgeLeft = Math.min(origin, left);
    const bridgeWidth = Math.max(origin + previous.width, left + width) - bridgeLeft;
    this.lineAnimation = this.indicator.animate([
      { transform: `translateX(${origin}px) scaleX(${previous.width})`, offset: 0, easing: "cubic-bezier(.22,.7,.25,1)" },
      { transform: `translateX(${bridgeLeft}px) scaleX(${bridgeWidth})`, offset: 0.48, easing: "cubic-bezier(.45,0,.2,1)" },
      { transform: destination, offset: 1 },
    ], { duration: 580, fill: "none" });
    this.lineAnimation.onfinish = () => {
      // Hand back to the original underline and hover effects without a fade.
      this.nav.classList.remove("is-line-travelling");
      this.indicator.style.opacity = "0";
      this.lineAnimation = null;
    };
  }

  requestUpdate() {
    if (!this.frame) this.frame = requestAnimationFrame(this.update);
  }

  update() {
    this.frame = null;
    const viewport = this.scroller.clientHeight || window.innerHeight;
    const focusPoint = this.scroller.scrollTop + viewport * 0.38;
    const rootRect = this.scroller.getBoundingClientRect();
    let current = this.sections[0];

    this.sections.forEach((section) => {
      const top = section.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop;
      if (top <= focusPoint) current = section;
    });

    const currentId = this.navigationId || current?.id;
    if (!currentId) return;
    this.moveLine(this.links.find((link) => link.getAttribute("href") === `#${currentId}`));
    if (currentId === this.currentId) return;
    this.currentId = currentId;
    this.header.dataset.currentSection = this.currentId;

    const homeIsCurrent = this.currentId === "home";
    this.brand?.classList.toggle("is-current", homeIsCurrent);
    if (homeIsCurrent) this.brand?.setAttribute("aria-current", "page");
    else this.brand?.removeAttribute("aria-current");

    this.links.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${this.currentId}`;
      link.classList.toggle("is-current", isCurrent);
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
}

class AboutSettle {
  constructor(section, scroller, typing) {
    this.section = section;
    this.scroller = scroller;
    this.typing = typing;
    this.timer = null;
    this.frame = null;
    this.token = 0;
    this.isSettling = false;

    if (!this.section || !this.scroller) return;

    this.handleScroll = this.handleScroll.bind(this);
    this.cancelSettle = this.cancelSettle.bind(this);
    this.settle = this.settle.bind(this);

    this.scroller.addEventListener("scroll", this.handleScroll, { passive: true });
    this.scroller.addEventListener("wheel", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("touchstart", this.cancelSettle, { passive: true });
    this.scroller.addEventListener("pointerdown", this.cancelSettle, { passive: true });
  }

  getTop() {
    const rootRect = this.scroller.getBoundingClientRect();
    return this.section.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop;
  }

  handleScroll() {
    if (
      this.isSettling
      || !this.typing?.complete
      || this.scroller.classList.contains("is-guided-navigation")
      || this.scroller.classList.contains("is-about-locked")
    ) return;

    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.settle, 130);
  }

  cancelSettle() {
    window.clearTimeout(this.timer);
    this.timer = null;
    this.token += 1;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.isSettling = false;
    this.scroller.classList.remove("is-about-settling");
  }

  settle() {
    this.timer = null;
    if (
      !this.typing?.complete
      || !this.scroller.classList.contains("is-ready")
      || this.scroller.classList.contains("is-guided-navigation")
    ) return;

    const viewport = this.scroller.clientHeight || window.innerHeight;
    if (this.section.offsetHeight > viewport + 2) return;
    const from = this.scroller.scrollTop;
    const destination = this.getTop();
    const distance = destination - from;
    const catchRange = viewport * 0.12;
    if (Math.abs(distance) < 1 || Math.abs(distance) > catchRange) return;

    const token = ++this.token;
    const duration = Math.min(420, Math.max(260, 250 + (Math.abs(distance) / viewport) * 900));
    const startedAt = performance.now();
    this.isSettling = true;
    this.scroller.classList.add("is-about-settling");

    const move = (now) => {
      if (token !== this.token) return;
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
      this.scroller.scrollTop = from + distance * eased;

      if (progress < 1) {
        this.frame = requestAnimationFrame(move);
        return;
      }

      this.scroller.scrollTop = destination;
      this.frame = null;
      this.isSettling = false;
      this.scroller.classList.remove("is-about-settling");
    };

    this.frame = requestAnimationFrame(move);
  }
}

class ScreenNavigation {
  constructor(scroller, root, typing, cancellers = []) {
    this.scroller = scroller;
    this.root = root;
    this.typing = typing;
    this.cancellers = cancellers;
    this.control = document.querySelector(".screen-navigation");
    this.up = this.control?.querySelector(".screen-navigation-button--up");
    this.down = this.control?.querySelector(".screen-navigation-button--down");
    this.stops = [
      document.getElementById("home"),
      document.getElementById("about"),
      document.getElementById("journey"),
      document.querySelector(".projects-intro"),
      ...document.querySelectorAll(".project-case"),
      document.getElementById("toolkit"),
      document.getElementById("contact"),
    ].filter(Boolean);
    this.frame = null;
    this.currentIndex = 0;
    this.moving = false;

    if (!this.control || !this.up || !this.down || this.stops.length < 2) return;

    this.requestUpdate = this.requestUpdate.bind(this);
    this.update = this.update.bind(this);
    this.move = this.move.bind(this);

    this.up.addEventListener("click", () => this.move(-1));
    this.down.addEventListener("click", () => this.move(1));
    this.scroller.addEventListener("scroll", this.requestUpdate, { passive: true });
    window.addEventListener("resize", this.requestUpdate, { passive: true });
    this.update();
  }

  getTop(element) {
    const rootRect = this.scroller.getBoundingClientRect();
    return element.getBoundingClientRect().top - rootRect.top + this.scroller.scrollTop;
  }

  requestUpdate() {
    if (!this.frame) this.frame = requestAnimationFrame(this.update);
  }

  update() {
    this.frame = null;
    const top = this.scroller.scrollTop;
    const viewport = this.scroller.clientHeight || window.innerHeight;
    const stops = this.stops.map((element) => ({ element, top: this.getTop(element) }));
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    stops.forEach((stop, index) => {
      const distance = Math.abs(stop.top - top);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    const journeyIndex = this.stops.findIndex((element) => element.id === "journey");
    const projectsIndex = this.stops.findIndex((element) => element.classList.contains("projects-intro"));
    if (journeyIndex >= 0 && projectsIndex >= 0) {
      const journeyTop = stops[journeyIndex].top;
      const projectsTop = stops[projectsIndex].top;
      if (top >= journeyTop - viewport * 0.45 && top < projectsTop - viewport * 0.45) {
        nearestIndex = journeyIndex;
      }
    }

    this.currentIndex = nearestIndex;
    const isHome = nearestIndex === 0;
    const isLast = nearestIndex >= stops.length - 1;
    this.control.classList.add("is-visible");
    this.up.classList.toggle("is-hidden", isHome);
    this.down.classList.toggle("is-hidden", isLast);
    if (!this.moving) {
      this.up.disabled = isHome;
      this.down.disabled = isLast;
    }
  }

  async move(direction) {
    if (this.moving) return;
    const destinationIndex = Math.max(0, Math.min(this.stops.length - 1, this.currentIndex + direction));
    if (destinationIndex === this.currentIndex) return;

    this.cancellers.forEach((controller) => controller?.cancelSettle?.());
    if (this.typing?.started && !this.typing.complete) this.typing.completeImmediately();
    this.moving = true;
    this.control.classList.add("is-moving");
    this.up.disabled = true;
    this.down.disabled = true;

    try {
      await navigateWithScreenControls(this.stops[destinationIndex], direction);
    } finally {
      this.moving = false;
      this.control.classList.remove("is-moving");
      this.update();
    }
  }
}

const signalField = new SignalField(document.querySelector(".signal-canvas"));
window.portfolioPageTransition?.setPaletteSource(() => ({
  elapsed: Math.max(0, performance.now() - signalField.startedAt),
  rgb: stage.style.getPropertyValue('--active-rgb').trim(),
}));
const rippleField = new RippleField(document.querySelector(".ripple-canvas"));
const portfolioScroll = new PortfolioScroll(homepage, stage);
const aboutTyping = new AboutTyping(document.querySelector(".about-section"), homepage);
const aboutPointerField = new AboutPointerField(document.querySelector(".about-panel"));
const journeyMotion = new JourneyMotion(document.querySelector(".journey-section"), homepage);
const projectsReveal = new ProjectsReveal(document.querySelector(".projects-section"), homepage);
const projectDetailPanels = new ProjectDetailPanels(document.querySelector(".projects-section"), homepage);
const dopamineTimer = new DopamineTimer(document.querySelector(".project-case--dopamine"));
const aboutSettle = new AboutSettle(document.querySelector(".about-section"), homepage, aboutTyping);
const siteHeaderState = new SiteHeaderState(document.querySelector(".site-header"), homepage);
const screenNavigation = new ScreenNavigation(
  homepage,
  stage,
  aboutTyping,
  [aboutSettle, journeyMotion, projectsReveal],
);

const timings = {
  arrival: 620,
  pulse: 1560,
  pulseHold: 120,
  unfold: 1320,
  hold: 360,
  drop: 720,
  reveal: 2300,
  retract: 1120,
  retractHold: 180,
};

let runToken = 0;
let introTransitioning = true;
let pendingIntroTarget = null;

function queueIntroNavigation(target) {
  if (!introTransitioning && homepage.classList.contains("is-ready")) return false;
  pendingIntroTarget = target;
  return true;
}

function releaseIntroNavigation() {
  introTransitioning = false;
  const target = pendingIntroTarget;
  pendingIntroTarget = null;
  if (target) navigateThroughSite(target);
}

const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));
const introNavigationKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

function blockIntroScroll(event) {
  if (!homepage.classList.contains("is-ready")) event.preventDefault();
}

function blockIntroKeys(event) {
  if (!homepage.classList.contains("is-ready") && introNavigationKeys.has(event.key)) {
    event.preventDefault();
  }
}

window.addEventListener("wheel", blockIntroScroll, { passive: false });
window.addEventListener("touchmove", blockIntroScroll, { passive: false });
window.addEventListener("keydown", blockIntroKeys);

// A stray Alt press must not activate the browser's menu/focus navigation.
function ignoreStandaloneAlt(event) {
  if (event.key === "Alt" && !event.ctrlKey && !event.metaKey && !event.shiftKey) event.preventDefault();
}
window.addEventListener("keydown", ignoreStandaloneAlt, true);
window.addEventListener("keyup", ignoreStandaloneAlt, true);

function measureWordmark() {
  if (anchors.length !== 2) return;
  wordmark.classList.add("is-measuring");
  const markRect = wordmark.getBoundingClientRect();
  const firstRect = anchors[0].getBoundingClientRect();
  const secondRect = anchors[1].getBoundingClientRect();
  const groupWidth = firstRect.width + secondRect.width;
  const firstTarget = markRect.left + (markRect.width - groupWidth) / 2;
  const secondTarget = firstTarget + firstRect.width;
  anchors[0].style.setProperty("--collapse-x", `${firstTarget - firstRect.left}px`);
  anchors[1].style.setProperty("--collapse-x", `${secondTarget - secondRect.left}px`);
  wordmark.classList.remove("is-measuring");
}

function prepareWordmark() {
  wordmark.classList.add("is-resetting");
  measureWordmark();
  void wordmark.offsetWidth;
  wordmark.classList.remove("is-resetting");
}

function bindOverlayToHome() {
  if (heroOverlay.parentElement !== heroSection) heroSection.append(heroOverlay);
  heroOverlay.classList.add("is-home-bound");
}

function releaseOverlayToStage() {
  heroOverlay.classList.remove("is-home-bound");
  if (heroOverlay.parentElement !== stage) stage.insertBefore(heroOverlay, water);
}

function resetSequence() {
  runToken += 1;
  introTransitioning = true;
  cancelGuidedNavigation();
  stage.classList.add("is-intro-black");
  releaseOverlayToStage();
  stage.classList.remove("is-site-ready");
  signalField.reset();
  rippleField.reset();
  homepage.classList.remove("is-revealing", "is-ready");
  homepage.scrollTop = 0;
  portfolioScroll.resetProgress();
  wordmark.classList.remove("is-arriving", "is-visible", "is-writing", "is-expanded", "is-pulsing", "is-settled");
  water.classList.remove("is-dropping", "is-impacting");
  replay.classList.remove("is-visible");
  homepage.getAnimations().forEach((animation) => animation.cancel());
  siteHeader?.getAnimations().forEach((animation) => animation.cancel());
  siteHeader?.classList.remove("is-revealing");
  homepage.style.clipPath = "circle(0 at 50% 50%)";
  if (siteHeader) siteHeader.style.clipPath = "circle(0 at 50vw 50vh)";
  prepareWordmark();
  void homepage.offsetWidth;
  return runToken;
}

async function runForwardSequence(token, arrive = true, opening = "pulse") {
  const active = () => token === runToken;

  wordmark.classList.remove("is-arriving", "is-pulsing");
  void wordmark.offsetWidth;
  if (opening === "writing") {
    wordmark.classList.add("is-writing");
    await wait(940);
    if (!active()) return;
    wordmark.classList.add("is-visible");
    wordmark.classList.remove("is-writing");
    await wait(140);
    if (!active()) return;
  } else {
  if (arrive) {
    wordmark.classList.add("is-arriving");
    await wait(timings.arrival);
    if (!active()) return;
  }

  wordmark.classList.add("is-visible");
  wordmark.classList.remove("is-arriving");
  wordmark.classList.add("is-pulsing");
  await wait(timings.pulse);
  if (!active()) return;
  wordmark.classList.remove("is-pulsing");
  await wait(timings.pulseHold);
  if (!active()) return;
  }

  wordmark.classList.add("is-expanded");
  await wait(timings.unfold);
  if (!active()) return;

  wordmark.classList.add("is-settled");
  await wait(timings.hold);
  if (!active()) return;

  water.classList.add("is-dropping");
  await wait(timings.drop);
  if (!active()) return;

  water.classList.add("is-impacting");
  stage.classList.remove("is-intro-black");
  homepage.classList.add("is-revealing");
  siteHeader?.classList.add("is-revealing");
  signalField.start(60, 0.82);
  rippleField.start(timings.reveal);
  const backgroundReveal = homepage.animate(
    [
      { clipPath: "circle(0 at 50% 50%)" },
      { clipPath: "circle(62vmax at 50% 50%)" },
    ],
    {
      duration: timings.reveal,
      easing: "cubic-bezier(0.32, 0, 0.15, 1)",
      fill: "forwards",
    },
  );
  stage.dispatchEvent(new CustomEvent("intro:reveal", { detail: { animation: backgroundReveal } }));
  siteHeader?.animate(
    [
      { clipPath: "circle(0 at 50vw 50vh)" },
      { clipPath: "circle(62vmax at 50vw 50vh)" },
    ],
    {
      duration: timings.reveal,
      easing: "cubic-bezier(0.32, 0, 0.15, 1)",
      fill: "forwards",
    },
  );

  await wait(timings.reveal);
  if (!active()) return;

  homepage.style.clipPath = "circle(62vmax at 50% 50%)";
  if (siteHeader) siteHeader.style.clipPath = "circle(62vmax at 50vw 50vh)";
  homepage.classList.remove("is-revealing");
  bindOverlayToHome();
  homepage.scrollTop = 0;
  homepage.classList.add("is-ready");
  stage.classList.add("is-site-ready");
  siteHeader?.classList.remove("is-revealing");
  portfolioScroll.update();
  signalField.setFrameRate(60);
  rippleField.reset();
  water.classList.remove("is-dropping", "is-impacting");
  replay.classList.add("is-visible");
  releaseIntroNavigation();
}

function playSequence(opening = "pulse") {
  const token = resetSequence();
  return runForwardSequence(token, true, opening);
}

async function replaySequence() {
  const token = ++runToken;
  introTransitioning = true;
  cancelGuidedNavigation();
  const active = () => token === runToken;

  replay.classList.remove("is-visible");
  stage.classList.remove("is-site-ready");
  homepage.classList.remove("is-ready");
  homepage.scrollTop = 0;
  releaseOverlayToStage();
  rippleField.reset();
  water.classList.remove("is-dropping", "is-impacting");
  homepage.classList.remove("is-revealing");
  homepage.getAnimations().forEach((animation) => animation.cancel());
  siteHeader?.getAnimations().forEach((animation) => animation.cancel());
  siteHeader?.classList.remove("is-revealing");
  if (siteHeader) siteHeader.style.clipPath = "circle(0 at 50vw 50vh)";
  signalField.setFrameRate(60);
  signalField.detailScale = 0.82;

  wordmark.classList.remove("is-arriving", "is-writing", "is-pulsing", "is-settled");
  wordmark.classList.add("is-visible");
  wordmark.classList.remove("is-expanded");

  const closeAnimation = homepage.animate(
    [
      { clipPath: "circle(62vmax at 50% 50%)" },
      { clipPath: "circle(0 at 50% 50%)" },
    ],
    {
      duration: timings.retract,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    },
  );

  await wait(timings.retract);
  if (!active()) return;

  stage.classList.add("is-intro-black");
  closeAnimation.cancel();
  homepage.style.clipPath = "circle(0 at 50% 50%)";
  signalField.reset();

  await wait(timings.retractHold);
  if (!active()) return;

  await runForwardSequence(token, false);
}

replay.addEventListener("click", replaySequence);
let returningFromContact = false;
document.querySelector(".contact-back")?.addEventListener("click", async (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();
  if (returningFromContact || !homepage.classList.contains("is-ready")) return;
  returningFromContact = true;
  introTransitioning = true;
  cancelGuidedNavigation();
  if (aboutTyping.started && !aboutTyping.complete) aboutTyping.completeImmediately();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    const fade = { duration: 240, easing: "ease-in-out", fill: "forwards" };
    const exit = homepage.animate([{ opacity: 1 }, { opacity: 0 }], fade);
    siteHeader?.animate([{ opacity: 1 }, { opacity: 0 }], fade);
    await exit.finished.catch(() => {});
  }
  try {
    if (reduced) {
      introTransitioning = false;
      await navigateThroughSite(document.getElementById("home"));
    } else {
      await playSequence("writing");
    }
  } finally {
    returningFromContact = false;
  }
});
window.addEventListener("resize", prepareWordmark);

const aboutSection = document.querySelector(".about-section");
const journeySection = document.querySelector(".journey-section");
const projectsSection = document.querySelector(".projects-section");
const reducedNavigationMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let guidedNavigationToken = 0;
let guidedNavigationState = null;
let parkedJourneyBypass = false;

function getHomepageScrollTop(element) {
  const homepageRect = homepage.getBoundingClientRect();
  return element.getBoundingClientRect().top - homepageRect.top + homepage.scrollTop;
}

function restoreGuidedNavigation(landingTarget = null) {
  if (!guidedNavigationState) return;

  const wasPastProjects = projectsSection
    ? homepage.scrollTop - getHomepageScrollTop(projectsSection)
    : -1;

  if (guidedNavigationState.bypassedJourney) journeyMotion.setNavigationBypass(false);

  if (landingTarget) {
    homepage.scrollTop = getHomepageScrollTop(landingTarget);
  } else if (projectsSection && wasPastProjects >= -(homepage.clientHeight || window.innerHeight)) {
    // Preserve the incoming menu's position when cancelling a shortcut halfway in.
    homepage.scrollTop = getHomepageScrollTop(projectsSection) + wasPastProjects;
  }

  homepage.classList.remove("is-guided-navigation");
  homepage.removeAttribute("aria-busy");
  guidedNavigationState = null;
  portfolioScroll.endGuidedProgress();
  siteHeaderState.endNavigation();
  portfolioScroll.requestUpdate();
}

function parkGuidedNavigationAtProjects() {
  if (!guidedNavigationState) return;
  parkedJourneyBypass = Boolean(guidedNavigationState.bypassedJourney);
  portfolioScroll.parkLayout(guidedNavigationState.logicalSectionStops, projectsSection);
  homepage.classList.remove("is-guided-navigation");
  homepage.removeAttribute("aria-busy");
  guidedNavigationState = null;
  portfolioScroll.endGuidedProgress();
  siteHeaderState.endNavigation();
  portfolioScroll.requestUpdate();
}

function restoreParkedJourneyBypass() {
  if (!parkedJourneyBypass || !projectsSection) return;

  const projectsOffset = homepage.scrollTop - getHomepageScrollTop(projectsSection);
  // Restoring the timeline changes document geometry, not the reader's position.
  // Native smooth scrolling would animate this compensation through Journey.
  const scrollBehavior = homepage.style.scrollBehavior;
  homepage.style.scrollBehavior = "auto";
  aboutSettle.cancelSettle();
  journeyMotion.cancelSettle();
  projectsReveal.cancelSettle();
  journeyMotion.setNavigationBypass(false);
  homepage.scrollTop = getHomepageScrollTop(projectsSection) + projectsOffset;
  if (scrollBehavior) homepage.style.scrollBehavior = scrollBehavior;
  else homepage.style.removeProperty("scroll-behavior");
  parkedJourneyBypass = false;
  portfolioScroll.clearParkedLayout();
  portfolioScroll.requestUpdate();
}

function cancelGuidedNavigation() {
  if (!guidedNavigationState) return;
  guidedNavigationToken += 1;
  restoreGuidedNavigation();
}

stage.addEventListener("site:scrubstart", () => {
  restoreParkedJourneyBypass();
  cancelGuidedNavigation();
  journeyMotion.cancelSettle();
  projectsReveal.cancelSettle();
  if (aboutTyping.started && !aboutTyping.complete) aboutTyping.completeImmediately();
});
stage.addEventListener("site:scrub", (event) => {
  if (!aboutSection || aboutTyping.complete) return;
  const viewport = homepage.clientHeight || window.innerHeight;
  if (event.detail.top > aboutSection.offsetTop + viewport * 0.5) aboutTyping.completeImmediately();
});

function animateGuidedSegment(destination, duration, token) {
  const origin = homepage.scrollTop;
  const distance = destination - origin;
  const startedAt = performance.now();

  return new Promise((resolve) => {
    const move = (now) => {
      if (token !== guidedNavigationToken) {
        resolve(false);
        return;
      }

      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
      homepage.scrollTop = origin + distance * eased;

      if (progress < 1) {
        requestAnimationFrame(move);
        return;
      }

      homepage.scrollTop = destination;
      resolve(true);
    };

    requestAnimationFrame(move);
  });
}

function getGuidedJourneyRoute(target) {
  const viewport = homepage.clientHeight || window.innerHeight;
  const currentTop = homepage.scrollTop;
  const targetTop = getHomepageScrollTop(target);
  const journeyTop = journeySection ? getHomepageScrollTop(journeySection) : Number.POSITIVE_INFINITY;
  const projectsTop = projectsSection ? getHomepageScrollTop(projectsSection) : Number.POSITIVE_INFINITY;
  const journeyEnd = journeySection
    ? journeyTop + Math.max(0, journeySection.offsetHeight - viewport)
    : journeyTop;
  const journeyStartTolerance = Math.max(18, viewport * 0.08);
  const insideJourney = Boolean(
    journeySection
    && projectsSection
    && !journeyMotion.isStatic
    && currentTop >= journeyTop - 2
    && currentTop < projectsTop - 2
  );
  const hasJourneyProgress = insideJourney && currentTop > journeyTop + journeyStartTolerance;
  const targetIsJourney = target === journeySection;
  const targetIsAfterJourney = Boolean(
    projectsSection
    && (targetTop >= projectsTop - 2 || projectsSection.contains(target))
  );
  const currentIsAfterJourney = currentTop >= projectsTop - 2;
  const targetIsBeforeJourney = targetTop < journeyTop - 2;
  const currentIsBeforeOrAtJourneyStart = currentTop <= journeyTop + journeyStartTolerance;
  const bypassJourney = Boolean(
    journeySection
    && projectsSection
    && !journeyMotion.isStatic
    && !hasJourneyProgress
    && (
      targetIsJourney
      || (currentIsBeforeOrAtJourneyStart && targetIsAfterJourney)
      || (currentIsAfterJourney && (targetIsBeforeJourney || targetIsJourney))
    )
  );

  return {
    viewport,
    currentTop,
    targetTop,
    journeyTop,
    journeyEnd,
    projectsTop,
    insideJourney,
    hasJourneyProgress,
    bypassJourney,
    direction: targetTop >= currentTop ? 1 : -1,
  };
}

function applyGuidedJourneyBypass(route) {
  if (!route.bypassJourney || !projectsSection) return;

  const projectsOffset = homepage.scrollTop - getHomepageScrollTop(projectsSection);
  journeyMotion.setNavigationBypass(true);
  if (projectsOffset >= -2) {
    homepage.scrollTop = getHomepageScrollTop(projectsSection) + projectsOffset;
  }
}

function isProjectsLanding(target) {
  return Boolean(
    projectsSection
    && (target === projectsSection || target.classList?.contains("projects-intro"))
  );
}

function canKeepParkedJourneyFor(target) {
  return Boolean(
    parkedJourneyBypass
    && projectsSection
    && (target === projectsSection || projectsSection.contains(target)),
  );
}

function waitForJourneyVisualBoundary(direction, token) {
  const targetPosition = direction > 0 ? Math.max(0, journeyMotion.stops.length - 1) : 0;
  const startedAt = performance.now();

  return new Promise((resolve) => {
    const check = (now) => {
      if (token !== guidedNavigationToken) {
        resolve(false);
        return;
      }

      const visualPosition = journeyMotion.renderedScenePosition;
      const isSettled = Number.isFinite(visualPosition)
        && Math.abs(visualPosition - targetPosition) <= 0.015;

      if (isSettled || now - startedAt >= 360) {
        resolve(true);
        return;
      }

      requestAnimationFrame(check);
    };

    requestAnimationFrame(check);
  });
}

async function completeJourneyBeforeLeaving(route, token) {
  if (!route.hasJourneyProgress) return true;

  const chapterBoundary = route.direction > 0 ? route.journeyEnd : route.journeyTop;
  const chapterDistance = Math.abs(chapterBoundary - homepage.scrollTop);
  if (chapterDistance <= 1) return true;

  const chapterScreens = chapterDistance / Math.max(1, route.viewport);
  const chapterDuration = Math.min(1050, Math.max(440, 330 + chapterScreens * 125));
  const reachedBoundary = await animateGuidedSegment(chapterBoundary, chapterDuration, token);
  if (!reachedBoundary || token !== guidedNavigationToken) return false;

  return waitForJourneyVisualBoundary(route.direction, token);
}

async function navigateWithScreenControls(target, direction) {
  if (queueIntroNavigation(target)) return;
  if (!canKeepParkedJourneyFor(target)) restoreParkedJourneyBypass();
  cancelGuidedNavigation();
  const token = ++guidedNavigationToken;
  const route = getGuidedJourneyRoute(target);

  if (aboutTyping.started && !aboutTyping.complete) aboutTyping.completeImmediately();

  guidedNavigationState = {
    bypassedJourney: route.bypassJourney,
    logicalSectionStops: route.bypassJourney ? portfolioScroll.getSectionStops() : null,
  };
  portfolioScroll.beginGuidedProgress(target);
  homepage.classList.add("is-guided-navigation");
  homepage.setAttribute("aria-busy", "true");
  siteHeaderState.beginNavigation(target);

  applyGuidedJourneyBypass(route);

  if (reducedNavigationMotion.matches) {
    homepage.scrollTop = getHomepageScrollTop(target);
    if (isProjectsLanding(target) && guidedNavigationState?.bypassedJourney) {
      parkGuidedNavigationAtProjects();
    } else {
      restoreGuidedNavigation(target);
    }
    return;
  }

  const completedJourney = await completeJourneyBeforeLeaving(
    { ...route, direction: direction > 0 ? 1 : -1 },
    token,
  );
  if (!completedJourney) return;

  const destination = getHomepageScrollTop(target);
  const screenDistance = Math.abs(destination - homepage.scrollTop) / Math.max(1, route.viewport);
  const duration = Math.min(620, Math.max(360, 330 + screenDistance * 150));
  const completed = await animateGuidedSegment(destination, duration, token);
  if (completed && token === guidedNavigationToken) {
    if (isProjectsLanding(target) && guidedNavigationState?.bypassedJourney) {
      parkGuidedNavigationAtProjects();
    } else {
      restoreGuidedNavigation(target);
    }
  }
}

async function navigateThroughSite(target, { fromProjectMenu = false } = {}) {
  if (queueIntroNavigation(target)) return;
  aboutSettle.cancelSettle();
  journeyMotion.cancelSettle();
  projectsReveal.cancelSettle();
  if (!canKeepParkedJourneyFor(target)) restoreParkedJourneyBypass();
  cancelGuidedNavigation();
  const token = ++guidedNavigationToken;
  const route = getGuidedJourneyRoute(target);
  if (fromProjectMenu) {
    // A visible project link is a direct request, even while Journey is still
    // partly in the viewport. Never rewind to finish its horizontal timeline.
    route.hasJourneyProgress = false;
    route.bypassJourney = false;
  }
  const initialTargetTop = getHomepageScrollTop(target);
  const aboutTop = aboutSection ? getHomepageScrollTop(aboutSection) : Number.POSITIVE_INFINITY;

  if (aboutSection && initialTargetTop >= aboutTop - 2) aboutTyping.completeImmediately();

  guidedNavigationState = {
    bypassedJourney: route.bypassJourney,
    logicalSectionStops: route.bypassJourney ? portfolioScroll.getSectionStops() : null,
  };
  portfolioScroll.beginGuidedProgress(target);
  homepage.classList.add("is-guided-navigation");
  homepage.setAttribute("aria-busy", "true");
  siteHeaderState.beginNavigation(target);

  applyGuidedJourneyBypass(route);

  if (reducedNavigationMotion.matches) {
    homepage.scrollTop = getHomepageScrollTop(target);
    if (isProjectsLanding(target) && guidedNavigationState?.bypassedJourney) {
      parkGuidedNavigationAtProjects();
    } else {
      restoreGuidedNavigation(target);
    }
    return;
  }

  const completedJourney = await completeJourneyBeforeLeaving(route, token);
  if (!completedJourney) return;

  const origin = homepage.scrollTop;
  const targetTop = getHomepageScrollTop(target);
  const screenDistance = Math.abs(targetTop - origin) / Math.max(1, homepage.clientHeight);
  const duration = Math.min(650, Math.max(320, screenDistance * 185));
  const completed = await animateGuidedSegment(targetTop, duration, token);
  if (completed && token === guidedNavigationToken) {
    if (isProjectsLanding(target) && guidedNavigationState?.bypassedJourney) {
      parkGuidedNavigationAtProjects();
    } else {
      restoreGuidedNavigation(target);
    }
  }
}

function handleManualNavigationInput() {
  restoreParkedJourneyBypass();
  cancelGuidedNavigation();
}

homepage.addEventListener("wheel", handleManualNavigationInput, { passive: true });
homepage.addEventListener("touchstart", handleManualNavigationInput, { passive: true });
window.addEventListener("resize", restoreParkedJourneyBypass, { passive: true });
window.addEventListener("keydown", (event) => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
    handleManualNavigationInput();
  }
});

document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    navigateThroughSite(target, { fromProjectMenu: Boolean(link.closest(".projects-menu")) });
  });
});

document.querySelector(".site-header .brand")?.addEventListener("click", (event) => {
  const target = document.getElementById("home");
  if (!target) return;
  event.preventDefault();
  if (queueIntroNavigation(target)) return;
  if (aboutTyping.started && !aboutTyping.complete) aboutTyping.completeImmediately();
  navigateThroughSite(target);
});

const fontsReady = document.fonts?.ready ?? Promise.resolve();
fontsReady.then(() => {
  const statsReturnSection = sessionStorage.getItem("portfolio-stats-return");
  const statsReturn = statsReturnSection === "contact" || statsReturnSection === "home";
  sessionStorage.removeItem("portfolio-stats-return");
  const reducedIntro = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedIntro || statsReturn) {
    stage.classList.remove("is-intro-black");
    prepareWordmark();
    wordmark.classList.add("is-expanded", "is-settled");
    bindOverlayToHome();
    homepage.style.clipPath = "circle(62vmax at 50% 50%)";
    if (siteHeader) siteHeader.style.clipPath = "circle(62vmax at 50vw 50vh)";
    homepage.scrollTop = 0;
    homepage.classList.add("is-ready");
    stage.classList.add("is-site-ready");
    portfolioScroll.resetProgress();
    portfolioScroll.update();
    replay.hidden = reducedIntro;
    if (statsReturn) {
      aboutTyping.completeImmediately();
      const scrollBehavior = homepage.style.scrollBehavior;
      homepage.style.scrollBehavior = "auto";
      homepage.scrollTop = getHomepageScrollTop(document.getElementById(statsReturnSection === "home" ? "home" : "contact"));
      if (scrollBehavior) homepage.style.scrollBehavior = scrollBehavior;
      else homepage.style.removeProperty("scroll-behavior");
      replay.classList.add("is-visible");
      signalField.startPaletteCycle();
      portfolioScroll.update();
      siteHeaderState.requestUpdate();
    }
    releaseIntroNavigation();
    requestAnimationFrame(() => requestAnimationFrame(() => window.portfolioPageTransition?.reveal()));
  } else {
    requestAnimationFrame(() => playSequence());
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) sessionStorage.removeItem("portfolio-stats-return");
});
