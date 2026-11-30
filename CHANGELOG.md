# Changelog

All notable changes to **X-Road Galaxy** are documented in this file.

## [3.1.0] — 2026-11-30 (Stabilization & Certification Fidelity)

### Added
- **Security Server Internal Model & X-Ray View (Sprint C2)**:
  - Modeled 13 official NIIS Security Server sub-components (`xroad-proxy` Client/Server Proxy, `xroad-proxy-ui-api`, `xroad-signer`, `xroad-confclient`, `postgresql`, `xroad-addon-messagelog`, `metadata-services`, `xroad-opmonitor`, `xroad-monitor`, `xroad-autologin`, **ACME RFC 8555**, **SSCD/HSM**) and 11 validated internal links.
  - Added on-demand **X-Ray Internals / Radiographie** tab in `EncyclopediaPanel` with Core / Addon / External tier filters and interactive internal interaction links.
  - Added missing X-Road protocols (*Service Metadata Protocol*, *Download Signed Document*, *ACME RFC 8555*, *JMX Interfaces E & F*).
  - Added incident **`INC-06`**: *Signer Token Locked After Reboot (`Signer.CannotSign` / `CKR_USER_NOT_LOGGED_IN`)*.
- **Pedagogical Integrity & Fact-Checking (Sprint C1)**:
  - Expanded Certification Quiz from 32 to **48 sourced bilingual questions** with exact **25% / 25% / 25% / 25%** distribution across `a`/`b`/`c`/`d` and runtime option shuffling (`prepareQuizSession`).
  - Added `docs/FACT_CHECK.md` auditing all ports, intervals, protocols, error codes, and log paths against official NIIS documentation (`docs.x-road.global` & `nordic-institute/X-Road`).
  - Added `docs/SECURITY_AUDIT.md` classifying all `npm audit` findings and documenting production mitigations.
- **Performance, Accessibility & i18n (Sprints C3 & C4)**:
  - Added `React.lazy` + `<Suspense>` code splitting for `GalaxyCanvas` (deferring Three.js) and all 9 mode panels.
  - Added collision-free 3D layout algorithm (`findNonCollidingPosition`) in `src/scene/layout.ts` for Ecosystem Builder nodes (minimum 2.6-unit spacing verified across 20+ nodes).
  - Added `usePrefersReducedMotion` hook inside 3D scene (`Starfield`, `GalaxyNodeMesh`, `TrafficStream`).
  - Added `role="dialog"`, `aria-modal="true"`, Escape closing on `QuizModal`, and `aria-live="polite"` status regions on `QuizModal`, `RequestLabPanel`, and `TroubleshootPanel`.
  - Added automated test suites for i18n EN/FR key parity, quiz anti-bias, Security Server internals, 3D collision-free layout, and WebGL-fallback smoke tests (**38 tests across 10 files**).

### Fixed
- Eliminated per-frame `new THREE.Vector3()` allocation in `GalaxyNodeMesh.tsx`.
- Corrected X-Road log filenames (`configuration_client.log`, `proxy.log` for ACL and messagelog), Central Server port `4001` description, and simulated X-Road version label (`7.x (sim)`).
- Extracted all remaining hardcoded English UI strings into `src/i18n/index.ts`.
- Added 100 KB / 50-node defensive cap to `useBuilderStore.importTopologyJson`.
- Removed stale `V2 · S6` badge from `RequestLabPanel` and synced `docs/DECOUPAGE_SPRINTS.md`.

## [3.0.0] — 2026-11-22 (Initial Open-Source Release)
- Complete V1 (3D Explorer, Encyclopedia, Security View, Flow Simulator, Quiz), V2 (Request Lab, Troubleshooting Lab), and V3 (Ecosystem Builder + Federation, Monitoring Center, Governance Simulator + Role-Based Learning Paths) under MIT license.
