# X-Road Galaxy — Découpage en Sprints

> **Référence** : [CADRAGE_PROJET.md](./CADRAGE_PROJET.md) · **Suite (corrections)** : [SPRINTS_CORRECTION.md](./SPRINTS_CORRECTION.md)  
> **Statut** : Releases V1, V2 et V3 implémentées (tag `v3.0.0`) — voir [SPRINTS_CORRECTION.md](./SPRINTS_CORRECTION.md) pour la stabilisation `v3.1.0`  
> **Cadence recommandée** : Sprints de 2 semaines (sauf Sprint 0 : 1 semaine)  
> **Approche** : Incrémentale — chaque sprint livre une version déployable sur Vercel

---

## 1. Cadre Agile (DoR & DoD)

### Definition of Ready (DoR)
- L'objectif métier/pédagogique de la user story est clair.
- Les données X-Road associées (composants, étapes de flux ou questions) sont validées sur le plan technique.
- Les critères d'acceptation sont définis.

### Definition of Done (DoD)
- Code TypeScript strict sans erreur de compilation ni d'avertissement ESLint bloquant.
- Textes externalisés via `i18n` (EN + FR).
- Tests unitaires passants (logique store, schémas Zod, utilitaires).
- Rendu vérifié sur desktop et en mode *Performance* (sans baisse critique de FPS).
- Déployé et vérifié sur l'environnement de preview Vercel.

---

## 2. Vue d'ensemble des Releases

| Release | Sprints | Durée estimée | Objectif majeur |
| :--- | :--- | :--- | :--- |
| **V1 — MVP** | Sprints 0 → 5 | 11 semaines | Explorateur 3D, Encyclopédie, Vue Sécurité, Simulateur de flux, Quiz Certification |
| **V2 — Diagnostic** | Sprints 6 → 8 | 6 semaines | Simulateur de requêtes, Scénarios de pannes, Exercices de troubleshooting |
| **V3 — Écosystème** | Sprints 9 → 11 | 6 semaines | Ecosystem Builder, Monitoring Center, Gouvernance & Parcours avancés |

---

## 3. Release V1 — MVP Learning Platform

### Sprint 0 — Initialisation & Socle Technique (1 semaine)
**Objectif** : Mettre en place un socle propre, typé, déployable et prêt pour l'open-source.

