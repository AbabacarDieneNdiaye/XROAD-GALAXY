import type { GovernanceWorkflow, LearningTrack, XRoadConnection, XRoadNode } from '@/types/xroad';

export const FEDERATION_NODES: XRoadNode[] = [
  {
    id: 'fed-central-server',
    code: 'CS-FI',
    xroadIdentifier: 'FI-NORDIC',
    type: 'central-server',
    category: 'governance',
    name: {
      en: 'Federated Central Server (FI-NORDIC)',
      fr: 'Serveur Central Fédéré (FI-NORDIC)',
    },
    shortRole: {
      en: 'Partner national X-Road instance connected via Federation',
      fr: 'Instance X-Road nationale partenaire reliée par Fédération',
    },
    summary: {
      en: 'Represents an independent partner X-Road instance (FI-NORDIC) federated with EE-GALAXY via exchanged External Configuration Anchors.',
      fr: 'Représente une instance X-Road partenaire indépendante (FI-NORDIC) fédérée avec EE-GALAXY via l’échange de Configuration Anchors externes.',
    },
    responsibilities: {
      en: [
        'Manages its own autonomous member registry and trusted CAs',
        'Publishes external Global Configuration for cross-border discovery',
        'Enables cross-instance mTLS messaging without merging governance',
      ],
      fr: [
        'Gère son propre registre de membres et ses CA de confiance en toute autonomie',
        'Publie sa Global Configuration externe pour la découverte transfrontalière',
        'Permet les échanges mTLS inter-instances sans fusionner la gouvernance',
      ],
    },
    protocols: ['External Global Config', 'Configuration Anchor'],
    ports: [
      {
        port: '443',
        protocol: 'HTTPS',
        direction: 'bidirectional',
        purpose: {
          en: 'Cross-border Global Configuration exchange',
          fr: 'Échange transfrontalier de Global Configuration',
        },
      },
    ],
    certificates: [],
    keyTakeaways: {
      en: ['Federation preserves full national sovereignty while enabling direct cross-border Security Server mTLS tunnels.'],
      fr: ['La fédération préserve la pleine souveraineté nationale tout en ouvrant des tunnels mTLS directs entre Security Servers.'],
    },
    position: [7.4, 3.6, -5.8],
    scale: 1.15,
    color: '#A855F7',
    accentColor: '#00C8FF',
  },
  {
    id: 'fed-security-server',
    code: 'SS-FI',
    xroadIdentifier: 'FI-NORDIC/GOV/90000009/ss-nordic-01',
    type: 'security-server',
    category: 'security-server',
    name: {
      en: 'Federated Security Server (FI-NORDIC)',
      fr: 'Security Server Fédéré (FI-NORDIC)',
    },
    shortRole: {
      en: 'Cross-border Security Server reachable over mTLS 5500',
      fr: 'Security Server transfrontalier joignable en mTLS 5500',
    },
    summary: {
      en: 'Hosts partner services in the FI-NORDIC instance and accepts federated mTLS requests from EE-GALAXY Security Servers.',
      fr: 'Héberge les services partenaires dans l’instance FI-NORDIC et accepte les appels mTLS fédérés des Security Servers EE-GALAXY.',
    },
    responsibilities: {
      en: [
        'Downloads federated Global Configuration from both instances',
        'Enforces ACLs for cross-border EE-GALAXY subsystems',
        'Signs responses using FI-NORDIC Member SIGN certificate',
      ],
      fr: [
        'Télécharge la Global Configuration fédérée des deux instances',
        'Applique les ACL pour les sous-systèmes transfrontaliers EE-GALAXY',
        'Signe les réponses avec le certificat SIGN du Membre FI-NORDIC',
      ],
    },
    protocols: ['Federated mTLS 1.3 (Port 5500)', 'REST / SOAP'],
    ports: [
      {
        port: '5500',
        protocol: 'TCP / mTLS',
        direction: 'bidirectional',
        purpose: {
          en: 'Cross-border encrypted message exchange',
          fr: 'Échange chiffré transfrontalier de messages',
        },
      },
    ],
    certificates: [],
    keyTakeaways: {
      en: ['Cross-border REST paths simply target /r1/FI-NORDIC/... instead of /r1/EE-GALAXY/...'],
      fr: ['Les appels REST transfrontaliers ciblent simplement /r1/FI-NORDIC/... au lieu de /r1/EE-GALAXY/...'],
    },
    position: [8.8, 0.8, -1.6],
    scale: 1.08,
    color: '#00C8FF',
    accentColor: '#A855F7',
  },
];

