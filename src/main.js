import './index.css';
import {
  INITIAL_INCIDENTS,
  computeKpis,
  createInitialSeries,
  filterIncidents,
  generateNextPoint,
} from './telemetry.js';
import {
  drawDonutChart,
  drawLatencyChart,
  drawProtocolChart,
  drawTrafficChart,
} from './charts.js';

const root = document.getElementById('root');
const series = createInitialSeries(24);
let incidents = INITIAL_INCIDENTS.map((item) => ({ ...item }));
let activeTab = 'dashboard';
let isSidebarCollapsed = window.innerWidth <= 1056;
let isMobileSidebarOpen = false;
let activeRange = '24H';
let activeSeverity = 'ALL';
let searchQuery = '';
let feedPaused = false;

const feedRows = [
  { time: '14:42:11', method: 'POST', ip: '185.220.101.44', endpoint: '/api/v1/auth/login', size: '1.4 KB', latency: 84, status: '429 RATE LIMIT', type: 'err' },
  { time: '14:42:09', method: 'GET', ip: '10.24.8.15', endpoint: '/api/v1/telemetry/stream', size: '12.8 KB', latency: 21, status: '200 OK', type: 'ok' },
  { time: '14:42:06', method: 'POST', ip: '91.132.147.88', endpoint: '/wp-login.php', size: '0.9 KB', latency: 62, status: '403 WAF BLOCK', type: 'err' },
  { time: '14:42:03', method: 'GET', ip: '172.16.4.91', endpoint: '/healthz', size: '0.3 KB', latency: 14, status: '200 OK', type: 'ok' },
  { time: '14:41:59', method: 'PUT', ip: '45.155.205.19', endpoint: '/api/v1/session/token', size: '2.1 KB', latency: 48, status: '401 INVALID JWT', type: 'warn' },
];

const statusSlices = [
  { label: '2xx OK', value: 84, color: '#2e6f5e' },
  { label: '3xx Redirect', value: 9, color: '#6b8f71' },
  { label: '4xx Blocked', value: 5, color: '#c08427' },
  { label: '5xx Error', value: 2, color: '#b94a48' },
];

