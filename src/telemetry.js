export const INITIAL_INCIDENTS = [
  {
    id: 'INC-4091',
    severity: 'CRITICAL',
    node: 'edge-eu-west-02',
    ip: '185.220.101.44',
    signature: 'HTTP/2 Rapid Reset DDoS Spike',
    rps: 14200,
    status: 'ACTIVE',
    timestamp: '14:42:11',
  },
  {
    id: 'INC-4090',
    severity: 'HIGH',
    node: 'api-gateway-01',
    ip: '91.132.147.88',
    signature: 'Credential Stuffing /wp-login.php',
    rps: 3180,
    status: 'ACTIVE',
    timestamp: '14:40:04',
  },
  {
    id: 'INC-4089',
    severity: 'MEDIUM',
    node: 'auth-node-04',
    ip: '45.155.205.19',
    signature: 'JWT Signature Tampering Probe',
    rps: 640,
    status: 'ACTIVE',
    timestamp: '14:37:52',
  },
  {
    id: 'INC-4088',
    severity: 'HIGH',
    node: 'cdn-origin-03',
    ip: '103.145.12.90',
    signature: 'SQLi Union Payload in Query String',
    rps: 1290,
    status: 'MITIGATED',
    timestamp: '14:33:19',
  },
  {
    id: 'INC-4087',
    severity: 'CRITICAL',
    node: 'db-replica-01',
    ip: '194.26.135.72',
    signature: 'Automated Vulnerability Scanner Sweep',
    rps: 8950,
    status: 'ACTIVE',
    timestamp: '14:29:45',
  },
  {
    id: 'INC-4086',
    severity: 'MEDIUM',
    node: 'edge-us-east-01',
    ip: '176.111.174.11',
    signature: 'Suspicious Bot User-Agent Rotation',
    rps: 490,
    status: 'MITIGATED',
    timestamp: '14:25:08',
  },
];

export function createInitialSeries(points = 24) {
  const series = [];
  const now = Date.now();
  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now - i * 5000);
    const label = t.toTimeString().slice(0, 8);
    const legitimate = Math.round(4200 + Math.sin(i * 0.4) * 650 + (i % 3) * 180);
    const blocked = Math.round(420 + Math.cos(i * 0.6) * 190 + (i % 4) * 95);
    series.push({ label, legitimate, blocked, latencyMs: Math.round(28 + (i % 5) * 4) });
  }
  return series;
}

export function generateNextPoint(prevSeries) {
  const last = prevSeries[prevSeries.length - 1] || { legitimate: 4500, blocked: 480, latencyMs: 32 };
  const label = new Date().toTimeString().slice(0, 8);
  const deltaLegit = Math.round((Math.random() - 0.48) * 520);
  const deltaBlocked = Math.round((Math.random() - 0.45) * 260);
  const legitimate = Math.max(2400, Math.min(7200, last.legitimate + deltaLegit));
  const blocked = Math.max(120, Math.min(2400, last.blocked + deltaBlocked));
  const latencyMs = Math.max(18, Math.min(95, Math.round(24 + blocked / 45)));

  return { label, legitimate, blocked, latencyMs };
}

export function filterIncidents(incidents, severity = 'ALL', query = '') {
  const sev = String(severity).toUpperCase().trim();
  const q = String(query).toLowerCase().trim();

  return incidents.filter((inc) => {
    if (sev !== '' && sev !== 'ALL' && inc.severity !== sev) {
      return false;
    }
    if (q !== '') {
      const hay = `${inc.id} ${inc.node} ${inc.ip} ${inc.signature}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function computeKpis(series, incidents) {
  const latest = series[series.length - 1] || { legitimate: 0, blocked: 0, latencyMs: 0 };
  const activeIncidents = incidents.filter((i) => i.status === 'ACTIVE').length;
  const mitigatedCount = incidents.filter((i) => i.status === 'MITIGATED').length;

  return {
    rps: latest.legitimate + latest.blocked,
    blocked: latest.blocked,
    activeIncidents,
    mitigatedCount,
    latencyMs: latest.latencyMs,
    threatLevel: activeIncidents >= 3 ? 'ELEVATED' : activeIncidents >= 1 ? 'GUARDED' : 'NOMINAL',
  };
}
