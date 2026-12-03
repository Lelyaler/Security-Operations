# Cybersecurity Operations Center (SOC)

Interactive Security Operations Center (SOC) telemetry and incident mitigation console built with **Vanilla JavaScript (ES6+)**, **HTML5**, **Tailwind CSS**, and **HTML5 Canvas** (zero framework overhead).

- **Live Demo:** https://lelyaler.github.io/Security-Operations/
- **Stack:** JavaScript (ES6+), HTML5, Tailwind CSS, HTML5 Canvas, Vite, Vitest

## Features

- Real-time network traffic & blocked threat telemetry rendered on **HTML5 Canvas** with hover crosshair and tooltip.
- Incident queue with severity filtering (`ALL`, `CRITICAL`, `HIGH`, `MEDIUM`), search by IP/node/signature, and live mitigation workflow.
- Operator audit log and stream pause/resume controls.

## Development & Tests

```bash
npm install
npm test
npm run build
```
