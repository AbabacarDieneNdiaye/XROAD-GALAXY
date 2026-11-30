# X-Road Galaxy — Document Global de Cadrage

> **Statut** : Cadrage initial (v1.0)  
> **Source** : [XRoad_Galaxy_Project_Vision.pdf](../XRoad_Galaxy_Project_Vision.pdf)  
> **Type** : Plateforme web open-source d'apprentissage interactif en 3D

---

## 1. Résumé exécutif & Vision

**X-Road Galaxy** est une plateforme éducative open-source qui transforme l'apprentissage de l'écosystème **X-Road** en une expérience 3D immersive. L'utilisateur navigue dans une « galaxie » interactive pour comprendre l'architecture distribuée, les mécanismes cryptographiques, le routage et les flux de messages X-Road.

- **Vision** : Faire de l'apprentissage d'X-Road une expérience visuelle, interactive et mémorable.
- **Mission** : Rendre X-Road facile à comprendre grâce à la visualisation, l'interaction et la simulation.
- **Public cible** :
  - Étudiants et professionnels préparant les certifications X-Road (NIIS).
  - Administrateurs système et exploitants de *Security Servers* / *Central Servers*.
  - Architectes logiciels et spécialistes de l'interopérabilité.
  - Développeurs intégrant des services REST/SOAP via X-Road.
- **Impact attendu** :
  - *Communautaire* : Réduire la courbe d'apprentissage d'X-Road et offrir une ressource gratuite et open-source pour la préparation aux certifications.
  - *Professionnel* : Démontrer une maîtrise avancée d'X-Road, React, Three.js, l'architecture système et la pédagogie technique.

---

## 2. Périmètre fonctionnel par version

### Version 1 — MVP (Comprendre X-Road)
1. **Explorateur d'architecture 3D** : Navigation fluide dans la galaxie X-Road, sélection/survol des nœuds, préréglages de caméra.
2. **Encyclopédie des composants** : Fiches pédagogiques détaillées (rôle, responsabilités, protocoles, ports, relations).
3. **Vue Sécurité (*Security View*)** : Visualisation des certificats (Auth/Sign), tunnels mTLS, autorités de certification (CA), OCSP, horodatage (TSA) et droits d'accès (ACL).
4. **Simulateur de flux de messages** : Animation pas-à-pas d'une requête et de sa réponse entre un système client et un système fournisseur (signature, chiffrement, validation, journalisation).
5. **Mode Quiz de certification** : Questions à choix multiples classées par thématique avec explications détaillées, suivi du score et liens vers les composants 3D concernés.

### Version 2 — Diagnostic & Troubleshooting (Dépanner X-Road)
1. **Simulateur de requêtes paramétrable** : Choix du consommateur, du fournisseur, du type de service (REST/SOAP) et inspection des en-têtes X-Road.
2. **Scénarios de pannes réalistes** : Certificat expiré ou révoqué (OCSP), erreur d'autorisation (ACL), *Global Configuration* expirée, TSA indisponible, problème mTLS.
3. **Exercices de troubleshooting** : Cas pratiques guidés où l'apprenant identifie la cause racine à partir de symptômes visuels et de journaux simulés.

### Version 3 — Écosystème & Gouvernance (Concevoir & Piloter)
1. **Constructeur d'écosystème (*Ecosystem Builder*)** : Création/modification de sa propre topologie X-Road (membres, sous-systèmes, serveurs, fédération) avec import/export JSON.
2. **Centre de monitoring** : Visualisation simulée de l'*Operational Monitoring* (latence, volume, taux d'erreur) et de l'*Environmental Monitoring*.
3. **Simulation de gouvernance** : Onboarding d'un membre, enregistrement de sous-système, gestion de la configuration globale et fédération entre instances.
4. **Parcours d'apprentissage avancés** : Tracks par profil (Développeur, Administrateur, Architecte) avec progression.

### Exigences transverses (dès la V1)
- **Internationalisation (i18n)** : Architecture multilingue prête dès le socle (anglais par défaut + français).
- **Contributions communautaires** : Données découplées (JSON/TS) pour permettre l'ajout facile de fiches, traductions, scénarios et questions de quiz via Pull Requests.
- **Accessibilité & Performance** : Mode performance (WebGL allégé), navigation clavier et vue texte/liste synchronisée.

---

## 3. Référentiel métier X-Road (Fidélité architecturale)

Pour garantir la crédibilité auprès des candidats aux certifications NIIS, la galaxie doit modéliser fidèlement l'architecture officielle X-Road :

