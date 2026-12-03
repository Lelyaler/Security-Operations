# Cybersecurity Operations Center (SOC)

Security Operations Center (SOC) telemetry and incident mitigation console built with **Vanilla JavaScript (ES6+)**, **HTML5**, **Tailwind CSS**, and **HTML5 Canvas** (zero framework overhead).

- **Live Demo:** https://lelyaler.github.io/Security-Operations/
- **Stack:** JavaScript (ES6+), HTML5, Tailwind CSS v4, HTML5 Canvas, Vite, Vitest

## Key Features

- **4-Panel Telemetry Dashboard:** Traffic volume (clean vs. blocked), HTTP response codes donut chart, Latency percentiles (p50/p95/p99), and active connections by protocol rendered on **HTML5 Canvas**.
- **Live Traffic Feed:** Real-time edge gateway request stream with pause/resume control.
- **Incident Queue:** Severity filtering (`ALL`, `CRITICAL`, `HIGH`, `MEDIUM`), search by IP/node/signature, and live mitigation workflow.
- **Responsive Glassmorphism UI:** Collapsible sidebar navigation and mobile drawer.

## Development & Tests

```bash
npm install
npm test
npm run build
```