const protocols = [
  { label: 'HTTP/3 (QUIC)', value: 4820, color: '#2e6f5e' },
  { label: 'HTTP/2 TLS 1.3', value: 3910, color: '#4c7c6d' },
  { label: 'WebSocket WSS', value: 1640, color: '#c08427' },
  { label: 'gRPC mTLS', value: 890, color: '#5b6458' },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderApp() {
  const kpi = computeKpis(series, incidents);
  const showFullMenu = !isSidebarCollapsed || isMobileSidebarOpen;
  const headerTitle = activeTab === 'threats' ? 'Incidents' : 'Overview';
  const headerSubtitle =
    activeTab === 'threats'
      ? 'Rate limiting, upstream timeouts and security alerts'
      : 'Gateway traffic, latency and response codes';

  root.innerHTML = `
    <div class="app-container">
      ${isMobileSidebarOpen ? '<div class="sidebar-backdrop" data-action="close-mobile"></div>' : ''}

      <aside class="sidebar ${isSidebarCollapsed && !isMobileSidebarOpen ? 'collapsed' : ''} ${isMobileSidebarOpen ? 'mobile-open' : ''}">
        <div class="sidebar-logo">
          <div class="logo-badge-wrap">
            <span class="logo-icon text-primary" aria-hidden="true">◈</span>
            ${showFullMenu ? '<span class="logo-text">secops</span>' : ''}
          </div>
          <button type="button" class="sidebar-toggle-action-btn" data-action="toggle-sidebar" aria-label="Toggle Sidebar">
            ${isSidebarCollapsed ? '›' : '‹'}
          </button>
          <button type="button" class="sidebar-close-mobile-btn" data-action="close-mobile" aria-label="Close Menu">✕</button>
        </div>

        <nav class="sidebar-nav">
          <button type="button" class="nav-item ${activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
            <span class="nav-icon">◫</span>
            ${showFullMenu ? '<span class="nav-label">Overview</span>' : ''}
          </button>
          <button type="button" class="nav-item ${activeTab === 'threats' ? 'active' : ''}" data-tab="threats">
            <span class="nav-icon">⚠</span>
            ${showFullMenu ? '<span class="nav-label">Incidents</span>' : ''}
            ${kpi.activeIncidents ? `<span class="nav-badge ${isSidebarCollapsed && !isMobileSidebarOpen ? 'collapsed-badge' : ''}">${kpi.activeIncidents}</span>` : ''}
          </button>
        </nav>
      </aside>

      <div class="main-content">
        <header class="header">
          <div class="header-left-group">
            <button type="button" class="mobile-menu-trigger-btn" data-action="open-mobile" aria-label="Open menu">☰</button>
            <div class="header-title-section">
              <div class="header-title-row">
                <h1 class="header-title">${headerTitle}</h1>
                <span class="env-pill"><span class="env-dot"></span>eu-central-1</span>
              </div>
              <p class="header-subtitle">${headerSubtitle}</p>
            </div>
          </div>

          <div class="header-widgets">
            <div class="widget-item">
              <div class="widget-content">
                <span class="widget-value font-mono">99.98%</span>
                <span class="widget-label">Uptime, 30d</span>
              </div>
            </div>
            <div class="widget-item">
              <div class="widget-content">
                <span class="widget-value font-mono">${kpi.threatLevel}</span>
                <span class="widget-label">Threat Status</span>
              </div>
            </div>
          </div>
        </header>

        <main class="content-area">
          ${activeTab === 'threats' ? renderIncidentsView() : renderDashboardView(kpi)}
        </main>
      </div>
    </div>
  `;

  if (activeTab === 'dashboard') {
    drawAllCharts();
  }
}

function renderDashboardView(kpi) {
  return `
    <div class="dashboard">
      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Requests / sec</span></div>
          <div class="kpi-value font-mono" id="kpi-rps">${kpi.rps.toLocaleString('en-US')}</div>
          <div class="kpi-footer"><span class="trend trend-good">+4.2%</span><span>vs last week</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Rejected (4xx/5xx)</span></div>
          <div class="kpi-value font-mono" id="kpi-blocked">${kpi.blocked.toLocaleString('en-US')}</div>
          <div class="kpi-footer"><span class="trend trend-good">-8.1%</span><span>mitigated by WAF</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Latency p95</span></div>
          <div class="kpi-value font-mono" id="kpi-latency">${kpi.latencyMs} ms</div>
          <div class="kpi-footer"><span class="trend trend-good">-3 ms</span><span>vs yesterday</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Open incidents</span></div>
          <div class="kpi-value font-mono" id="kpi-active">${kpi.activeIncidents}</div>
          <div class="kpi-footer"><span>need triage</span></div>
        </div>
      </div>

      <div class="dash-row dash-row-main">
        <section class="card panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Traffic volume</h2>
              <p class="panel-subtitle">Requests and blocked requests per period</p>
            </div>
            <div class="segmented" role="group" aria-label="Time range">
              ${['1H', '6H', '24H', '7D']
                .map((r) => `<button type="button" class="${r === activeRange ? 'active' : ''}" data-range="${r}">${r}</button>`)
                .join('')}
            </div>
          </div>
          <div class="chart-box chart-box-lg">
            <canvas id="chart-traffic" style="width:100%;height:100%;display:block;"></canvas>
          </div>
        </section>

        <section class="card panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Response codes</h2>
              <p class="panel-subtitle">Share of all responses, 7 days</p>
            </div>
          </div>
          <div class="chart-box">
            <canvas id="chart-donut" style="width:100%;height:100%;display:block;"></canvas>
          </div>
        </section>
      </div>

      <div class="dash-row">
        <section class="card panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Latency</h2>
              <p class="panel-subtitle">p50 / p95 / p99 over the last 24 hours</p>
            </div>
          </div>
          <div class="chart-box">
            <canvas id="chart-latency" style="width:100%;height:100%;display:block;"></canvas>
          </div>
        </section>

        <section class="card panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Connections by protocol</h2>
              <p class="panel-subtitle">Currently open sockets</p>
            </div>
          </div>
          <div class="chart-box">
            <canvas id="chart-protocol" style="width:100%;height:100%;display:block;"></canvas>
          </div>
        </section>
      </div>

      <section class="card panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Live traffic feed</h2>
            <p class="panel-subtitle">Edge gateway stream</p>
          </div>
          <div class="panel-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="toggle-feed">${feedPaused ? 'Resume' : 'Pause'}</button>
          </div>
        </div>
        <div class="feed-scroll">
          <table class="feed-table">
            <thead>
              <tr>
                <th>Time</th><th>Method</th><th>Source IP</th><th>Endpoint</th><th class="num">Size</th><th class="num">Latency</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${feedRows
                .map(
                  (p) => `
                <tr>
                  <td class="font-mono text-muted">${p.time}</td>
                  <td class="font-mono">${p.method}</td>
                  <td class="font-mono">${p.ip}</td>
                  <td class="font-mono text-muted feed-endpoint">${p.endpoint}</td>
                  <td class="font-mono text-muted num">${p.size}</td>
                  <td class="font-mono text-muted num">${p.latency} ms</td>
                  <td><span class="code-pill code-${p.type}">${p.status}</span></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

function renderIncidentsView() {
  const rows = filterIncidents(incidents, activeSeverity, searchQuery);
  return `
    <div class="dashboard">
      <section class="card panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Security Incidents</h2>
            <p class="panel-subtitle">Active alerts and WAF mitigations</p>
          </div>
          <div class="panel-actions" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <div class="segmented" role="group">
              ${['ALL', 'CRITICAL', 'HIGH', 'MEDIUM']
                .map((s) => `<button type="button" class="${s === activeSeverity ? 'active' : ''}" data-severity="${s}">${s}</button>`)
                .join('')}
            </div>
            <input type="search" id="inc-search" value="${escapeHtml(searchQuery)}" placeholder="Search IP or signature..." class="btn btn-secondary btn-xs" style="text-align:left;min-width:190px;" />
          </div>
        </div>
        <div class="feed-scroll">
          <table class="feed-table">
            <thead>
              <tr>
                <th>ID</th><th>Severity</th><th>Node</th><th>Source IP</th><th>Signature</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (inc) => `
                <tr>
                  <td class="font-mono">${escapeHtml(inc.id)}</td>
                  <td><span class="code-pill ${inc.severity === 'CRITICAL' ? 'code-err' : inc.severity === 'HIGH' ? 'code-warn' : 'code-ok'}">${escapeHtml(inc.severity)}</span></td>
                  <td class="font-mono">${escapeHtml(inc.node)}</td>
                  <td class="font-mono text-muted">${escapeHtml(inc.ip)}</td>
                  <td>${escapeHtml(inc.signature)}</td>
                  <td>
                    ${
                      inc.status === 'MITIGATED'
                        ? '<span class="code-pill code-ok">MITIGATED</span>'
                        : `<button type="button" class="btn btn-secondary btn-xs" data-mitigate="${escapeHtml(inc.id)}">Mitigate</button>`
                    }
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

function drawAllCharts() {
  drawTrafficChart(document.getElementById('chart-traffic'), series);
  drawDonutChart(document.getElementById('chart-donut'), statusSlices);
  drawLatencyChart(document.getElementById('chart-latency'), series);
  drawProtocolChart(document.getElementById('chart-protocol'), protocols);
}

root.addEventListener('click', (e) => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) {
    activeTab = tabBtn.dataset.tab;
    isMobileSidebarOpen = false;
    renderApp();
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const act = actionEl.dataset.action;
    if (act === 'toggle-sidebar') isSidebarCollapsed = !isSidebarCollapsed;
    if (act === 'open-mobile') isMobileSidebarOpen = true;
    if (act === 'close-mobile') isMobileSidebarOpen = false;
    if (act === 'toggle-feed') feedPaused = !feedPaused;
    renderApp();
    return;
  }

  const rangeBtn = e.target.closest('[data-range]');
  if (rangeBtn) {
    activeRange = rangeBtn.dataset.range;
    renderApp();
    return;
  }

  const sevBtn = e.target.closest('[data-severity]');
  if (sevBtn) {
    activeSeverity = sevBtn.dataset.severity;
    renderApp();
    return;
  }

  const mitBtn = e.target.closest('[data-mitigate]');
  if (mitBtn) {
    const id = mitBtn.dataset.mitigate;
    incidents = incidents.map((inc) => (inc.id === id ? { ...inc, status: 'MITIGATED' } : inc));
    renderApp();
  }
});

root.addEventListener('input', (e) => {
  if (e.target.id === 'inc-search') {
    searchQuery = e.target.value;
    renderApp();
    const inp = document.getElementById('inc-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(searchQuery.length, searchQuery.length);
    }
  }
});

window.addEventListener('resize', () => {
  if (activeTab === 'dashboard') drawAllCharts();
});

renderApp();

setInterval(() => {
  if (feedPaused) return;
  series.shift();
  series.push(generateNextPoint(series));
  if (activeTab === 'dashboard') {
    const kpi = computeKpis(series, incidents);
    const rpsEl = document.getElementById('kpi-rps');
    const blkEl = document.getElementById('kpi-blocked');
    const latEl = document.getElementById('kpi-latency');
    if (rpsEl) rpsEl.textContent = kpi.rps.toLocaleString('en-US');
    if (blkEl) blkEl.textContent = kpi.blocked.toLocaleString('en-US');
    if (latEl) latEl.textContent = `${kpi.latencyMs} ms`;
    drawTrafficChart(document.getElementById('chart-traffic'), series);
    drawLatencyChart(document.getElementById('chart-latency'), series);
  }
}, 2500);
