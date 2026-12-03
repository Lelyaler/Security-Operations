import './styles/main.css';
import {
  INITIAL_INCIDENTS,
  computeKpis,
  createInitialSeries,
  filterIncidents,
  generateNextPoint,
} from './telemetry.js';
import { TrafficCanvasChart } from './chart.js';

const series = createInitialSeries(24);
let incidents = INITIAL_INCIDENTS.map((item) => ({ ...item }));
let activeSeverity = 'ALL';
let searchQuery = '';
let isPaused = false;

const els = {
  threatBadge: document.getElementById('soc-threat-badge'),
  kpiRps: document.getElementById('kpi-rps'),
  kpiBlocked: document.getElementById('kpi-blocked'),
  kpiActive: document.getElementById('kpi-active'),
  kpiLatency: document.getElementById('kpi-latency'),
  pauseBtn: document.getElementById('soc-pause-btn'),
  searchInput: document.getElementById('soc-search'),
  sevButtons: document.querySelectorAll('[data-severity]'),
  tbody: document.getElementById('soc-incident-body'),
  auditLog: document.getElementById('soc-audit-log'),
  chartCanvas: document.getElementById('soc-traffic-chart'),
  chartTooltip: document.getElementById('soc-chart-tooltip'),
};

const chart = new TrafficCanvasChart(els.chartCanvas, els.chartTooltip);

function appendLog(message) {
  if (!els.auditLog) return;
  const ts = new Date().toTimeString().slice(0, 8);
  const li = document.createElement('li');
  li.className = 'flex items-center justify-between gap-2 border-b border-[#242b27]/10 pb-1.5 text-xs';
  li.innerHTML = `<span class="text-[#242b27]">${escapeHtml(message)}</span><span class="font-mono text-[#5b6458] shrink-0">${ts}</span>`;
  els.auditLog.prepend(li);
  while (els.auditLog.children.length > 6) {
    els.auditLog.removeChild(els.auditLog.lastChild);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function severityClasses(sev) {
  if (sev === 'CRITICAL') return 'bg-red-700/15 text-red-900 border-red-800/30';
  if (sev === 'HIGH') return 'bg-amber-700/15 text-amber-900 border-amber-800/30';
  return 'bg-emerald-800/10 text-[#242b27] border-[#242b27]/20';
}

function renderKpis() {
  const kpi = computeKpis(series, incidents);
  if (els.kpiRps) els.kpiRps.textContent = kpi.rps.toLocaleString('en-US');
  if (els.kpiBlocked) els.kpiBlocked.textContent = kpi.blocked.toLocaleString('en-US');
  if (els.kpiActive) els.kpiActive.textContent = String(kpi.activeIncidents);
  if (els.kpiLatency) els.kpiLatency.textContent = `${kpi.latencyMs} ms`;
  if (els.threatBadge) {
    els.threatBadge.textContent = `THREAT LEVEL: ${kpi.threatLevel}`;
  }
}

function renderIncidents() {
  if (!els.tbody) return;
  const rows = filterIncidents(incidents, activeSeverity, searchQuery);

  if (!rows.length) {
    els.tbody.innerHTML = `
      <tr>
        <td colspan="6" class="py-8 text-center text-sm text-[#5b6458]">
          No incidents match the current filter.
        </td>
      </tr>`;
    return;
  }

  els.tbody.innerHTML = rows
    .map((inc) => {
      const isMitigated = inc.status === 'MITIGATED';
      return `
        <tr class="border-b border-[#242b27]/10 hover:bg-[#242b27]/5 transition-colors">
          <td class="py-3 pr-3 font-mono text-xs font-semibold">${escapeHtml(inc.id)}</td>
          <td class="py-3 pr-3">
            <span class="inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${severityClasses(inc.severity)}">
              ${escapeHtml(inc.severity)}
            </span>
          </td>
          <td class="py-3 pr-3 font-mono text-xs">${escapeHtml(inc.node)}</td>
          <td class="py-3 pr-3 font-mono text-xs text-[#5b6458]">${escapeHtml(inc.ip)}</td>
          <td class="py-3 pr-3 text-sm font-medium">${escapeHtml(inc.signature)}</td>
          <td class="py-3 text-right">
            ${
              isMitigated
                ? '<span class="inline-block rounded bg-emerald-800/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-950">MITIGATED</span>'
                : `<button type="button" data-mitigate="${escapeHtml(inc.id)}" class="rounded border border-[#242b27] bg-[#242b27] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#f5f1e8] hover:bg-[#3a443e] transition-colors cursor-pointer">MITIGATE</button>`
            }
          </td>
        </tr>`;
    })
    .join('');
}

els.sevButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    els.sevButtons.forEach((b) => {
      b.classList.remove('bg-[#242b27]', 'text-[#f5f1e8]');
      b.classList.add('bg-transparent', 'text-[#242b27]');
    });
    btn.classList.add('bg-[#242b27]', 'text-[#f5f1e8]');
    btn.classList.remove('bg-transparent', 'text-[#242b27]');
    activeSeverity = btn.dataset.severity || 'ALL';
    renderIncidents();
  });
});

if (els.searchInput) {
  els.searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderIncidents();
  });
}

if (els.pauseBtn) {
  els.pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    els.pauseBtn.textContent = isPaused ? 'RESUME STREAM' : 'PAUSE STREAM';
    appendLog(isPaused ? 'Telemetry stream paused by operator' : 'Telemetry stream resumed');
  });
}

if (els.tbody) {
  els.tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mitigate]');
    if (!btn) return;
    const id = btn.dataset.mitigate;
    incidents = incidents.map((inc) =>
      inc.id === id ? { ...inc, status: 'MITIGATED' } : inc
    );
    appendLog(`Mitigated ${id} — edge WAF rule deployed`);
    renderKpis();
    renderIncidents();
  });
}

chart.setSeries(series);
renderKpis();
renderIncidents();
appendLog('SOC telemetry console initialized (Vanilla JS + Tailwind + Canvas)');

setInterval(() => {
  if (isPaused) return;
  series.shift();
  series.push(generateNextPoint(series));
  chart.setSeries(series);
  renderKpis();
}, 2500);
