function prepCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 420;
  const height = canvas.clientHeight || 220;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

export function drawTrafficChart(canvas, series) {
  if (!canvas || !series.length) return;
  const { ctx, width, height } = prepCanvas(canvas);
  const pad = { top: 16, right: 14, bottom: 26, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(1000, ...series.map((p) => p.legitimate)) * 1.15;

  ctx.strokeStyle = 'rgba(36, 43, 39, 0.1)';
  ctx.fillStyle = '#5b6458';
  ctx.font = '11px "JetBrains Mono", monospace';

  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(String(Math.round(maxVal * (1 - i / 4))), 4, y + 4);
  }

  const xAt = (i) => pad.left + (i / Math.max(1, series.length - 1)) * plotW;
  const yAt = (v) => pad.top + plotH - (v / maxVal) * plotH;

  const drawArea = (key, stroke, fill) => {
    ctx.beginPath();
    series.forEach((pt, idx) => {
      const x = xAt(idx);
      const y = yAt(pt[key]);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineTo(xAt(series.length - 1), pad.top + plotH);
    ctx.lineTo(xAt(0), pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };

  drawArea('legitimate', '#2e6f5e', 'rgba(46, 111, 94, 0.16)');
  drawArea('blocked', '#b94a48', 'rgba(185, 74, 72, 0.18)');

  ctx.fillStyle = '#5b6458';
  [0, Math.floor(series.length / 2), series.length - 1].forEach((idx) => {
    if (!series[idx]) return;
    ctx.fillText(series[idx].label, Math.min(width - 58, Math.max(pad.left, xAt(idx) - 22)), height - 6);
  });
  ctx.restore();
}

export function drawDonutChart(canvas, slices) {
  if (!canvas) return;
  const { ctx, width, height } = prepCanvas(canvas);
  const cx = Math.min(width * 0.34, 110);
  const cy = height / 2;
  const radius = Math.min(cx - 14, cy - 14, 72);
  const inner = radius * 0.62;
  const total = slices.reduce((s, d) => s + d.value, 0) || 1;

  let angle = -Math.PI / 2;
  slices.forEach((slice) => {
    const span = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, angle, angle + span);
    ctx.arc(cx, cy, inner, angle + span, angle, true);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += span;
  });

  ctx.fillStyle = '#242b27';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('98.4%', cx, cy + 5);
  ctx.textAlign = 'left';

  let ly = cy - (slices.length * 22) / 2 + 10;
  const lx = cx + radius + 24;
  ctx.font = '12px "Inter", sans-serif';
  slices.forEach((slice) => {
    ctx.fillStyle = slice.color;
    ctx.fillRect(lx, ly - 9, 10, 10);
    ctx.fillStyle = '#242b27';
    ctx.fillText(`${slice.label} (${slice.value}%)`, lx + 16, ly);
    ly += 22;
  });

  ctx.restore();
}

export function drawLatencyChart(canvas, series) {
  if (!canvas || !series.length) return;
  const { ctx, width, height } = prepCanvas(canvas);
  const pad = { top: 16, right: 14, bottom: 26, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxMs = 110;

  ctx.strokeStyle = 'rgba(36, 43, 39, 0.1)';
  ctx.fillStyle = '#5b6458';
  ctx.font = '11px "JetBrains Mono", monospace';

  for (let i = 0; i <= 3; i++) {
    const y = pad.top + (plotH * i) / 3;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(maxMs * (1 - i / 3))}ms`, 2, y + 4);
  }

  const xAt = (i) => pad.left + (i / Math.max(1, series.length - 1)) * plotW;
  const drawMetric = (mult, color) => {
    ctx.beginPath();
    series.forEach((pt, idx) => {
      const val = Math.min(maxMs, pt.latencyMs * mult);
      const x = xAt(idx);
      const y = pad.top + plotH - (val / maxMs) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  drawMetric(0.65, '#2e6f5e');
  drawMetric(1.0, '#c08427');
  drawMetric(1.45, '#b94a48');
  ctx.restore();
}

export function drawProtocolChart(canvas, protocols) {
  if (!canvas) return;
  const { ctx, width, height } = prepCanvas(canvas);
  const max = Math.max(...protocols.map((p) => p.value), 1);
  let y = 18;
  const rowH = 38;

  protocols.forEach((p) => {
    ctx.fillStyle = '#242b27';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(p.label, 8, y + 12);

    ctx.fillStyle = '#5b6458';
    ctx.textAlign = 'right';
    ctx.fillText(`${p.value.toLocaleString('en-US')}`, width - 8, y + 12);
    ctx.textAlign = 'left';

    const barW = Math.max(12, ((width - 16) * p.value) / max);
    ctx.fillStyle = 'rgba(36, 43, 39, 0.1)';
    ctx.fillRect(8, y + 18, width - 16, 8);
    ctx.fillStyle = p.color;
    ctx.fillRect(8, y + 18, barW, 8);
    y += rowH;
  });

  ctx.restore();
}
