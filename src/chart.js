export class TrafficCanvasChart {
  constructor(canvas, tooltipEl) {
    this.canvas = canvas;
    this.tooltipEl = tooltipEl;
    this.ctx = canvas.getContext('2d');
    this.series = [];
    this.hoverIndex = -1;

    this.bindEvents();
  }

  setSeries(series) {
    this.series = series;
    this.draw();
  }

  bindEvents() {
    window.addEventListener('resize', () => this.draw());

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.series.length) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const padLeft = 48;
      const padRight = 16;
      const plotW = rect.width - padLeft - padRight;
      if (plotW <= 0) return;

      const ratio = Math.max(0, Math.min(1, (x - padLeft) / plotW));
      this.hoverIndex = Math.round(ratio * (this.series.length - 1));
      this.draw();

      if (this.tooltipEl && this.series[this.hoverIndex]) {
        const pt = this.series[this.hoverIndex];
        this.tooltipEl.textContent = `${pt.label} · Clean: ${pt.legitimate} rps · Blocked: ${pt.blocked} rps · ${pt.latencyMs} ms`;
        this.tooltipEl.classList.remove('opacity-0');
      }
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoverIndex = -1;
      if (this.tooltipEl) this.tooltipEl.classList.add('opacity-0');
      this.draw();
    });
  }

  draw() {
    const dpr = window.devicePixelRatio || 1;
    const width = this.canvas.clientWidth || 720;
    const height = this.canvas.clientHeight || 260;

    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) {
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (!this.series.length) {
      ctx.restore();
      return;
    }

    const pad = { top: 18, right: 16, bottom: 28, left: 48 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const maxVal = Math.max(
      1000,
      ...this.series.map((p) => Math.max(p.legitimate, p.blocked))
    ) * 1.12;

    // Grid lines
    ctx.strokeStyle = 'rgba(36, 43, 39, 0.12)';
    ctx.fillStyle = '#5b6458';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.lineWidth = 1;

    for (let step = 0; step <= 4; step++) {
      const y = pad.top + (plotH * step) / 4;
      const val = Math.round(maxVal * (1 - step / 4));
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(val), 4, y + 4);
    }

    const xAt = (idx) => pad.left + (idx / Math.max(1, this.series.length - 1)) * plotW;
    const yAt = (val) => pad.top + plotH - (val / maxVal) * plotH;

    // Draw area + line helper
    const drawLine = (key, stroke, fill) => {
      ctx.beginPath();
      this.series.forEach((pt, idx) => {
        const x = xAt(idx);
        const y = yAt(pt[key]);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.lineTo(xAt(this.series.length - 1), pad.top + plotH);
      ctx.lineTo(xAt(0), pad.top + plotH);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };

    drawLine('legitimate', '#242b27', 'rgba(36, 43, 39, 0.08)');
    drawLine('blocked', '#b91c1c', 'rgba(185, 28, 28, 0.14)');

    // X-axis labels
    ctx.fillStyle = '#5b6458';
    [0, Math.floor(this.series.length / 2), this.series.length - 1].forEach((idx) => {
      const pt = this.series[idx];
      if (!pt) return;
      const x = Math.min(width - 60, Math.max(pad.left, xAt(idx) - 24));
      ctx.fillText(pt.label, x, height - 8);
    });

    // Hover crosshair
    if (this.hoverIndex >= 0 && this.series[this.hoverIndex]) {
      const hx = xAt(this.hoverIndex);
      ctx.strokeStyle = 'rgba(36, 43, 39, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, pad.top + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}