- **Tâches & Livrables** :
  - [x] Initialiser le dépôt Git, la licence (`MIT`), `README.md` et `CONTRIBUTING.md`.
  - [x] Initialiser le projet `Vite + React + TypeScript` avec Tailwind CSS, `Space Grotesk` et `Inter`.
  - [x] Configurer les design tokens de la charte (`#050A14`, `#0066FF`, `#00C8FF`, `#6A3CFF`, `#00D26A`, `#FF4B4B`).
  - [x] Installer et configurer `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `framer-motion`, `zod`, `react-i18next`.
  - [x] Définir les types TypeScript et schémas Zod du modèle X-Road (`Node`, `Connection`, `Certificate`, `FlowStep`, `QuizQuestion`).
  - [x] Mettre en place ESLint, Prettier, Vitest, GitHub Actions (lint + typecheck + test) et le déploiement continu Vercel.
- **Critère de sortie** : Une page « coquille vide » aux couleurs X-Road Galaxy avec un canvas R3F minimal est en ligne sur Vercel.

---

### Sprint 1 — Galaxie 3D & Explorateur d'Architecture (2 semaines)
**Objectif** : Permettre à l'utilisateur de naviguer dans l'écosystème X-Road en 3D et de sélectionner n'importe quel composant.

- **User Stories** :
  - En tant qu'apprenant, je vois la topologie complète X-Road dans un espace 3D immersif (Central Server, 2 Security Servers, Members, Subsystems, Information Systems, Trust Services CA/OCSP/TSA).
  - En tant qu'utilisateur, je peux orbiter, zoomer, cliquer sur un nœud et réinitialiser la caméra via des presets (*Global*, *Client*, *Provider*, *Trust*).
  - En tant qu'utilisateur sur machine modeste, je peux activer un mode *Performance* ou utiliser un fallback si WebGL n'est pas disponible.
- **Tâches techniques** :
  - [x] Créer `topology.default.ts` avec coordonnées 3D équilibrées et connexions typées.
  - [x] Modéliser les composants 3D distinctifs (géométries procédurales légères, halos, code couleur sémantique).
  - [x] Implémenter `CameraRig.tsx` avec transitions douces vers le nœud sélectionné.
  - [x] Créer le HUD minimal (barre supérieure, sélecteur de vues caméra, toggle mode Performance, sélecteur de langue EN/FR).
  - [x] Gérer l'état de sélection/survol dans `useGalaxyStore`.
- **Critère de sortie** : Exploration 3D fluide (60 FPS) de tous les composants X-Road avec focus caméra fonctionnel.

---

### Sprint 2 — Encyclopédie des Composants & Accessibilité (2 semaines)
**Objectif** : Transformer la scène 3D en véritable outil de référence documentaire et accessible.

- **User Stories** :
  - En tant qu'apprenant, lorsque je clique sur un composant 3D, un panneau latéral m'affiche sa fiche complète (rôle, responsabilités, ports/protocoles, certificats, interactions).
  - En tant qu'utilisateur, je peux rechercher un composant ou naviguer dans la liste complète (DOM/clavier) pour focaliser la caméra dessus.
- **Tâches techniques** :
  - [x] Rédiger les fiches encyclopédiques structurées (EN + FR) pour tous les composants X-Road (incluant Configuration Proxy, Message Log, REST vs SOAP).
  - [x] Développer le panneau `EncyclopediaPanel` animé (Framer Motion) avec onglets (*Vue d'ensemble*, *Technique/Ports*, *Relations*).
  - [x] Implémenter la barre de recherche rapide (`Ctrl+K` ou champ HUD) et l'index navigable au clavier (a11y).
  - [x] Ajouter les tests Zod validant l'exhaustivité des fiches par rapport aux nœuds de la topologie.
- **Critère de sortie** : Chaque composant de la galaxie possède une fiche pédagogique complète, bilingue et navigable à la souris comme au clavier.

---

### Sprint 3 — Vue Sécurité (*Security View*) (2 semaines)
**Objectif** : Rendre visibles et compréhensibles les mécanismes de sécurité X-Road.

- **User Stories** :
  - En tant qu'apprenant, je peux basculer en *Security View* pour isoler visuellement les couches de sécurité (mTLS, signatures, chaînes CA, OCSP, TSA, ACL).
  - En tant qu'utilisateur, je peux inspecter un certificat (Auth vs Sign) pour comprendre son émetteur, sa validité et son rôle.
- **Tâches techniques** :
  - [x] Implémenter les filtres de couches sécurité dans `useGalaxyStore` (toutes couches, mTLS, Trust/PKI, ACL).
  - [x] Ajouter les visuels 3D dédiés : tunnels mTLS chiffrés (`#00D26A`), liaisons de confiance CA/OCSP/TSA (`#6A3CFF`), badges de certificats sur les Security Servers.
  - [x] Créer le composant `CertificateInspector` (représentation pédagogique X.509 : Subject, Issuer, Usage Auth/Sign, Validité, Statut OCSP).
  - [x] Ajouter une légende interactive dans le HUD.
- **Critère de sortie** : L'utilisateur distingue clairement la différence entre certificat d'authentification (mTLS) et certificat de signature, ainsi que le rôle de la CA, d'OCSP et de la TSA.

---

### Sprint 4 — Simulateur de Flux de Messages (2 semaines)
**Objectif** : Visualiser de bout en bout le parcours sécurisé d'une requête X-Road.

- **User Stories** :
  - En tant qu'apprenant, je peux lancer une simulation de flux (ex. requête REST ou SOAP) et suivre le paquet animé étape par étape de bout en bout.
  - En tant qu'utilisateur, je peux mettre en pause, avancer/reculer d'une étape, ajuster la vitesse et lire l'explication exacte de chaque opération cryptographique.
