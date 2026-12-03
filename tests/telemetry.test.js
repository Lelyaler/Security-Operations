import { describe, expect, it } from 'vitest';
import {
  INITIAL_INCIDENTS,
  computeKpis,
  createInitialSeries,
  filterIncidents,
  generateNextPoint,
} from '../src/telemetry.js';

describe('SOC Telemetry Engine', () => {
  it('filters incidents by severity and search query', () => {
    const critical = filterIncidents(INITIAL_INCIDENTS, 'CRITICAL');
    expect(critical.every((i) => i.severity === 'CRITICAL')).toBe(true);

    const byIp = filterIncidents(INITIAL_INCIDENTS, 'ALL', '185.220');
    expect(byIp).toHaveLength(1);
    expect(byIp[0].id).toBe('INC-4091');
  });

  it('generates valid initial and next telemetry points', () => {
    const series = createInitialSeries(10);
    expect(series).toHaveLength(10);

    const next = generateNextPoint(series);
    expect(next.legitimate).toBeGreaterThan(0);
    expect(next.blocked).toBeGreaterThan(0);
    expect(next.latencyMs).toBeGreaterThan(0);
  });

  it('computes threat level and KPIs from series and incidents', () => {
    const series = [{ label: '12:00:00', legitimate: 4000, blocked: 500, latencyMs: 30 }];
    const kpi = computeKpis(series, INITIAL_INCIDENTS);

    expect(kpi.rps).toBe(4500);
    expect(kpi.blocked).toBe(500);
    expect(kpi.activeIncidents).toBe(4);
    expect(kpi.threatLevel).toBe('ELEVATED');
  });
});