export const FEDERATION_CONNECTIONS: XRoadConnection[] = [
  {
    id: 'conn-fed-anchor',
    from: 'config-proxy',
    to: 'fed-central-server',
    kind: 'global-config',
    securityLayer: 'governance',
    label: {
      en: 'Federated External Configuration Anchor Sync',
      fr: 'Synchro Configuration Anchor Externe (Fédération)',
    },
    protocol: 'External Global Config',
    encrypted: true,
    color: '#A855F7',
    arcHeight: 1.2,
  },
  {
    id: 'conn-fed-config',
    from: 'fed-central-server',
    to: 'fed-security-server',
    kind: 'global-config',
    securityLayer: 'governance',
    label: {
      en: 'FI-NORDIC Internal Global Config Sync',
      fr: 'Synchro Global Config Interne FI-NORDIC',
    },
    protocol: 'HTTP/HTTPS',
    encrypted: false,
    color: '#7C5CFF',
    arcHeight: 0.6,
  },
  {
    id: 'conn-fed-mtls',
    from: 'provider-ss',
    to: 'fed-security-server',
    kind: 'mtls-message',
    securityLayer: 'mtls',
    label: {
      en: 'Cross-Border Federated mTLS Tunnel (Port 5500)',
      fr: 'Tunnel mTLS Fédéré Transfrontalier (Port 5500)',
    },
    protocol: 'mTLS 1.3 Federated',
    encrypted: true,
    color: '#00D26A',
    arcHeight: 1.3,
  },
];

