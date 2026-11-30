# Audit de Sécurité des Dépendances (`npm audit`)

> **Date** : 30/11/2026  
> **Commande** : `npm audit` et `npm audit --omit=dev`

## 1. Dépendances de production (`npm audit --omit=dev`)

| Paquet | Version installée | Sévérité | Advisory | Impact réel dans X-Road Galaxy (SPA 100 % client) | Action / Mitigation |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `zod` | `3.23.8` | **High** | `GHSA-mrhx-c7xc-m3w5` (épuisement mémoire sur collections surdimensionnées) | Faible : application statique sans backend. Le seul point d'entrée utilisateur est l'import JSON dans l'*Ecosystem Builder*. | **Mitigation appliquée** : plafond de 100 Ko + max 50 nœuds / 100 liens dans `useBuilderStore.importTopologyJson`. Migration vers Zod v4 planifiée en dette technique (breaking change). |
| `i18next` | `23.16.4` | **Moderate** | `GHSA-6jcc-5g8w-32mx` (`deepExtend` récursif) | Très faible : les ressources de traduction sont statiques et compilées dans le bundle (aucune entrée utilisateur passée à `addResourceBundle`). | Migration vers `i18next` v27 (breaking change) à évaluer avec `react-i18next`. |

## 2. Dépendances de développement uniquement

| Paquet | Sévérité | Advisory | Exposition production |
| :--- | :---: | :--- | :--- |
| `tinypool <=2.1.1` (via `vitest`) | **Critical** | `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr` | **Aucune** — utilisé uniquement lors de `npm test` (non bundlé dans `dist/`). |
| `@vitest/mocker <=4.1.11` (via `vitest`) | Moderate | `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` | **Aucune** — runner de tests uniquement. |
| `esbuild <=0.24.2` (via `vite 5.4`) | Moderate | `GHSA-67mh-4wv8-2f99` (serveur dev local uniquement) | **Aucune** en production — éviter d'exposer `vite --host` sur un réseau non fiable. |

## 3. Plan de mise à jour majeure
Les correctifs sans breaking change sont inexistants (`zod 4`, `i18next 27`, `vite 8`, `vitest 5`). Une montée de version majeure groupée devra faire l'objet d'une branche dédiée avec re-validation complète des tests et du build.