| Couche | Composants | Rôle clé à illustrer |
| :--- | :--- | :--- |
| **Gouvernance & Configuration** | Central Server, Configuration Proxy | Gestion des membres, sécurité globale, distribution signée de la *Global Configuration*. |
| **Services de Confiance (*Trust Services*)** | CA (Certification Authority), OCSP Responder, TSA (Time-Stamping Authority) | Émission des certificats, vérification de révocation en temps réel, horodatage pour la non-répudiation. |
| **Échange sécurisé** | Security Server (Client & Provider) | Proxy sécurisé : mTLS, signature des messages, vérification ACL, *Message Log* & monitoring. |
| **Organisation & Services** | Member, Subsystem | Identité organisationnelle et regroupement logique (`INSTANCE/CLASS/MEMBER/SUBSYSTEM`). |
| **Applications métiers** | Consumer Information System, Provider Information System | Systèmes internes consommant ou exposant les services REST/SOAP via leur Security Server. |

### Cycle d'un message X-Road (à simuler en V1)
1. Le *Consumer IS* envoie la requête au *Client Security Server*.
2. Le *Client SS* vérifie la *Global Configuration*, signe le message (certificat *Sign*), vérifie le statut OCSP, journalise (*Message Log*) et ouvre un tunnel **mTLS** (certificat *Auth*) vers le *Provider SS*.
3. Le *Provider SS* authentifie le *Client SS*, valide la signature et la réponse OCSP, vérifie les **ACL** du sous-système/service, journalise et transmet la requête au *Provider IS*.
4. Le *Provider IS* retourne la réponse au *Provider SS*, qui la signe et la renvoie via le tunnel mTLS au *Client SS*.
5. Le *Client SS* valide la réponse, journalise et la délivre au *Consumer IS*.
6. En arrière-plan, les *Message Logs* sont horodatés par la **TSA** pour garantir la non-répudiation.

---

## 4. Architecture technique & Modélisation

### Stack technologique
- **Core** : React 18+, TypeScript (mode `strict`), Vite.
- **3D & Animations** : Three.js, `@react-three/fiber` (R3F), `@react-three/drei`, `@react-three/postprocessing` (Bloom maîtrisé), Framer Motion (transitions HUD/UI).
- **UI & Style** : Tailwind CSS.
- **État global** : Zustand (avec middleware `persist` pour la progression locale et les préférences).
- **Validation & i18n** : Zod (validation des données encyclopédie/quiz/topologie), `react-i18next`.
- **Qualité & Déploiement** : ESLint, Prettier, Vitest + Testing Library, GitHub Actions, Vercel.

### Architecture orientée données (*Data-Driven*)
Séparer strictement le moteur de rendu 3D des données métier permet d'alimenter la V2 (pannes), la V3 (*builder*), l'i18n et les contributions open-source sans réécrire la scène :

```text
src/
├── data/
│   ├── topology.default.ts   # Graphe 3D (nœuds, positions, liens, certificats)
│   ├── encyclopedia/         # Fiches composants structurées
│   ├── flows/                # Scénarios pas-à-pas (SOAP, REST, erreurs V2)
│   └── quiz/                 # Banque de questions validée par schéma Zod
├── scene/
│   ├── GalaxyCanvas.tsx      # Canvas R3F, lumières, post-processing
│   ├── nodes/                # Meshes 3D (Central, SecurityServer, Trust, etc.)
│   ├── connections/          # Courbes de flux, tunnels mTLS, particules
│   └── CameraRig.tsx         # Presets caméra et focus animé
├── components/
│   ├── hud/                  # Barre supérieure, sélecteur de mode, contrôles
│   ├── panels/               # Encyclopédie, inspecteur sécurité, simulateur
│   └── quiz/                 # Interface de quiz et résultats
├── store/
│   ├── useGalaxyStore.ts     # Sélection, mode actif, simulation, caméra
│   └── useQuizStore.ts       # Session quiz, scores persistés
├── i18n/                     # Fichiers de traduction (en, fr)
└── types/                    # Contrats TypeScript X-Road
```

---

## 5. Identité visuelle & Principes UX

- **Références** : *GitHub Globe*, dashboards cybersécurité, exploration spatiale.
- **Palette officielle** :
  - Fond principal (*Space Black*) : `#050A14`
  - Primaire (*Primary Blue*) : `#0066FF`
  - Accent / Flux (*Cyan*) : `#00C8FF`
  - Gouvernance / Trust (*Purple*) : `#6A3CFF`
  - Sécurité / Valide (*Security Green*) : `#00D26A`
  - Erreur / Alerte (*Alert Red*) : `#FF4B4B`
- **Typographie** : `Space Grotesk` (titres & HUD) et `Inter` (corps de texte & fiches).
- **Principes UX 3D** :
  - **Caméras guidées** : Toujours offrir un bouton « Réinitialiser la vue » et des vues prédéfinies (*Vue globale*, *Vue flux*, *Vue sécurité*).
  - **Lecture confortable** : Les contenus denses (encyclopédie, certificats, quiz) s'affichent dans des panneaux HUD 2D semi-transparents (*glassmorphism* sobre), jamais uniquement en texte 3D flottant.
  - **Feedback visuel clair** : Code couleur cohérent (vert = valide/chiffré, cyan = flux actif, violet = gouvernance/trust, rouge = erreur/révocation).

