<div align="center">

# 🌌 X-Road Galaxy

**Open-source interactive 3D learning platform for the [X-Road](https://x-road.global/) ecosystem.**

Explore X-Road components, PKI security layers, end-to-end REST & SOAP message flows, live ACL enforcement, troubleshooting labs, multi-instance federation, and certification quizzes inside a navigable 3D galaxy.

[![License: MIT](https://img.shields.io/badge/License-MIT-00D26A?style=for-the-badge)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/AbabacarDieneNdiaye/XROAD-GALAXY/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/AbabacarDieneNdiaye/XROAD-GALAXY/actions/workflows/ci.yml)
[![React 18](https://img.shields.io/badge/React-18-00C8FF?style=for-the-badge&logo=react&logoColor=050A14)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0066FF?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F%20%2B%20Drei-6A3CFF?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Bilingual](https://img.shields.io/badge/i18n-EN%20%7C%20FR-00C8FF?style=for-the-badge)](#internationalization)

</div>

---

## ✨ Vision & Mission

X-Road Galaxy transforms X-Road learning into an **immersive 3D experience** designed for:
- 🎓 **Students & candidates** preparing for NIIS X-Road certifications
- 🛡️ **Security Server & Central Server administrators**
- 🏗️ **Interoperability architects** designing resilient & federated ecosystems
- 💻 **Developers** integrating REST (`/r1`) and SOAP 4.0 services behind X-Road

---

## 🚀 Feature Overview (V1 → V3 Complete)

| Release | Module | Highlights |
| :--- | :--- | :--- |
| **V1** | **🔭 3D Architecture Explorer** | Navigable 3D galaxy with Central Server, Configuration Proxy, Trust Services (CA, OCSP, TSA), Client & Provider Security Servers, Members, Subsystems, and Information Systems. Smooth camera presets + `Ctrl+K` quick index. |
| **V1** | **📚 Component Encyclopedia** | Bilingual (EN / FR) technical sheets: roles, X-Road identifiers (`INSTANCE/CLASS/MEMBER/SUBSYSTEM`), TCP ports (`5500`, `5577`, `4000`, `4001`), protocols, connected nodes, and certification key takeaways. |
| **V1** | **🛡️ Security View & X.509 Inspector** | Isolate cryptographic layers (*mTLS Tunnel*, *PKI / OCSP / TSA*, *ACL & Identity*, *Global Config*) and inspect AUTH, SIGN, Root CA, TSA, and Internal TLS certificates. |
| **V1** | **⚡ Message Flow Simulator** | Animated step-by-step **REST `/r1`**, **SOAP 4.0**, and **Global Configuration Sync** flows with Play/Pause, speed control (`0.5x`–`2x`), Follow Cam, and HTTP/XML header previews. |
| **V1** | **🎓 Certification Quiz Mode** | 48 balanced & sourced bilingual questions (shuffled options) across Architecture, Security & PKI, Flows, and Administration — **Practice Mode** (instant explanation + jump to 3D node) & timed **Mock Exam** (persisted in `localStorage`). |
| **V2** | **🧪 Interactive Request Lab** | Build custom REST/SOAP calls, toggle live Provider Security Server **ACL rules**, inspect exact requests/responses (`200 OK` vs `403 AccessDenied`), and watch unauthorized calls blocked in 3D before reaching the backend. |
| **V2** | **🚨 Failure & Troubleshooting Lab** | 6 real-world X-Road incidents (*Expired AUTH Cert*, *OCSP Revoked SIGN*, *Missing Provider ACL*, *Expired Global Config*, *Unreachable TSA*, *Locked Signer Token*) with **Diagnostic Challenge** mode, simulated system logs, progressive hints, Alert Red 3D fault traces, and live remediation replay. |
| **V3** | **🧱 Ecosystem Builder & Federation** | Add/remove custom Security Servers, Members & Subsystems directly in 3D, toggle cross-border **`FI-NORDIC` Federation**, and import/export Zod-validated JSON topologies. |
| **V3** | **📊 Real-Time Monitoring Center** | Continuous 3D traffic streams (`InstancedMesh`) proportional to live *Operational Monitoring* (`req/sec`, `p95`, error rate) and *Environmental Monitoring* (CPU/RAM/MessageLog health), with live fault injection correlated to 3D nodes. |
| **V3** | **🏛️ Governance & Learning Paths** | Simulate Central Operator workflows (*Member Onboarding*, *Zero-Downtime CA Rotation*, *Cross-Border Federation*) and track progress across **Developer**, **Administrator**, and **Architect** tracks. |

---

## 🧭 X-Road Architecture Modeled

```mermaid
flowchart LR
    CA["Certification Authority (CA)"] --> CS["Central Server"]
    CS --> CP["Configuration Proxy"]
    CS -. "Signed Global Config (60s)" .-> SSC["Client Security Server"]
    CP -. "Global Config / Federation" .-> SSP["Provider Security Server"]

    CIS["Consumer IS"] -->|"HTTPS + X-Road-Client"| SSC
    SSC <-->|"mTLS 1.3 (Port 5500) + Signed Payload"| SSP
    SSP -->|"ACL Verified (HTTPS)"| PIS["Provider IS"]

    SSC -. "OCSP (RFC 6960)" .-> OCSP["OCSP Responder"]
    SSP -. "OCSP (RFC 6960)" .-> OCSP
    SSC -. "Batch Timestamp (RFC 3161)" .-> TSA["Time-Stamping Authority"]
    SSP -. "Batch Timestamp (RFC 3161)" .-> TSA
```

---

## 🎨 Visual Identity

Inspired by **GitHub Globe**, cybersecurity dashboards, and space exploration:

| Token | Hex | Semantic Role |
| :--- | :--- | :--- |
| **Space Black** | `#050A14` | Deep space canvas background |
| **Primary Blue** | `#0066FF` | Security Servers & primary interactive actions |
| **Cyan** | `#00C8FF` | Active flows, REST/SOAP highlights & HUD focus |
| **Purple** | `#6A3CFF` | Central Governance, PKI Trust & Federation |
| **Security Green** | `#00D26A` | Verified mTLS tunnels, valid OCSP & passed ACLs |
| **Alert Red** | `#FF4B4B` | Expired/revoked certs, denied ACLs & fault traces |

- **Typography**: `Space Grotesk` (headings & HUD) · `Inter` (body content)
- **Resilience & Accessibility**: Built-in WebGL *Performance Mode*, `prefers-reduced-motion` support, keyboard-accessible component index (`Ctrl+K`), and automatic interactive 2D fallback when WebGL is unavailable.

---

## 🛠️ Tech Stack

- **Frontend & State**: React 18 · TypeScript (strict) · Vite 5 · Tailwind CSS · Zustand (`persist`) · Framer Motion · `react-i18next`
- **3D Graphics**: Three.js · `@react-three/fiber` · `@react-three/drei`
- **Data Integrity & QA**: Zod · Vitest · Testing Library · ESLint 9 · Prettier · GitHub Actions
- **Deployment**: Vercel (`vercel.json` included)

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** `>= 20`
- **npm** `>= 10`

### Run Locally

```bash
# Clone the repository
git clone https://github.com/AbabacarDieneNdiaye/XROAD-GALAXY.git
cd XROAD-GALAXY

# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev
```

### Quality & Verification Scripts

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run lint        # ESLint across src/
npm test            # Vitest suite (32 tests: Zod schemas, anti-bias, X-Ray, stores & UI)
npm run build       # Production build (tsc -b && vite build)
npm run preview     # Preview production bundle locally
```

---

## 📁 Project Structure

```text
src/
├── components/
│   ├── hud/            # TopBar, BottomControls (camera presets & legend)
│   ├── panels/         # Encyclopedia, Security, Flow, RequestLab, Troubleshoot,
│   │                   # Builder, Monitoring, Governance, ComponentsIndex
│   └── quiz/           # Certification Quiz modal (Practice & Mock Exam)
├── data/               # Data-driven, Zod-validated X-Road datasets
│   ├── topology.ts     # Core X-Road nodes, ports, certificates & links
│   ├── flows.ts        # REST /r1, SOAP 4.0 & Global Config sync scenarios
│   ├── requestLab.ts   # Request simulator callers, services & ACL engine
│   ├── failures.ts     # 5 real-world X-Road troubleshooting incidents
│   ├── governance.ts   # Federation nodes, governance workflows & role tracks
│   └── quiz.ts         # 32 bilingual certification questions
├── scene/              # React Three Fiber 3D galaxy, arcs, packets & traffic
├── store/              # Persisted Zustand stores (galaxy, quiz, request, etc.)
├── i18n/               # English & French translations
├── types/              # TypeScript contracts & Zod validation schemas
└── test/               # Data integrity, store & UI unit tests
```

---

## 🌍 Internationalization

X-Road Galaxy ships with full **English (`EN`)** and **French (`FR`)** support switchable live from the top bar. Adding another language only requires adding translations to `src/i18n/index.ts` and localized text fields — see [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 🤝 Contributing

Contributions are warmly welcome! All educational content (encyclopedia, flows, incidents, quiz questions, translations) is strictly decoupled from the 3D engine and automatically validated by **Zod** in CI.

- 📖 Read [CONTRIBUTING.md](CONTRIBUTING.md)
- 📋 Explore [docs/CADRAGE_PROJET.md](docs/CADRAGE_PROJET.md) & [docs/DECOUPAGE_SPRINTS.md](docs/DECOUPAGE_SPRINTS.md)

---

## 📄 License

This project is open-source software licensed under the **[MIT License](LICENSE)**.