- **Tâches techniques** :
  - [x] Concevoir le moteur de scénarios séquentiels (`flows/restFlow.ts`, `flows/soapFlow.ts`, `flows/globalConfigSync.ts`).
  - [x] Créer le rendu 3D du paquet en mouvement le long des courbes de Bézier avec effets d'état (signature, chiffrement, validation).
  - [x] Synchroniser optionnellement la caméra en mode *Suivi de paquet* (*Follow Cam*).
  - [x] Développer le panneau `FlowTimeline` (Play/Pause, Prev/Next, barre de progression, vitesse `0.5x / 1x / 2x`, détail technique de l'étape active).
  - [x] Tester la cohérence des scénarios (tous les nœuds/liens référencés existent).
- **Critère de sortie** : Au moins 2 à 3 flux complets (Requête REST, Requête SOAP, Synchronisation Global Config) sont jouables de manière fluide et pédagogique.

---

### Sprint 5 — Mode Quiz Certification, Polish & Lancement V1 (2 semaines)
**Objectif** : Permettre l'auto-évaluation orientée certification et livrer une V1.0.0 stable.

- **User Stories** :
  - En tant que candidat à la certification, je peux passer un quiz en mode *Entraînement* (feedback immédiat + lien vers le composant 3D) ou *Examen blanc* (chronométré, score final par thème).
  - En tant qu'utilisateur, ma progression et mes meilleurs scores sont sauvegardés localement.
- **Tâches techniques** :
  - [x] Rédiger et valider une banque initiale de 35 à 50 questions (Architecture, Sécurité/PKI, Flux & Protocoles, Administration) en EN et FR.
  - [x] Développer `useQuizStore` (persistance `localStorage`) et l'interface `QuizModal` / `QuizSummary`.
  - [x] Lier chaque correction de question au composant 3D correspondant (« Voir dans la galaxie »).
  - [x] Réaliser une passe complète d'optimisation (bundle splitting, lazy loading du quiz, FPS audit, `prefers-reduced-motion`, SEO/OpenGraph).
  - [x] Préparer la release `v1.0.0` (changelog, captures/GIFs dans le README, déploiement production).
- **Critère de sortie** : **Release V1.0.0 publique**, stable, documentée et testée.

---

## 4. Release V2 — Simulation Avancée & Troubleshooting

### Sprint 6 — Simulateur de Requêtes Paramétrable (2 semaines)
- Interface de construction de requête (sélection du *Consumer Subsystem*, *Provider Subsystem*, service REST/SOAP, paramètres).
- Prévisualisation pédagogique des en-têtes X-Road (`X-Road-Client` / en-têtes SOAP) et de la réponse simulée.
- Vérification dynamique des règles d'accès (ACL) avant exécution dans la scène 3D.

### Sprint 7 — Moteur de Scénarios de Pannes (2 semaines)
- Implémentation des états d'erreur dans la scène 3D (nœuds/liens en *Alert Red* `#FF4B4B`, interruption visuelle du flux au point exact de défaillance).
- Scénarios de pannes prêts à jouer :
  1. Certificat *Auth* ou *Sign* expiré.
  2. Certificat révoqué (échec vérification OCSP).
  3. Erreur d'autorisation (ACL manquante côté Provider).
  4. *Global Configuration* expirée / Central Server injoignable.
  5. TSA indisponible (impact sur l'horodatage des *Message Logs*).

### Sprint 8 — Exercices de Troubleshooting & Release V2 (2 semaines)
- Mode *Défi Diagnostic* : présentation d'une panne sans révéler la cause, accès à une console de logs simulés et à l'inspecteur de certificats/ACL.
- Système d'indices progressifs, validation du diagnostic et action de remédiation simulée (ex. renouveler le certificat, ajouter l'ACL, relancer le flux).
- Tests, ajustements UX et **Release V2.0.0**.

---

## 5. Release V3 — Écosystème, Monitoring & Gouvernance

### Sprint 9 — Ecosystem Builder (2 semaines)
- Mode édition de la galaxie : ajout/suppression de *Security Servers*, *Members*, *Subsystems* et liaisons.
- Support de la **fédération** (connexion de deux instances X-Road distinctes).
- Import / Export de topologies personnalisées au format JSON (avec validation Zod) et partage de configuration.

### Sprint 10 — Centre de Monitoring (2 semaines)
- Simulation de trafic continu dans la galaxie (particules proportionnelles au débit).
- Tableau de bord *Monitoring Center* : métriques d'*Operational Monitoring* (requêtes/sec, latence p95, taux d'erreur) et d'*Environmental Monitoring* (santé des Security Servers).
- Système d'alertes visuelles en temps réel corrélées aux nœuds 3D.

### Sprint 11 — Gouvernance, Parcours Avancés & Release V3 (2 semaines)
- Simulation de workflows de gouvernance (enregistrement d'un nouveau membre par le Central Server, approbation, rotation de CA).
- Parcours d'apprentissage guidés par rôle (*Parcours Développeur*, *Parcours Admin*, *Parcours Architecte*) combinant fiches, flux, troubleshooting et quiz.
- Finalisation de la documentation contributeurs (guides d'ajout de scénarios/langues) et **Release V3.0.0**.

---

## 6. Priorisation MoSCoW pour sécuriser la V1

En cas de contrainte de temps sur la V1, appliquer strictement cette priorisation :

- **Must Have (Indispensable V1)** : Scène 3D interactive, Encyclopédie complète (EN), Vue Sécurité de base (mTLS + certificats + Trust), Simulateur de flux REST/SOAP, Quiz certification (≥ 30 questions).
- **Should Have (Souhaité V1)** : Bilingue EN/FR complet, mode Performance WebGL, suivi caméra automatique (*Follow Cam*), recherche `Ctrl+K`.
- **Could Have (Bonus V1 si avance)** : Flux *Global Config Sync* animé, effets sonores optionnels discrets, partage de score de quiz.
- **Won't Have (Reporté V2/V3)** : Scénarios de pannes, requête personnalisée, *Ecosystem Builder*, *Monitoring Center*, authentification/backend.
