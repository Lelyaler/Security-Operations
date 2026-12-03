(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[{id:`INC-4091`,severity:`CRITICAL`,node:`edge-eu-west-02`,ip:`185.220.101.44`,signature:`HTTP/2 Rapid Reset DDoS Spike`,rps:14200,status:`ACTIVE`,timestamp:`14:42:11`},{id:`INC-4090`,severity:`HIGH`,node:`api-gateway-01`,ip:`91.132.147.88`,signature:`Credential Stuffing /wp-login.php`,rps:3180,status:`ACTIVE`,timestamp:`14:40:04`},{id:`INC-4089`,severity:`MEDIUM`,node:`auth-node-04`,ip:`45.155.205.19`,signature:`JWT Signature Tampering Probe`,rps:640,status:`ACTIVE`,timestamp:`14:37:52`},{id:`INC-4088`,severity:`HIGH`,node:`cdn-origin-03`,ip:`103.145.12.90`,signature:`SQLi Union Payload in Query String`,rps:1290,status:`MITIGATED`,timestamp:`14:33:19`},{id:`INC-4087`,severity:`CRITICAL`,node:`db-replica-01`,ip:`194.26.135.72`,signature:`Automated Vulnerability Scanner Sweep`,rps:8950,status:`ACTIVE`,timestamp:`14:29:45`},{id:`INC-4086`,severity:`MEDIUM`,node:`edge-us-east-01`,ip:`176.111.174.11`,signature:`Suspicious Bot User-Agent Rotation`,rps:490,status:`MITIGATED`,timestamp:`14:25:08`}];function t(e=24){let t=[],n=Date.now();for(let r=e-1;r>=0;r--){let e=new Date(n-r*5e3).toTimeString().slice(0,8),i=Math.round(4200+Math.sin(r*.4)*650+r%3*180),a=Math.round(420+Math.cos(r*.6)*190+r%4*95);t.push({label:e,legitimate:i,blocked:a,latencyMs:Math.round(28+r%5*4)})}return t}function n(e){let t=e[e.length-1]||{legitimate:4500,blocked:480,latencyMs:32},n=new Date().toTimeString().slice(0,8),r=Math.round((Math.random()-.48)*520),i=Math.round((Math.random()-.45)*260),a=Math.max(2400,Math.min(7200,t.legitimate+r)),o=Math.max(120,Math.min(2400,t.blocked+i));return{label:n,legitimate:a,blocked:o,latencyMs:Math.max(18,Math.min(95,Math.round(24+o/45)))}}function r(e,t=`ALL`,n=``){let r=String(t).toUpperCase().trim(),i=String(n).toLowerCase().trim();return e.filter(e=>!(r!==``&&r!==`ALL`&&e.severity!==r||i!==``&&!`${e.id} ${e.node} ${e.ip} ${e.signature}`.toLowerCase().includes(i)))}function i(e,t){let n=e[e.length-1]||{legitimate:0,blocked:0,latencyMs:0},r=t.filter(e=>e.status===`ACTIVE`).length,i=t.filter(e=>e.status===`MITIGATED`).length;return{rps:n.legitimate+n.blocked,blocked:n.blocked,activeIncidents:r,mitigatedCount:i,latencyMs:n.latencyMs,threatLevel:r>=3?`ELEVATED`:r>=1?`GUARDED`:`NOMINAL`}}function a(e){let t=window.devicePixelRatio||1,n=e.clientWidth||420,r=e.clientHeight||220;(e.width!==Math.round(n*t)||e.height!==Math.round(r*t))&&(e.width=Math.round(n*t),e.height=Math.round(r*t));let i=e.getContext(`2d`);return i.save(),i.scale(t,t),i.clearRect(0,0,n,r),{ctx:i,width:n,height:r}}function o(e,t){if(!e||!t.length)return;let{ctx:n,width:r,height:i}=a(e),o={top:16,right:14,bottom:26,left:46},s=r-o.left-o.right,c=i-o.top-o.bottom,l=Math.max(1e3,...t.map(e=>e.legitimate))*1.15;n.strokeStyle=`rgba(36, 43, 39, 0.1)`,n.fillStyle=`#5b6458`,n.font=`11px "JetBrains Mono", monospace`;for(let e=0;e<=4;e++){let t=o.top+c*e/4;n.beginPath(),n.moveTo(o.left,t),n.lineTo(r-o.right,t),n.stroke(),n.fillText(String(Math.round(l*(1-e/4))),4,t+4)}let u=e=>o.left+e/Math.max(1,t.length-1)*s,d=e=>o.top+c-e/l*c,f=(e,r,i)=>{n.beginPath(),t.forEach((t,r)=>{let i=u(r),a=d(t[e]);r===0?n.moveTo(i,a):n.lineTo(i,a)}),n.strokeStyle=r,n.lineWidth=2,n.stroke(),n.lineTo(u(t.length-1),o.top+c),n.lineTo(u(0),o.top+c),n.closePath(),n.fillStyle=i,n.fill()};f(`legitimate`,`#2e6f5e`,`rgba(46, 111, 94, 0.16)`),f(`blocked`,`#b94a48`,`rgba(185, 74, 72, 0.18)`),n.fillStyle=`#5b6458`,[0,Math.floor(t.length/2),t.length-1].forEach(e=>{t[e]&&n.fillText(t[e].label,Math.min(r-58,Math.max(o.left,u(e)-22)),i-6)}),n.restore()}function s(e,t){if(!e)return;let{ctx:n,width:r,height:i}=a(e),o=Math.min(r*.34,110),s=i/2,c=Math.min(o-14,s-14,72),l=c*.62,u=t.reduce((e,t)=>e+t.value,0)||1,d=-Math.PI/2;t.forEach(e=>{let t=e.value/u*Math.PI*2;n.beginPath(),n.arc(o,s,c,d,d+t),n.arc(o,s,l,d+t,d,!0),n.closePath(),n.fillStyle=e.color,n.fill(),d+=t}),n.fillStyle=`#242b27`,n.font=`bold 14px "JetBrains Mono", monospace`,n.textAlign=`center`,n.fillText(`98.4%`,o,s+5),n.textAlign=`left`;let f=s-t.length*22/2+10,p=o+c+24;n.font=`12px "Inter", sans-serif`,t.forEach(e=>{n.fillStyle=e.color,n.fillRect(p,f-9,10,10),n.fillStyle=`#242b27`,n.fillText(`${e.label} (${e.value}%)`,p+16,f),f+=22}),n.restore()}function c(e,t){if(!e||!t.length)return;let{ctx:n,width:r,height:i}=a(e),o={top:16,right:14,bottom:26,left:40},s=r-o.left-o.right,c=i-o.top-o.bottom;n.strokeStyle=`rgba(36, 43, 39, 0.1)`,n.fillStyle=`#5b6458`,n.font=`11px "JetBrains Mono", monospace`;for(let e=0;e<=3;e++){let t=o.top+c*e/3;n.beginPath(),n.moveTo(o.left,t),n.lineTo(r-o.right,t),n.stroke(),n.fillText(`${Math.round(110*(1-e/3))}ms`,2,t+4)}let l=e=>o.left+e/Math.max(1,t.length-1)*s,u=(e,r)=>{n.beginPath(),t.forEach((t,r)=>{let i=Math.min(110,t.latencyMs*e),a=l(r),s=o.top+c-i/110*c;r===0?n.moveTo(a,s):n.lineTo(a,s)}),n.strokeStyle=r,n.lineWidth=2,n.stroke()};u(.65,`#2e6f5e`),u(1,`#c08427`),u(1.45,`#b94a48`),n.restore()}function l(e,t){if(!e)return;let{ctx:n,width:r,height:i}=a(e),o=Math.max(...t.map(e=>e.value),1),s=18;t.forEach(e=>{n.fillStyle=`#242b27`,n.font=`600 12px "JetBrains Mono", monospace`,n.fillText(e.label,8,s+12),n.fillStyle=`#5b6458`,n.textAlign=`right`,n.fillText(`${e.value.toLocaleString(`en-US`)}`,r-8,s+12),n.textAlign=`left`;let t=Math.max(12,(r-16)*e.value/o);n.fillStyle=`rgba(36, 43, 39, 0.1)`,n.fillRect(8,s+18,r-16,8),n.fillStyle=e.color,n.fillRect(8,s+18,t,8),s+=38}),n.restore()}var u=document.getElementById(`root`),d=t(24),f=e.map(e=>({...e})),p=`dashboard`,m=window.innerWidth<=1056,h=!1,g=`24H`,_=`ALL`,v=``,y=!1,b=[{time:`14:42:11`,method:`POST`,ip:`185.220.101.44`,endpoint:`/api/v1/auth/login`,size:`1.4 KB`,latency:84,status:`429 RATE LIMIT`,type:`err`},{time:`14:42:09`,method:`GET`,ip:`10.24.8.15`,endpoint:`/api/v1/telemetry/stream`,size:`12.8 KB`,latency:21,status:`200 OK`,type:`ok`},{time:`14:42:06`,method:`POST`,ip:`91.132.147.88`,endpoint:`/wp-login.php`,size:`0.9 KB`,latency:62,status:`403 WAF BLOCK`,type:`err`},{time:`14:42:03`,method:`GET`,ip:`172.16.4.91`,endpoint:`/healthz`,size:`0.3 KB`,latency:14,status:`200 OK`,type:`ok`},{time:`14:41:59`,method:`PUT`,ip:`45.155.205.19`,endpoint:`/api/v1/session/token`,size:`2.1 KB`,latency:48,status:`401 INVALID JWT`,type:`warn`}],x=[{label:`2xx OK`,value:84,color:`#2e6f5e`},{label:`3xx Redirect`,value:9,color:`#6b8f71`},{label:`4xx Blocked`,value:5,color:`#c08427`},{label:`5xx Error`,value:2,color:`#b94a48`}],S=[{label:`HTTP/3 (QUIC)`,value:4820,color:`#2e6f5e`},{label:`HTTP/2 TLS 1.3`,value:3910,color:`#4c7c6d`},{label:`WebSocket WSS`,value:1640,color:`#c08427`},{label:`gRPC mTLS`,value:890,color:`#5b6458`}];function C(e){return String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function w(){let e=i(d,f),t=!m||h,n=p===`threats`?`Incidents`:`Overview`,r=p===`threats`?`Rate limiting, upstream timeouts and security alerts`:`Gateway traffic, latency and response codes`;u.innerHTML=`
    <div class="app-container">
      ${h?`<div class="sidebar-backdrop" data-action="close-mobile"></div>`:``}

      <aside class="sidebar ${m&&!h?`collapsed`:``} ${h?`mobile-open`:``}">
        <div class="sidebar-logo">
          <div class="logo-badge-wrap">
            <span class="logo-icon text-primary" aria-hidden="true">◈</span>
            ${t?`<span class="logo-text">secops</span>`:``}
          </div>
          <button type="button" class="sidebar-toggle-action-btn" data-action="toggle-sidebar" aria-label="Toggle Sidebar">
            ${m?`›`:`‹`}
          </button>
          <button type="button" class="sidebar-close-mobile-btn" data-action="close-mobile" aria-label="Close Menu">✕</button>
        </div>

        <nav class="sidebar-nav">
          <button type="button" class="nav-item ${p===`dashboard`?`active`:``}" data-tab="dashboard">
            <span class="nav-icon">◫</span>
            ${t?`<span class="nav-label">Overview</span>`:``}
          </button>
          <button type="button" class="nav-item ${p===`threats`?`active`:``}" data-tab="threats">
            <span class="nav-icon">⚠</span>
            ${t?`<span class="nav-label">Incidents</span>`:``}
            ${e.activeIncidents?`<span class="nav-badge ${m&&!h?`collapsed-badge`:``}">${e.activeIncidents}</span>`:``}
          </button>
        </nav>
      </aside>

      <div class="main-content">
        <header class="header">
          <div class="header-left-group">
            <button type="button" class="mobile-menu-trigger-btn" data-action="open-mobile" aria-label="Open menu">☰</button>
            <div class="header-title-section">
              <div class="header-title-row">
                <h1 class="header-title">${n}</h1>
                <span class="env-pill"><span class="env-dot"></span>eu-central-1</span>
              </div>
              <p class="header-subtitle">${r}</p>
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
                <span class="widget-value font-mono">${e.threatLevel}</span>
                <span class="widget-label">Threat Status</span>
              </div>
            </div>
          </div>
        </header>

        <main class="content-area">
          ${p===`threats`?E():T(e)}
        </main>
      </div>
    </div>
  `,p===`dashboard`&&D()}function T(e){return`
    <div class="dashboard">
      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Requests / sec</span></div>
          <div class="kpi-value font-mono" id="kpi-rps">${e.rps.toLocaleString(`en-US`)}</div>
          <div class="kpi-footer"><span class="trend trend-good">+4.2%</span><span>vs last week</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Rejected (4xx/5xx)</span></div>
          <div class="kpi-value font-mono" id="kpi-blocked">${e.blocked.toLocaleString(`en-US`)}</div>
          <div class="kpi-footer"><span class="trend trend-good">-8.1%</span><span>mitigated by WAF</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Latency p95</span></div>
          <div class="kpi-value font-mono" id="kpi-latency">${e.latencyMs} ms</div>
          <div class="kpi-footer"><span class="trend trend-good">-3 ms</span><span>vs yesterday</span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-header"><span class="kpi-title">Open incidents</span></div>
          <div class="kpi-value font-mono" id="kpi-active">${e.activeIncidents}</div>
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
              ${[`1H`,`6H`,`24H`,`7D`].map(e=>`<button type="button" class="${e===g?`active`:``}" data-range="${e}">${e}</button>`).join(``)}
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
            <button type="button" class="btn btn-secondary btn-xs" data-action="toggle-feed">${y?`Resume`:`Pause`}</button>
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
              ${b.map(e=>`
                <tr>
                  <td class="font-mono text-muted">${e.time}</td>
                  <td class="font-mono">${e.method}</td>
                  <td class="font-mono">${e.ip}</td>
                  <td class="font-mono text-muted feed-endpoint">${e.endpoint}</td>
                  <td class="font-mono text-muted num">${e.size}</td>
                  <td class="font-mono text-muted num">${e.latency} ms</td>
                  <td><span class="code-pill code-${e.type}">${e.status}</span></td>
                </tr>`).join(``)}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `}function E(){let e=r(f,_,v);return`
    <div class="dashboard">
      <section class="card panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Security Incidents</h2>
            <p class="panel-subtitle">Active alerts and WAF mitigations</p>
          </div>
          <div class="panel-actions" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <div class="segmented" role="group">
              ${[`ALL`,`CRITICAL`,`HIGH`,`MEDIUM`].map(e=>`<button type="button" class="${e===_?`active`:``}" data-severity="${e}">${e}</button>`).join(``)}
            </div>
            <input type="search" id="inc-search" value="${C(v)}" placeholder="Search IP or signature..." class="btn btn-secondary btn-xs" style="text-align:left;min-width:190px;" />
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
              ${e.map(e=>`
                <tr>
                  <td class="font-mono">${C(e.id)}</td>
                  <td><span class="code-pill ${e.severity===`CRITICAL`?`code-err`:e.severity===`HIGH`?`code-warn`:`code-ok`}">${C(e.severity)}</span></td>
                  <td class="font-mono">${C(e.node)}</td>
                  <td class="font-mono text-muted">${C(e.ip)}</td>
                  <td>${C(e.signature)}</td>
                  <td>
                    ${e.status===`MITIGATED`?`<span class="code-pill code-ok">MITIGATED</span>`:`<button type="button" class="btn btn-secondary btn-xs" data-mitigate="${C(e.id)}">Mitigate</button>`}
                  </td>
                </tr>`).join(``)}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `}function D(){o(document.getElementById(`chart-traffic`),d),s(document.getElementById(`chart-donut`),x),c(document.getElementById(`chart-latency`),d),l(document.getElementById(`chart-protocol`),S)}u.addEventListener(`click`,e=>{let t=e.target.closest(`[data-tab]`);if(t){p=t.dataset.tab,h=!1,w();return}let n=e.target.closest(`[data-action]`);if(n){let e=n.dataset.action;e===`toggle-sidebar`&&(m=!m),e===`open-mobile`&&(h=!0),e===`close-mobile`&&(h=!1),e===`toggle-feed`&&(y=!y),w();return}let r=e.target.closest(`[data-range]`);if(r){g=r.dataset.range,w();return}let i=e.target.closest(`[data-severity]`);if(i){_=i.dataset.severity,w();return}let a=e.target.closest(`[data-mitigate]`);if(a){let e=a.dataset.mitigate;f=f.map(t=>t.id===e?{...t,status:`MITIGATED`}:t),w()}}),u.addEventListener(`input`,e=>{if(e.target.id===`inc-search`){v=e.target.value,w();let t=document.getElementById(`inc-search`);t&&(t.focus(),t.setSelectionRange(v.length,v.length))}}),window.addEventListener(`resize`,()=>{p===`dashboard`&&D()}),w(),setInterval(()=>{if(!y&&(d.shift(),d.push(n(d)),p===`dashboard`)){let e=i(d,f),t=document.getElementById(`kpi-rps`),n=document.getElementById(`kpi-blocked`),r=document.getElementById(`kpi-latency`);t&&(t.textContent=e.rps.toLocaleString(`en-US`)),n&&(n.textContent=e.blocked.toLocaleString(`en-US`)),r&&(r.textContent=`${e.latencyMs} ms`),o(document.getElementById(`chart-traffic`),d),c(document.getElementById(`chart-latency`),d)}},2500);