export const GOVERNANCE_WORKFLOWS: GovernanceWorkflow[] = [
  {
    id: 'gov-onboarding',
    code: 'GOV-01',
    title: {
      en: 'New Member & Security Server Onboarding',
      fr: 'Onboarding d’un nouveau Membre & Security Server',
    },
    summary: {
      en: 'Step through the official X-Road Operator approval lifecycle from member registration to live Global Configuration publication.',
      fr: 'Parcourez le cycle officiel d’approbation par l’Opérateur X-Road, de l’enregistrement du membre jusqu’à la publication en Global Configuration.',
    },
    steps: [
      {
        id: 'onb-1',
        actor: { en: 'X-Road Operator (Central Server)', fr: 'Opérateur X-Road (Central Server)' },
        title: { en: '1. Register Member & Subsystem Identity', fr: '1. Enregistrer le Membre et son Sous-système' },
        description: {
          en: 'The Central Server Operator registers the new legal organization (e.g., EE-GALAXY/COM/50000005) and its initial Subsystem code.',
          fr: 'L’Opérateur enregistre la nouvelle organisation légale (ex. EE-GALAXY/COM/50000005) et son code Sous-système sur le Central Server.',
        },
        actionButton: { en: 'Approve Member Registration', fr: 'Approuver l’enregistrement Membre' },
        highlightNodeIds: ['central-server', 'client-member'],
      },
      {
        id: 'onb-2',
        actor: { en: 'Member Admin + Approved CA', fr: 'Admin Membre + CA Approuvée' },
        title: { en: '2. Generate Keypairs & Issue AUTH / SIGN Certs', fr: '2. Générer les clés & émettre les certificats AUTH / SIGN' },
        description: {
          en: 'The Security Server generates AUTH and SIGN keys (ideally inside an HSM), submits CSRs to the Approved CA, and imports the signed X.509 certificates.',
          fr: 'Le Security Server génère ses clés AUTH et SIGN (idéalement dans un HSM), soumet les CSR à la CA approuvée et importe les certificats X.509 signés.',
        },
        actionButton: { en: 'Issue & Import X.509 Certs', fr: 'Émettre & importer les certificats X.509' },
        highlightNodeIds: ['trust-ca', 'client-ss'],
        highlightConnectionId: 'conn-ca-central',
      },
      {
        id: 'onb-3',
        actor: { en: 'Security Server → Central Server (Port 4001)', fr: 'Security Server → Central Server (Port 4001)' },
        title: { en: '3. Submit & Approve AUTH Registration Request', fr: '3. Soumettre & approuver la requête AUTH' },
        description: {
          en: 'The Security Server sends an automated management request (port 4001) to bind its AUTH certificate and IP address. The Central Server Operator reviews and approves it.',
          fr: 'Le Security Server envoie une requête de gestion (port 4001) liant son certificat AUTH et son IP. L’Opérateur du Central Server la valide.',
        },
        actionButton: { en: 'Approve Management Request', fr: 'Valider la requête de gestion' },
        highlightNodeIds: ['client-ss', 'central-server'],
        highlightConnectionId: 'conn-global-config-client',
      },
      {
        id: 'onb-4',
        actor: { en: 'Global Configuration Distribution', fr: 'Distribution Global Configuration' },
        title: { en: '4. Publish Signed Global Config Across Galaxy', fr: '4. Publier la Global Configuration signée' },
        description: {
          en: 'Within 60 seconds, every Security Server downloads the updated signed Global Configuration and can establish mTLS tunnels with the newly onboarded server!',
          fr: 'En moins de 60 secondes, tous les Security Servers téléchargent la Global Configuration mise à jour et peuvent dialoguer en mTLS avec le nouveau serveur !',
        },
        actionButton: { en: 'Publish & Complete Onboarding', fr: 'Publier & finaliser l’onboarding' },
        highlightNodeIds: ['central-server', 'config-proxy', 'client-ss', 'provider-ss'],
        highlightConnectionId: 'conn-global-config-proxy',
      },
    ],
  },
  {
    id: 'gov-ca-rotation',
    code: 'GOV-02',
    title: {
      en: 'Zero-Downtime CA & Trust Anchor Rotation',
      fr: 'Rotation de CA & Ancre de Confiance sans coupure',
    },
    summary: {
      en: 'Learn how X-Road Operators safely introduce a new Certification Authority and OCSP Responder without interrupting live exchanges.',
      fr: 'Découvrez comment un Opérateur X-Road déploie une nouvelle CA et un nouveau répondeur OCSP sans interrompre les flux temps réel.',
    },
    steps: [
      {
        id: 'ca-1',
        actor: { en: 'X-Road Operator', fr: 'Opérateur X-Road' },
        title: { en: '1. Register New Approved Root CA in Parallel', fr: '1. Enregistrer la nouvelle CA racine en parallèle' },
        description: {
          en: 'Upload the new CA root certificate alongside the existing one in the Central Server so both old and new certificates remain trusted during migration.',
          fr: 'Enregistrez la nouvelle CA racine aux côtés de l’ancienne sur le Central Server afin que les anciens et nouveaux certificats restent tous deux valides.',
        },
        actionButton: { en: 'Register Dual-Trust Root CA', fr: 'Enregistrer la CA en double confiance' },
        highlightNodeIds: ['trust-ca', 'central-server'],
        highlightConnectionId: 'conn-ca-central',
      },
      {
        id: 'ca-2',
        actor: { en: 'PKI Trust Services', fr: 'Services de Confiance PKI' },
        title: { en: '2. Bind New OCSP Responder & TSA Endpoints', fr: '2. Associer le nouveau répondeur OCSP & TSA' },
        description: {
          en: 'Configure the new CA’s OCSP Responder URL and certificate profile class, then distribute updated shared-params.xml via Global Configuration.',
          fr: 'Configurez l’URL du répondeur OCSP et la classe de profil de certificat, puis diffusez le shared-params.xml mis à jour via la Global Configuration.',
        },
        actionButton: { en: 'Publish PKI Endpoints', fr: 'Publier les endpoints PKI' },
        highlightNodeIds: ['trust-ocsp', 'trust-tsa', 'central-server'],
        highlightConnectionId: 'conn-ocsp-client',
      },
      {
        id: 'ca-3',
        actor: { en: 'All Security Servers', fr: 'Tous les Security Servers' },
        title: { en: '3. Roll Over Member Keys & Retire Legacy CA', fr: '3. Migrer les clés Membres & retirer l’ancienne CA' },
        description: {
          en: 'Once all Security Servers have transitioned to certificates issued by the new CA, the legacy CA is safely removed from the Central Server with zero downtime.',
          fr: 'Une fois tous les Security Servers migrés vers les certificats de la nouvelle CA, l’ancienne CA est retirée du Central Server sans aucune coupure.',
        },
        actionButton: { en: 'Complete Zero-Downtime Rotation', fr: 'Finaliser la rotation sans coupure' },
        highlightNodeIds: ['client-ss', 'provider-ss', 'trust-ca'],
        highlightConnectionId: 'conn-mtls-main',
      },
    ],
  },
  {
    id: 'gov-federation',
    code: 'GOV-03',
    title: {
      en: 'Cross-Border X-Road Federation Setup',
      fr: 'Mise en place d’une Fédération X-Road transfrontalière',
    },
    summary: {
      en: 'Connect EE-GALAXY with partner instance FI-NORDIC using External Configuration Anchors and Configuration Proxies.',
      fr: 'Connectez EE-GALAXY à l’instance partenaire FI-NORDIC via des Configuration Anchors externes et des Configuration Proxies.',
    },
    steps: [
      {
        id: 'fed-1',
        actor: { en: 'Both National Operators', fr: 'Les deux Opérateurs Nationaux' },
        title: { en: '1. Exchange External Configuration Anchors', fr: '1. Échanger les Configuration Anchors externes' },
        description: {
          en: 'EE-GALAXY and FI-NORDIC operators securely exchange and verify each other’s External Configuration Anchor files out-of-band.',
          fr: 'Les opérateurs EE-GALAXY et FI-NORDIC échangent et vérifient hors bande leurs fichiers External Configuration Anchor respectifs.',
        },
        actionButton: { en: 'Import Partner Anchor', fr: 'Importer l’ancre partenaire' },
        highlightNodeIds: ['central-server', 'config-proxy'],
        highlightConnectionId: 'conn-global-config-proxy',
      },
      {
        id: 'fed-2',
        actor: { en: 'Configuration Proxy', fr: 'Configuration Proxy' },
        title: { en: '2. Distribute Federated External Global Config', fr: '2. Diffuser la Global Config externe fédérée' },
        description: {
          en: 'Each instance’s Configuration Proxy serves external member lists, Security Server addresses, and approved partner CAs to the partner ecosystem.',
          fr: 'Le Configuration Proxy de chaque instance distribue la liste externe des membres, adresses Security Server et CA approuvées à l’écosystème partenaire.',
        },
        actionButton: { en: 'Enable Federated Sync', fr: 'Activer la synchro fédérée' },
        highlightNodeIds: ['config-proxy', 'provider-ss'],
        highlightConnectionId: 'conn-proxy-provider',
      },
      {
        id: 'fed-3',
        actor: { en: 'Cross-Border Security Servers', fr: 'Security Servers Transfrontaliers' },
        title: { en: '3. Establish Cross-Instance mTLS & ACL', fr: '3. Établir le mTLS & l’ACL inter-instances' },
        description: {
          en: 'Once synchronized, a provider grants ACL access to a partner instance subsystem (FI-NORDIC/...) and direct mTLS port 5500 traffic flows across borders!',
          fr: 'Une fois synchronisé, un fournisseur accorde une ACL au sous-système partenaire (FI-NORDIC/...) et le trafic mTLS port 5500 circule directement !',
        },
        actionButton: { en: 'Verify Cross-Border Exchange', fr: 'Vérifier l’échange transfrontalier' },
        highlightNodeIds: ['client-ss', 'provider-ss'],
        highlightConnectionId: 'conn-mtls-main',
      },
    ],
  },
];

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'track-developer',
    role: 'developer',
    title: {
      en: 'Developer Track',
      fr: 'Parcours Développeur',
    },
    subtitle: {
      en: 'Integrate REST (/r1) & SOAP 4.0 APIs seamlessly behind X-Road',
      fr: 'Intégrez des API REST (/r1) & SOAP 4.0 derrière X-Road',
    },
    badgeColor: '#00C8FF',
    steps: [
      {
        id: 'dev-1',
        title: { en: 'Inspect Consumer & Provider Information Systems', fr: 'Inspecter les SI Client & Fournisseur' },
        description: {
          en: 'Understand why business apps stay free of X-Road crypto.',
          fr: 'Comprendre pourquoi les applications métiers restent sans crypto X-Road.',
        },
        targetMode: 'explore',
        targetNodeId: 'consumer-is',
      },
      {
        id: 'dev-2',
        title: { en: 'Trace a full REST /r1 & SOAP 4.0 message flow', fr: 'Suivre un flux complet REST /r1 & SOAP 4.0' },
        description: {
          en: 'Compare X-Road-Client HTTP headers vs SOAP XML envelopes.',
          fr: 'Comparer l’en-tête HTTP X-Road-Client et les enveloppes XML SOAP.',
        },
        targetMode: 'flow',
      },
      {
        id: 'dev-3',
        title: { en: 'Test live REST/SOAP calls & ACL responses', fr: 'Tester des appels REST/SOAP & réponses ACL' },
        description: {
          en: 'Trigger 200 OK vs 403 AccessDenied in the Request Lab.',
          fr: 'Tester 200 OK vs 403 AccessDenied dans le Lab Requêtes.',
        },
        targetMode: 'request',
      },
      {
        id: 'dev-4',
        title: { en: 'Validate knowledge in Flows & Protocols Quiz', fr: 'Valider ses acquis au Quiz Flux & Protocoles' },
        description: {
          en: 'Score ≥ 75% on REST, SOAP, and Subsystem identifiers.',
          fr: 'Atteindre ≥ 75 % sur REST, SOAP et les identifiants Sous-système.',
        },
        targetMode: 'quiz',
      },
    ],
  },
  {
    id: 'track-admin',
    role: 'admin',
    title: {
      en: 'Security Server Administrator Track',
      fr: 'Parcours Administrateur',
    },
    subtitle: {
      en: 'Master PKI certificates, ports 5500/5577, monitoring & incident response',
      fr: 'Maîtrisez certificats PKI, ports 5500/5577, monitoring et dépannage',
    },
    badgeColor: '#00D26A',
    steps: [
      {
        id: 'adm-1',
        title: { en: 'Audit Security Server ports & AUTH/SIGN certs', fr: 'Auditer les ports & certificats AUTH/SIGN' },
        description: {
          en: 'Inspect mTLS, OCSP, and TSA bindings in Security View.',
          fr: 'Inspecter mTLS, OCSP et TSA dans la Vue Sécurité.',
        },
        targetMode: 'security',
        targetNodeId: 'client-ss',
      },
      {
        id: 'adm-2',
        title: { en: 'Resolve all 5 production incidents (INC-01 → INC-05)', fr: 'Résoudre les 5 incidents de production (INC-01 → INC-05)' },
        description: {
          en: 'Diagnose expired AUTH, revoked OCSP, ACL, Global Config & TSA faults.',
          fr: 'Diagnostiquer AUTH expiré, OCSP révoqué, ACL, Global Config & TSA.',
        },
        targetMode: 'troubleshoot',
      },
      {
        id: 'adm-3',
        title: { en: 'Monitor live Operational & Environmental metrics', fr: 'Superviser l’Operational & Environmental Monitoring' },
        description: {
          en: 'Observe p95 latency, CPU/RAM health, and traffic spikes.',
          fr: 'Observer latence p95, santé CPU/RAM et pics de trafic.',
        },
        targetMode: 'monitoring',
      },
      {
        id: 'adm-4',
        title: { en: 'Pass the timed Certification Mock Exam', fr: 'Réussir l’Examen Blanc chronométré' },
        description: {
          en: 'Complete 12 timed questions across all certification domains.',
          fr: 'Compléter 12 questions chronométrées sur tous les domaines.',
        },
        targetMode: 'quiz',
      },
    ],
  },
  {
    id: 'track-architect',
    role: 'architect',
    title: {
      en: 'Interoperability Architect Track',
      fr: 'Parcours Architecte',
    },
    subtitle: {
      en: 'Design resilient ecosystems, HA proxies & cross-border federations',
      fr: 'Concevez des écosystèmes résilients, proxies HA & fédérations',
    },
    badgeColor: '#6A3CFF',
    steps: [
      {
        id: 'arc-1',
        title: { en: 'Analyze Central Server & Configuration Proxy resilience', fr: 'Analyser la résilience Central Server & Config Proxy' },
        description: {
          en: 'Understand peer-to-peer decoupling and 600s config caching.',
          fr: 'Comprendre le découplage pair-à-pair et le cache 600s.',
        },
        targetMode: 'explore',
        targetNodeId: 'central-server',
      },
      {
        id: 'arc-2',
        title: { en: 'Build a custom federated topology in Ecosystem Builder', fr: 'Construire une topologie fédérée dans le Builder' },
        description: {
          en: 'Add members, enable FI-NORDIC federation & export JSON.',
          fr: 'Ajouter des membres, activer la fédération FI-NORDIC & exporter JSON.',
        },
        targetMode: 'builder',
      },
      {
        id: 'arc-3',
        title: { en: 'Simulate CA Rotation & Federation Governance', fr: 'Simuler une rotation CA & la gouvernance fédérée' },
        description: {
          en: 'Walk through GOV-01, GOV-02, and GOV-03 operator lifecycles.',
          fr: 'Parcourir les cycles opérateur GOV-01, GOV-02 et GOV-03.',
        },
        targetMode: 'governance',
      },
      {
        id: 'arc-4',
        title: { en: 'Complete the Architecture & Security Quiz', fr: 'Réussir le Quiz Architecture & Sécurité' },
        description: {
          en: 'Validate end-to-end architectural mastery.',
          fr: 'Valider sa maîtrise architecturale de bout en bout.',
        },
        targetMode: 'quiz',
      },
    ],
  },
];
