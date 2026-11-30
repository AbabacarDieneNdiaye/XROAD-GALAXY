# X-Road Galaxy — Sprints de correction (v3.0.0 → v3.1.0)

> **Contexte** : audit de la v3.0.0 (voir l'analyse du 30/11/2026).
> **Références** : [CADRAGE_PROJET.md](./CADRAGE_PROJET.md) · [DECOUPAGE_SPRINTS.md](./DECOUPAGE_SPRINTS.md)
> **Objectif** : rendre le projet publiable, fidèle à X-Road, accessible et performant, sans ajouter de nouvelle fonctionnalité majeure.
> **Estimations** : indicatives, à recalibrer après le sprint C0.

---

## 1. Constats à corriger (source de vérité)

| # | Constat | Gravité | Sprint |
| :-: | :--- | :-: | :-: |
| F1 | Le dépôt GitHub `AbabacarDieneNdiaye/XROAD-GALAXY` est vide : rien n'est encore poussé (commit local `v3.0.0`) | 🔴 Bloquant | C0 |
| F2 | Aucune vérification visuelle réelle n'a été faite (Chrome sans débogage à distance) | 🔴 Bloquant | C0 |
| F3 | Quiz : bonne réponse = `a` ou `b` dans 29 questions sur 32 (jamais `d`) → score devinable | 🔴 Élevé | C1 |
| F4 | Faits techniques jamais confrontés au Handbook officiel (2 PDF fournis non lus) | 🔴 Élevé | C1 |
| F5 | Security Server modélisé comme une boîte noire ; absents : Client/Server Proxy, Signer, Configuration Client, Message Log, Metadata, ACME, SSCD/HSM | 🟠 Élevé | C2 |
| F6 | Chaînes codées en dur en anglais (Encyclopédie, Builder, Pannes, console) | 🟠 Moyen | C3 |
| F7 | Accessibilité surévaluée (pas de piège de focus, canvas sans alternative complète, aucun test a11y) | 🟠 Moyen | C3 |
| F8 | Bundle `three` ≈ 997 kB sans chargement différé ; allocations par frame ; un label DOM par nœud | 🟠 Moyen | C4 |
| F9 | Builder : placement circulaire fixe → collisions probables avec les nœuds existants | 🟡 Moyen | C4 |
| F10 | Aucun test de la scène 3D ; 7 vulnérabilités npm signalées à l'installation (non analysées) | 🟡 Moyen | C0 / C4 |
| F11 | Docs obsolètes : 29 cases `[ ]` non cochées, badge `V2 · S6` visible, badge CI vers un dépôt inexistant | 🟡 Faible | C0 |
| F12 | 6 PDF/PNG de référence NIIS non suivis à la racine (licence non vérifiée) | 🟡 Faible | C0 |

---

## 2. Vue d'ensemble

| Sprint | Thème | Durée est. | Priorité | Prérequis externes |
| :--- | :--- | :-: | :-: | :--- |
| **C0** | Déblocage, QA réelle & hygiène du dépôt | 3 j | P0 | Dépôt GitHub créé, Chrome en débogage à distance |
| **C1** | Intégrité pédagogique (quiz + vérification des faits) | 1 sem. | P0 | — (les 2 PDF locaux sont lisibles) |
| **C2** | Modèle détaillé du Security Server | 1,5 sem. | P1 | Résultats de C1 |
| **C3** | i18n complète & accessibilité | 1 sem. | P1 | — |
| **C4** | Performance, layout 3D & tests de scène | 1 sem. | P1 | Baseline de C0 |
| **Release** | `v3.1.0` | 1 j | — | C0 → C4 terminés |

```mermaid
flowchart LR
    C0["C0 Déblocage & QA"] --> C1["C1 Quiz & faits"]
    C0 --> C4["C4 Perf & 3D"]
    C1 --> C2["C2 Security Server détaillé"]
    C2 --> C3["C3 i18n & a11y"]
    C3 --> R["Release v3.1.0"]
    C4 --> R
```

> C1 et C4 peuvent avancer en parallèle après C0. C3 vient après C2 pour traduire d'un coup les contenus ajoutés.

---

## 3. Règles communes

**Definition of Done (correction)**
- `npm run typecheck`, `npm run lint` (0 warning), `npm test` et `npm run build` passent.
- Chaque constat corrigé a un **test qui échouerait avant le correctif**.
- Textes visibles via i18n (EN + FR), aucune chaîne en dur ajoutée.
- Vérification visuelle réelle (captures avant/après) pour tout changement d'interface ou de scène.
- Docs concernées mises à jour dans la même PR.

**Règle d'honnêteté** : un point n'est « corrigé » que s'il a été observé fonctionner (test ou capture), pas seulement compilé.

---

## 4. Sprint C0 — Déblocage, QA réelle & hygiène (3 jours)

**Objectif** : publier le dépôt et obtenir une base de référence mesurée, avant toute modification de fond.

**Tâches**
- [x] **F1** Pousser `main` et le tag `v3.0.0` sur `AbabacarDieneNdiaye/XROAD-GALAXY` (`git push -u origin main --tags`) ; vérifier que le code est visible et la CI déclenchée (CI GitHub Actions verte : run `#46400429488`).
- [ ] **F2** Activer Chrome `chrome://inspect/#remote-debugging`, lancer une QA visuelle complète des 9 modes (FR puis EN, 1920 px et ~1100 px) ; consigner chaque défaut dans `docs/QA_BASELINE.md` avec capture.
- [x] **F10** Lancer `npm audit` (avec réseau), classer chaque alerte dev/prod, corriger ou documenter → `docs/SECURITY_AUDIT.md` + plafond 100 Ko sur l'import JSON du Builder.
- [x] **F11** Cocher `DECOUPAGE_SPRINTS.md`, retirer le badge `V2 · S6`, corriger le badge CI du README.
- [ ] **F12** Vérifier la licence des 6 documents NIIS ; les ranger dans `docs/reference/` avec attribution, ou les exclure via `.gitignore`.
- [ ] Mesurer la baseline : taille des bundles, FPS (scène complète), nombre de nœuds DOM — notée dans `docs/QA_BASELINE.md`.

**Critères d'acceptation**
- Dépôt public visible, CI GitHub exécutée au moins une fois.
- `docs/QA_BASELINE.md` liste tous les défauts visuels réellement observés (ou « aucun » par mode).
- Zéro alerte `npm audit` de niveau critique/haut en production, ou justification écrite.

**Risque** : la QA peut révéler des défauts non listés → les ajouter au backlog de C4 (ou C3 si textuels) plutôt que d'élargir C0.

---

## 5. Sprint C1 — Intégrité pédagogique (1 semaine)

**Objectif** : un quiz qui mesure vraiment la connaissance, et un contenu vérifié face à la source officielle.

**Tâches**
- [x] **F3** Mélanger l'ordre des options à chaque session (`useQuizStore.startQuiz` / `prepareQuizSession`), en gardant `correctOptionId` indépendant de la position affichée (`A / B / C / D`).
- [x] **F3** Rééquilibrer les données : 48 questions au total (12 `a`, 12 `b`, 12 `c`, 12 `d` — 25 % chacun).
- [x] **F3** Ajouter un test qui échoue si une lettre dépasse 35 % (ou < 15 %) des bonnes réponses dans les données, et un test du mélange (graine fixe) → `src/test/quizIntegrity.test.ts`.
- [x] **F4** Auditer les deux PDF locaux (`XRoad7_Administrator_Handbook_XCPng_XenOrchestra.pdf` et `Schemas XRoad.pdf`) et la documentation officielle NIIS (`docs.x-road.global`) → `docs/FACT_CHECK.md`.
- [x] **F4** Corriger toute affirmation non confirmée (`configuration_client.log`, `proxy.log` pour ACL/messagelog, port `4001` = enregistrement cert AUTH, version `7.x (sim)`).
- [x] Ajouter un champ optionnel `source` (référence documentaire) dans le schéma Zod du quiz et des fiches.

**Critères d'acceptation**
- Répartition des bonnes réponses : chaque lettre entre 15 % et 35 % sur le jeu de données.
- 100 % des affirmations chiffrées ont une ligne dans `FACT_CHECK.md` avec une source.
- Tests verts, dont les nouveaux tests de distribution et de mélange.

**Dépendance** : aucune (les deux PDF locaux sont présents et exploitables) ; si un point manque dans le Handbook fourni, le marquer explicitement « à vérifier contre docs.x-road.global ».

---

## 6. Sprint C2 — Modèle détaillé du Security Server (1,5 semaine)

**Objectif** : refléter l'architecture interne officielle (diagrammes fournis) pour la préparation à la certification.

**Tâches**
- [x] Étendre le modèle de données : `subComponents[]` et `internalLinks[]` sur un nœud (id, processus système, rôle, cœur/addon/externe, interfaces A/B/C/S/O/E/F), validé par Zod.
- [x] Modéliser les composants et processus officiels issus des diagrammes (`arc-ss_security_server_component_diagram.png` et `arc-ss_security_server_process_diagram.png`) dans `src/data/securityServerInternals.ts` :
  - **Cœur** : `xroad-proxy` (*Client Proxy* + *Server Proxy*), `xroad-proxy-ui-api` (*Admin Console* + *Management REST API*), `xroad-signer` (*keystore* / *keyconf*), `xroad-confclient` (*Configuration Client*), `postgresql` (bases `serverconf`, `messagelog`, `op-monitor`).
  - **Addons** : `xroad-addon-messagelog` (optionnel — conditionne l'appel TSA), *Metadata Services*, `xroad-opmonitor` (*Operational Monitoring*), `xroad-monitor` (*Environmental Monitoring* / `sensordata`), `xroad-autologin`.
  - **Externes** : **ACME (RFC 8555)**, **SSCD/HSM**.
- [x] Nouvelle vue « Radiographie » à la demande (`SecurityServerXRay.tsx`) dans `EncyclopediaPanel` sur les Security Servers, avec filtres Cœur/Addons/Externes, interfaces (A/B/C/S/O/E/F), protocoles et interactions internes cliquables.
- [x] Mettre à jour les flux (`src/data/flows.ts`) : `xroad-signer` pour OCSP & signature, `xroad-addon-messagelog` pour l'horodatage TSA, distinction *Client Proxy* / *Server Proxy* et `xroad-confclient`.
- [x] Ajouter les protocoles manquants : *Service Metadata Protocol*, *Download Signed Document*, *Management Services Protocol*, *ACME (RFC 8555)*, *JMX (E/F)*.
- [x] Questions de quiz sur ces composants (ajoutées en C1 → 48 questions) + nouveau scénario de panne `INC-06` (*Jeton Signer verrouillé / `CKR_USER_NOT_LOGGED_IN`*) validé par tests (`src/test/securityServerInternals.test.ts`).

**Critères d'acceptation**
- Chaque composant interne est cliquable et a une fiche EN/FR avec source.
- Les flux REST/SOAP désignent le bon sous-composant à chaque étape.
- Les tests de cohérence du graphe (aucun lien orphelin) couvrent les sous-composants.

**Risque** : la 3D devient illisible → imposer l'affichage des sous-composants **uniquement à la demande** (vue dédiée), pas dans la galaxie globale.

---

## 7. Sprint C3 — i18n complète & accessibilité (1 semaine)

**Objectif** : zéro texte non traduit, et une accessibilité démontrée, pas supposée.

**Tâches**
- [ ] **F6** Extraire toutes les chaînes en dur repérées :
  - `EncyclopediaPanel.tsx` (`Protocols`, `Network Ports`, `Algorithm:`, `Validity:`)
  - `BuilderPanel.tsx` (options de type + placeholder)
  - `GovernancePanel.tsx` (`Onboarding`, `CA Rotation`, `Federation`)
  - `MonitoringPanel.tsx` (`LIVE`, `PAUSED`)
  - `TroubleshootPanel.tsx` (`X-Road Diagnostic Console`) et libellés de `snapshot` dans `failures.ts` (`LocalizedText`)
  - Retrait définitif du badge `V2 · S6` dans `RequestLabPanel.tsx:70` (déjà planifié en C0, vérifié ici par test).
- [ ] **F6** Ajouter un test qui parcourt les composants et échoue s'il trouve du texte JSX non issu de `t()` / `LocalizedText`, et un test de parité des clés EN/FR.
- [ ] **F7** Piège de focus et fermeture `Échap` sur le tiroir d'index et la modale de quiz ; `aria-label`, `aria-live` pour les résultats (quiz, requêtes, pannes).
- [ ] **F7** Alternative textuelle au canvas : liste navigable au clavier des nœuds et de leurs liens, utilisable dans tous les modes.
- [ ] **F7** Respecter `prefers-reduced-motion` dans la scène (arrêt des rotations, particules statiques), pas seulement dans le CSS.
- [ ] **F7** Ajouter `vitest-axe` sur les panneaux principaux ; viser 0 violation critique.

**Critères d'acceptation**
- Parité parfaite des clés EN/FR vérifiée par test.
- Parcours complet d'un mode (ex. Pannes) possible **au clavier seul**.
- 0 violation axe de niveau critique/sérieux sur les 9 panneaux.

---

## 8. Sprint C4 — Performance, layout 3D & tests de scène (1 semaine)

**Objectif** : tenir un rythme fluide sur un laptop standard et éviter les chevauchements.

**Tâches**
- [ ] **F8** Chargement différé : `React.lazy` pour la scène et pour chaque panneau ; vérifier que le premier affichage reste utilisable pendant le chargement de `three`.
- [ ] **F8** Supprimer les allocations par frame (`new THREE.Vector3` à `src/scene/GalaxyNodeMesh.tsx:59`) via un `useRef(new THREE.Vector3())` réutilisé.
- [ ] **F8** Réduire les labels DOM : afficher le label complet seulement pour le nœud survolé/sélectionné/actif ; badge court sinon (ou labels par distance).
- [ ] **F9** Remplacer le placement circulaire du Builder par un algorithme d'évitement de collisions (distance minimale), avec test unitaire pur sur la fonction de layout.
- [ ] **F10** Ajouter un test de fumée de la scène (rendu sans erreur de `GalaxySceneContent` avec un renderer de test) et, si Chrome le permet, un scénario Playwright minimal par mode.
- [ ] Corriger les défauts visuels listés dans `QA_BASELINE.md` (chevauchements HUD/panneaux, texte tronqué).
- [ ] Définir un **budget de performance** et le vérifier en CI : bundle initial < 350 kB gzip hors `three`, FPS ≥ 55 sur scène complète en mode Performance.

**Critères d'acceptation**
- Taille du chunk initial mesurée avant/après, objectif : réduction ≥ 30 %.
- Aucun nœud du Builder à moins de la distance minimale d'un autre nœud (test).
- Tous les défauts bloquants de `QA_BASELINE.md` fermés ou justifiés.

---

## 9. Release v3.1.0 (1 jour)

- [ ] Rejouer la QA visuelle complète (mêmes scénarios que C0) et comparer à la baseline.
- [ ] Mettre à jour `package.json` (`3.1.0`), README (nombre de tests/questions réels), `CHANGELOG.md`.
- [ ] Tag `v3.1.0`, publication GitHub Release avec captures.

---

## 10. Ce dont j'ai besoin de ta part

| Quand | Action |
| :--- | :--- |
| Avant C0 | Créer le dépôt GitHub **Public** (sans README ni licence) pour débloquer le push |
| Avant C0 | Activer le débogage à distance de Chrome (`chrome://inspect/#remote-debugging`) pour la QA visuelle réelle |
| Avant C0 | Confirmer la licence/diffusion des 6 PDF/PNG NIIS présents à la racine (les versionner dans `docs/reference/` ou les ignorer via `.gitignore`) |
| Avant C2 | Valider le périmètre de la vue « Radiographie » : niveau processus (`xroad-proxy`, `xroad-signer`, `postgresql`...) ou niveau composants logiques |