---

## 6. Analyse des points faibles, risques et recommandations

Cette section recense les faiblesses potentielles identifiées à partir de la vision initiale et les mesures correctives à intégrer dès le début du projet.

| # | Point faible / Risque identifié | Impact potentiel | Recommandation / Mesure de mitigation |
| :-: | :--- | :--- | :--- |
| **1** | **Omission de composants X-Road clés** dans la vision (CA, OCSP, TSA, Configuration Proxy, Information Systems, Global Config) | Perte de crédibilité auprès des candidats aux certifications NIIS et des architectes. | Intégrer les *Trust Services* (CA/OCSP/TSA) et les *Information Systems* dans la topologie et les flux dès la V1. |
| **2** | **Surcharge cognitive du « tout 3D »** (caméra désorientante, labels qui se chevauchent, trop d'effets lumineux) | L'aspect visuel nuit à la compréhension pédagogique au lieu de l'aider. | Mettre en place un `CameraRig` avec focus automatique, limiter les labels visibles au nœud survolé/sélectionné, et afficher les explications détaillées dans un panneau 2D dédié. |
| **3** | **Performances WebGL & compatibilité matérielle** (PC d'entreprise sans GPU dédié, mobiles, WebGL désactivé) | Chute de FPS, surchauffe ou page inutilisable sur une partie du public cible. | Utiliser `InstancedMesh` pour les étoiles/particules, limiter les shaders lourds, proposer un bouton *Mode Performance* (sans Bloom/ombres) et un fallback 2D/liste si WebGL échoue. |
| **4** | **Risque de dérive du périmètre V1 (*Scope Creep*)** : 5 modules complets dès la première version | Retards importants, fatigue projet, MVP jamais publié. | Découper la V1 en incréments livrables (scène + encyclopédie d'abord, puis sécurité, flux, quiz) avec une priorisation stricte (MoSCoW) et un jeu de données initial maîtrisé. |
| **5** | **Multilingue (i18n) relégué en fin de roadmap** | Refactoring coûteux de tous les composants, fiches et quiz si ajouté tardivement. | Installer `react-i18next` et structurer les clés/données traduisibles dès le Sprint 0 (commencer en EN + FR). |
| **6** | **Absence de gouvernance Open-Source & validation des données** (pas de licence, pas de format de contribution) | Frein aux contributions externes et risque de casser l'app via des données mal formées. | Choisir une licence (`MIT`), rédiger `CONTRIBUTING.md`, valider toutes les fiches/quiz via **Zod** dans la CI GitHub Actions. |
| **7** | **Absence de persistance de progression** (app 100 % frontend sans backend) | Perte de l'historique des quiz et de la progression à chaque rafraîchissement. | Utiliser Zustand `persist` (`localStorage`) pour sauvegarder les scores, badges et préférences (export/import JSON envisageable en V2/V3). |
| **8** | **Accessibilité (a11y) & SEO limités par le `<canvas>`** | Contenu invisible aux lecteurs d'écran et mal indexé sur Google. | Exposer l'encyclopédie et la navigation des composants en DOM sémantique navigable au clavier, supporter `prefers-reduced-motion`, et ajouter des métadonnées SEO propres. |
| **9** | **Modélisation simpliste des flux REST vs SOAP** | X-Road supporte historiquement SOAP et désormais REST (OpenAPI) ; confondre les deux induit en erreur. | Distinguer clairement les spécificités REST (`X-Road-Client` header) et SOAP (enveloppe/headers XML) dans les fiches et le simulateur. |

---

## 7. Qualité, CI/CD & Critères de succès (V1)

### Standards qualité
- **TypeScript strict** (`noImplicitAny`, `strictNullChecks`), zéro erreur ESLint.
- **Validation des données** : Tests automatisés vérifiant l'intégrité du graphe X-Road (aucun lien orphelin, chaque étape de flux référence des nœuds valides) et des questions de quiz.
- **Déploiement continu** : Preview automatique sur chaque Pull Request via Vercel, déploiement production sur `main`.

### Critères de succès de la V1
- **Technique** : ≥ 55–60 FPS sur un laptop standard, temps de chargement initial < 3 s, 0 erreur console, support desktop + tablette.
- **Pédagogique** : Couverture des notions clés de la certification *X-Road Architecture & Administration* (composants, certificats, cycle d'un message, sécurité) avec au moins 30 à 50 questions vérifiées.
- **Open-Source** : Dépôt documenté (`README.md`, `CONTRIBUTING.md`, `LICENSE`), déployé publiquement et prêt à recevoir des issues/PR.
