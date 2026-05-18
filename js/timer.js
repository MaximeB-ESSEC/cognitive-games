/**
 * timer.js — Shared timer utilities for CognitivePro Assessment
 */

class CountdownTimer {
  /**
   * @param {number} durationSeconds - Total duration in seconds
   * @param {object} callbacks
   * @param {function} callbacks.onTick - Called every second with (remaining, elapsed, fraction)
   * @param {function} callbacks.onComplete - Called when timer reaches zero
   */
  constructor(durationSeconds, callbacks = {}) {
    this.duration = durationSeconds;
    this.remaining = durationSeconds;
    this.elapsed = 0;
    this.onTick = callbacks.onTick || (() => {});
    this.onComplete = callbacks.onComplete || (() => {});
    this._intervalId = null;
    this._running = false;
    this._startTime = null;
    this._pausedAt = null;
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._startTime = Date.now() - this.elapsed * 1000;
    this._intervalId = setInterval(() => this._tick(), 200);
    this._tick();
  }

  pause() {
    if (!this._running) return;
    this._running = false;
    clearInterval(this._intervalId);
    this._intervalId = null;
  }

  resume() {
    if (this._running) return;
    this.start();
  }

  reset() {
    this.pause();
    this.remaining = this.duration;
    this.elapsed = 0;
    this._startTime = null;
  }

  stop() {
    this.pause();
  }

  _tick() {
    const now = Date.now();
    this.elapsed = (now - this._startTime) / 1000;
    this.remaining = Math.max(0, this.duration - this.elapsed);
    const fraction = this.remaining / this.duration;

    this.onTick(this.remaining, this.elapsed, fraction);

    if (this.remaining <= 0) {
      this.pause();
      this.onComplete();
    }
  }

  formatTime(seconds) {
    const s = Math.ceil(seconds);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  get isRunning() {
    return this._running;
  }
}

/**
 * AnimatedArcTimer — SVG arc countdown for per-question timers
 * Draws a circular arc that depletes as time runs out
 */
class AnimatedArcTimer {
  /**
   * @param {SVGElement} svgEl - The SVG element to draw into
   * @param {number} durationSeconds
   * @param {function} onComplete
   */
  constructor(svgEl, durationSeconds, onComplete) {
    this.svg = svgEl;
    this.duration = durationSeconds;
    this.onComplete = onComplete || (() => {});
    this._timer = null;

    const size = 60;
    const cx = size / 2;
    const cy = size / 2;
    const r = 24;

    this.svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    this.svg.setAttribute('width', size);
    this.svg.setAttribute('height', size);

    // Background circle
    const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bgCircle.setAttribute('cx', cx);
    bgCircle.setAttribute('cy', cy);
    bgCircle.setAttribute('r', r);
    bgCircle.setAttribute('fill', 'none');
    bgCircle.setAttribute('stroke', '#1a2942');
    bgCircle.setAttribute('stroke-width', '5');
    this.svg.appendChild(bgCircle);

    // Progress arc
    this._arc = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    this._arc.setAttribute('cx', cx);
    this._arc.setAttribute('cy', cy);
    this._arc.setAttribute('r', r);
    this._arc.setAttribute('fill', 'none');
    this._arc.setAttribute('stroke', '#c9a84c');
    this._arc.setAttribute('stroke-width', '5');
    this._arc.setAttribute('stroke-linecap', 'round');
    const circumference = 2 * Math.PI * r;
    this._circumference = circumference;
    this._arc.setAttribute('stroke-dasharray', circumference);
    this._arc.setAttribute('stroke-dashoffset', '0');
    this._arc.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
    this.svg.appendChild(this._arc);

    // Text label
    this._text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    this._text.setAttribute('x', cx);
    this._text.setAttribute('y', cy + 5);
    this._text.setAttribute('text-anchor', 'middle');
    this._text.setAttribute('fill', '#ffffff');
    this._text.setAttribute('font-size', '12');
    this._text.setAttribute('font-family', 'system-ui, sans-serif');
    this._text.setAttribute('font-weight', 'bold');
    this.svg.appendChild(this._text);

    this._updateDisplay(durationSeconds);
  }

  start() {
    this._timer = new CountdownTimer(this.duration, {
      onTick: (remaining) => this._updateDisplay(remaining),
      onComplete: () => this.onComplete()
    });
    this._timer.start();
  }

  stop() {
    if (this._timer) this._timer.stop();
  }

  reset(newDuration) {
    this.stop();
    if (newDuration !== undefined) this.duration = newDuration;
    if (this._timer) this._timer.reset();
    this._updateDisplay(this.duration);
  }

  _updateDisplay(remaining) {
    const fraction = remaining / this.duration;
    const offset = this._circumference * (1 - fraction);
    this._arc.setAttribute('stroke-dashoffset', offset);

    // Color transitions: gold -> orange -> red
    if (fraction > 0.5) {
      this._arc.setAttribute('stroke', '#c9a84c');
    } else if (fraction > 0.25) {
      this._arc.setAttribute('stroke', '#e67e22');
    } else {
      this._arc.setAttribute('stroke', '#e74c3c');
    }

    const s = Math.ceil(remaining);
    this._text.textContent = s > 0 ? s : '0';
  }
}

/**
 * ProgressBar — updates a <progress> or div-based bar
 */
class ProgressBar {
  constructor(el) {
    this.el = el;
  }

  setFraction(fraction) {
    const pct = Math.max(0, Math.min(1, fraction)) * 100;
    if (this.el.tagName === 'PROGRESS') {
      this.el.value = pct;
    } else {
      this.el.style.width = pct + '%';
    }
  }
}
