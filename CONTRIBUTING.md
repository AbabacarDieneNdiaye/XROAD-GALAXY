# Contributing to X-Road Galaxy

Thank you for helping make X-Road easier to learn for everyone!

## Data-Driven Contributions (No 3D Knowledge Needed)

All educational content is decoupled from the 3D rendering engine and validated automatically with **Zod** (`npm test`):

| Contribution Type | File | Zod Schema |
| :--- | :--- | :--- |
| Component Encyclopedia & Topology | `src/data/topology.ts` | `xroadNodeSchema`, `xroadConnectionSchema` |
| Message Flow Scenarios | `src/data/flows.ts` | `flowScenarioSchema` |
| Request Lab Callers & Services | `src/data/requestLab.ts` | `callerSubsystemSchema`, `providerServiceSchema` |
| Failure & Troubleshooting Incidents | `src/data/failures.ts` | `failureScenarioSchema` |
| Governance Workflows & Learning Tracks | `src/data/governance.ts` | `governanceWorkflowSchema` |
| Certification Quiz Questions | `src/data/quiz.ts` | `quizQuestionSchema` |
| UI Translations (EN / FR / New Languages) | `src/i18n/index.ts` | — |

## Adding a New Language

1. Duplicate the `en` resource block inside `src/i18n/index.ts` under your new ISO code (e.g. `et`, `fi`, `es`).
2. Add the language code to `Language` in `src/types/xroad.ts` and extend `LocalizedText` entries.
3. Run `npm run typecheck` to ensure zero missing translations.

## Pull Request Checklist

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
