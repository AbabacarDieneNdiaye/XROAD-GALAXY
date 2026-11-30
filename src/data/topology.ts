import type { XRoadConnection, XRoadNode } from '@/types/xroad';
import {
  SECURITY_SERVER_INTERNAL_LINKS,
  SECURITY_SERVER_SUBCOMPONENTS,
} from '@/data/securityServerInternals';

export const XROAD_NODES: XRoadNode[] = [
  {
    id: 'central-server',
    code: 'CS',
    xroadIdentifier: 'EE-GALAXY',
    type: 'central-server',
    category: 'governance',
    name: {
      en: 'Central Server',
      fr: 'Serveur Central (Central Server)',
    },
    shortRole: {
      en: 'Governance core & Global Configuration authority',
      fr: 'Cœur de gouvernance & autorité de Configuration Globale',
    },
    summary: {
      en: 'The Central Server is the administrative heart of an X-Road instance. It maintains the registry of members, subsystems, Security Servers, and trusted Certification Authorities, and distributes the signed Global Configuration — without ever handling business messages.',
      fr: 'Le Central Server est le cœur administratif d’une instance X-Road. Il tient le registre des membres, sous-systèmes, Security Servers et autorités de certification de confiance, et diffuse la Global Configuration signée — sans jamais faire transiter les messages métiers.',
    },
    responsibilities: {
      en: [
        'Registers X-Road members, subsystems, and Security Servers',
        'Publishes and signs the Global Configuration (internal & external)',
        'Manages trusted CAs, OCSP responders, and Time-Stamping Authorities (TSAs)',
        'Enables federation with other X-Road instances via Configuration Anchors',
        'Never proxies or sees operational data payloads (peer-to-peer data exchange)',
      ],
      fr: [
        'Enregistre les membres X-Road, sous-systèmes et Security Servers',
        'Publie et signe la Global Configuration (interne et externe)',
        'Gère la liste des CA de confiance, répondeurs OCSP et autorités d’horodatage (TSA)',
        'Permet la fédération avec d’autres instances X-Road via des Configuration Anchors',
        'Ne relaie ni ne lit jamais les données métiers échangées (architecture pair-à-pair)',
      ],
    },
    protocols: ['HTTP/HTTPS (Global Config)', 'Admin UI (HTTPS)', 'REST Management API'],
    ports: [
      {
        port: '80 / 443',
        protocol: 'HTTP / HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Global Configuration download by Security Servers and Configuration Proxies',
          fr: 'Téléchargement de la Global Configuration par les Security Servers et Configuration Proxies',
        },
      },
      {
        port: '4000',
        protocol: 'HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Central Server Administration UI & Management REST API',
          fr: 'Interface d’administration du Central Server et API REST de gestion',
        },
      },
      {
        port: '4001',
        protocol: 'HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Authentication certificate registration requests from Security Servers',
          fr: 'Requêtes d’enregistrement de certificats d’authentification depuis les Security Servers',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-cs-internal-sign',
        label: 'Global Config Signing Key',
        usage: 'SIGN',
        subject: 'CN=EE-GALAXY Central Server, O=X-Road Operator',
        issuer: 'Self-signed Anchor (Internal Configuration Key)',
        algorithm: 'RSA-4096 / SHA-512',
        serialNumber: '0x4A:91:C2:08:77:01',
        validFrom: '2025-01-01',
        validTo: '2028-01-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs the Global Configuration directory so Security Servers verify its integrity using the Configuration Anchor.',
          fr: 'Signe le répertoire de Global Configuration afin que les Security Servers en vérifient l’intégrité via le Configuration Anchor.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Central Server is NOT a single point of failure for live messaging: Security Servers keep exchanging data using cached Global Configuration until it expires.',
        'Global Configuration is downloaded every 60 seconds by default.',
      ],
      fr: [
        'Le Central Server n’est PAS un point de défaillance unique pour les flux temps réel : les Security Servers continuent d’échanger grâce au cache de Global Configuration jusqu’à son expiration.',
        'La Global Configuration est rafraîchie toutes les 60 secondes par défaut.',
      ],
    },
    position: [0, 3.2, -3.5],
    scale: 1.35,
    color: '#6A3CFF',
    accentColor: '#00C8FF',
    officialDocUrl: 'https://docs.x-road.global/',
  },
  {
    id: 'config-proxy',
    code: 'CP',
    xroadIdentifier: 'EE-GALAXY/CONFIG-PROXY-01',
    type: 'configuration-proxy',
    category: 'governance',
    name: {
      en: 'Configuration Proxy',
      fr: 'Configuration Proxy',
    },
    shortRole: {
      en: 'Scalable Global Configuration distribution & federation relay',
      fr: 'Relais scalable de Global Configuration et de fédération',
    },
    summary: {
      en: 'The Configuration Proxy offloads Global Configuration distribution from the Central Server, provides high availability, and can serve external configuration to federated X-Road ecosystems.',
      fr: 'Le Configuration Proxy décharge le Central Server de la distribution de la Global Configuration, renforce la haute disponibilité et peut servir la configuration externe aux écosystèmes X-Road fédérés.',
    },
    responsibilities: {
      en: [
        'Downloads signed Global Configuration from the Central Server',
        'Re-signs and caches configuration bundles for hundreds of Security Servers',
        'Supports high-availability and cross-border X-Road federation',
      ],
      fr: [
        'Télécharge la Global Configuration signée depuis le Central Server',
        'Re-signe et met en cache les paquets de configuration pour des centaines de Security Servers',
        'Supporte la haute disponibilité et la fédération transfrontalière X-Road',
      ],
    },
    protocols: ['HTTP/HTTPS'],
    ports: [
      {
        port: '80 / 443',
        protocol: 'HTTP / HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Serves cached Global Configuration to Security Servers',
          fr: 'Distribue la Global Configuration en cache aux Security Servers',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-cp-sign',
        label: 'Config Proxy Signing Key',
        usage: 'SIGN',
        subject: 'CN=config-proxy-01.ee-galaxy.xroad, O=X-Road Operator',
        issuer: 'Configuration Proxy Anchor',
        algorithm: 'RSA-3072 / SHA-256',
        serialNumber: '0x4A:91:C2:08:77:44',
        validFrom: '2025-02-01',
        validTo: '2028-02-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs redistributed Global Configuration directories served by this proxy.',
          fr: 'Signe les répertoires de Global Configuration redistribués par ce proxy.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Optional in small ecosystems, strongly recommended for production scale and federation.',
      ],
      fr: [
        'Optionnel dans les petits écosystèmes, fortement recommandé en production à grande échelle et pour la fédération.',
      ],
    },
    position: [3.2, 2.7, -4.6],
    scale: 0.85,
    color: '#7C5CFF',
    accentColor: '#00C8FF',
  },
  {
    id: 'trust-ca',
    code: 'CA',
    type: 'ca',
    category: 'trust',
    name: {
      en: 'Certification Authority (CA)',
      fr: 'Autorité de Certification (CA)',
    },
    shortRole: {
      en: 'Issues trusted Auth & Sign X.509 certificates',
      fr: 'Émet les certificats X.509 Auth & Sign de confiance',
    },
    summary: {
      en: 'An approved Certification Authority issues X.509 authentication certificates (for Security Server mTLS) and signing certificates (for Member message signatures). Its root certificate is registered in the Central Server.',
      fr: 'Une Autorité de Certification approuvée émet les certificats X.509 d’authentification (mTLS des Security Servers) et de signature (signature des messages des Membres). Son certificat racine est enregistré sur le Central Server.',
    },
    responsibilities: {
      en: [
        'Issues Security Server Authentication certificates (AUTH)',
        'Issues Member Signing certificates (SIGN)',
        'Defines certificate profiles validated by X-Road components',
      ],
      fr: [
        'Émet les certificats d’authentification (AUTH) des Security Servers',
        'Émet les certificats de signature (SIGN) des Membres',
        'Définit les profils de certificats validés par les composants X-Road',
      ],
    },
    protocols: ['PKI / X.509', 'CSR / CMP / ACME'],
    ports: [
      {
        port: '443',
        protocol: 'HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Certificate enrollment & CRL/AIA endpoints',
          fr: 'Enrôlement de certificats et points de terminaison CRL/AIA',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-root-ca',
        label: 'Galaxy Approved Root CA',
        usage: 'ROOT_CA',
        subject: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-4096 / SHA-384',
        serialNumber: '0x01:00:FF:A2:11:00',
        validFrom: '2022-01-01',
        validTo: '2035-01-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Trust anchor distributed via Global Configuration to validate all member and server certificates.',
          fr: 'Ancre de confiance distribuée via la Global Configuration pour valider tous les certificats membres et serveurs.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'X-Road strictly separates Authentication keys (owned by a Security Server) from Signing keys (owned by an X-Road Member).',
      ],
      fr: [
        'X-Road sépare strictement les clés d’Authentification (propres à un Security Server) des clés de Signature (propres à un Membre X-Road).',
      ],
    },
    position: [-4.4, 4.4, -1.8],
    scale: 0.9,
    color: '#9B51E0',
    accentColor: '#00D26A',
  },
  {
    id: 'trust-ocsp',
    code: 'OCSP',
    type: 'ocsp',
    category: 'trust',
    name: {
      en: 'OCSP Responder',
      fr: 'Répondeur OCSP',
    },
    shortRole: {
      en: 'Real-time certificate revocation verification',
      fr: 'Vérification en temps réel de la révocation des certificats',
    },
    summary: {
      en: 'The Online Certificate Status Protocol (OCSP) Responder provides signed, near real-time validity proofs for every Authentication and Signing certificate used in X-Road exchanges.',
      fr: 'Le répondeur OCSP (Online Certificate Status Protocol) fournit des preuves signées de validité quasi temps réel pour chaque certificat d’authentification et de signature utilisé dans les échanges X-Road.',
    },
    responsibilities: {
      en: [
        'Answers certificate validity queries (GOOD / REVOKED / UNKNOWN)',
        'Security Servers refresh OCSP responses periodically and staple them to signed messages',
        'Prevents compromised or revoked keys from exchanging messages',
      ],
      fr: [
        'Répond aux requêtes de validité de certificat (GOOD / REVOKED / UNKNOWN)',
        'Les Security Servers rafraîchissent régulièrement les réponses OCSP et les agrafent aux messages signés',
        'Empêche toute clé compromise ou révoquée d’échanger des messages',
      ],
    },
    protocols: ['OCSP over HTTP/HTTPS (RFC 6960)'],
    ports: [
      {
        port: '80 / 443',
        protocol: 'HTTP / HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'OCSP status queries initiated by Security Servers',
          fr: 'Requêtes de statut OCSP initiées par les Security Servers',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-ocsp-resp',
        label: 'OCSP Responder Signing Cert',
        usage: 'SIGN',
        subject: 'CN=OCSP Responder 01, O=X-Road Galaxy CA',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'ECDSA P-384 / SHA-384',
        serialNumber: '0x09:42:BA:19:00:88',
        validFrom: '2025-01-15',
        validTo: '2027-01-15',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs OCSP responses proving that AUTH and SIGN certificates are not revoked.',
          fr: 'Signe les réponses OCSP prouvant que les certificats AUTH et SIGN ne sont pas révoqués.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'If an OCSP response expires and cannot be refreshed, the Security Server refuses to sign or accept messages for that certificate.',
      ],
      fr: [
        'Si une réponse OCSP expire sans pouvoir être rafraîchie, le Security Server refuse de signer ou d’accepter les messages liés à ce certificat.',
      ],
    },
    position: [-1.4, 4.9, 0.2],
    scale: 0.85,
    color: '#8B5CF6',
    accentColor: '#00D26A',
  },
  {
    id: 'trust-tsa',
    code: 'TSA',
    type: 'tsa',
    category: 'trust',
    name: {
      en: 'Time-Stamping Authority (TSA)',
      fr: 'Autorité d’Horodatage (TSA)',
    },
    shortRole: {
      en: 'Cryptographic time-stamping for non-repudiation',
      fr: 'Horodatage cryptographique pour la non-répudiation',
    },
    summary: {
      en: 'The Time-Stamping Authority provides RFC 3161 cryptographic time-stamps over batches of signed message hashes stored in Security Server Message Logs, guaranteeing long-term evidentiary value and non-repudiation.',
      fr: 'L’Autorité d’Horodatage (TSA) délivre des jetons d’horodatage RFC 3161 sur les lots d’empreintes de messages signés stockés dans le Message Log des Security Servers, garantissant leur valeur probante et la non-répudiation.',
    },
    responsibilities: {
      en: [
        'Time-stamps Merkle-tree batch hashes from Security Server Message Logs',
        'Proves that a message existed at a specific point in time while certificates were valid',
        'Enables legally verifiable audit trails and non-repudiation',
      ],
      fr: [
        'Horodate les lots d’empreintes (arbre de Merkle) des Message Logs des Security Servers',
        'Prouve qu’un message existait à un instant précis alors que les certificats étaient valides',
        'Garantit des pistes d’audit vérifiables juridiquement et la non-répudiation',
      ],
    },
    protocols: ['RFC 3161 (TSP over HTTP/HTTPS)'],
    ports: [
      {
        port: '80 / 443',
        protocol: 'HTTP / HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Batch time-stamping requests from Security Servers',
          fr: 'Requêtes d’horodatage par lot depuis les Security Servers',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-tsa',
        label: 'Galaxy Qualified TSA Cert',
        usage: 'TSA',
        subject: 'CN=Qualified TSA 01, O=X-Road Galaxy Trust',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-4096 / SHA-512',
        serialNumber: '0x77:CC:10:4E:90:12',
        validFrom: '2025-01-01',
        validTo: '2029-01-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs RFC 3161 time-stamp tokens attached to archived Security Server Message Logs.',
          fr: 'Signe les jetons d’horodatage RFC 3161 attachés aux archives du Message Log des Security Servers.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Time-stamping happens asynchronously in batches by default, keeping message latency low while maintaining legal proof.',
      ],
      fr: [
        'L’horodatage s’effectue de façon asynchrone par lots par défaut, préservant une faible latence tout en assurant la valeur probante.',
      ],
    },
    position: [2.2, 4.7, 0.2],
    scale: 0.85,
    color: '#A855F7',
    accentColor: '#00D26A',
  },
  {
    id: 'client-ss',
    code: 'SS-C',
    xroadIdentifier: 'EE-GALAXY/GOV/10000001/ss-client-01',
    type: 'security-server',
    category: 'security-server',
    name: {
      en: 'Client Security Server',
      fr: 'Security Server Client',
    },
    shortRole: {
      en: 'Secure gateway signing & encrypting outgoing requests',
      fr: 'Passerelle sécurisée signant et chiffrant les requêtes sortantes',
    },
    summary: {
      en: 'The Client Security Server acts as the cryptographic adapter on the consumer side. It receives requests from the Consumer Information System, signs them with the member’s SIGN key, verifies OCSP, logs them, and transmits them over mTLS to the Provider Security Server.',
      fr: 'Le Security Server Client agit comme adaptateur cryptographique côté consommateur. Il reçoit les requêtes du système d’information client, les signe avec la clé SIGN du membre, vérifie OCSP, les journalise et les transmet via mTLS au Security Server Fournisseur.',
    },
    responsibilities: {
      en: [
        'Authenticates the local Consumer Information System (TLS / internal cert)',
        'Resolves Provider Security Server address from Global Configuration',
        'Signs outgoing requests with Member SIGN key and attaches OCSP proof',
        'Establishes mutual TLS (mTLS) tunnel using its AUTH certificate',
        'Logs signed messages in Message Log and batches them for TSA time-stamping',
      ],
      fr: [
        'Authentifie le système d’information client local (TLS / certificat interne)',
        'Résout l’adresse du Security Server fournisseur depuis la Global Configuration',
        'Signe les requêtes sortantes avec la clé SIGN du membre et joint la preuve OCSP',
        'Établit le tunnel TLS mutuel (mTLS) grâce à son certificat AUTH',
        'Journalise les messages signés dans le Message Log et les fait horodater par la TSA',
      ],
    },
    protocols: [
      'Message Protocol for REST (/r1)',
      'Message Protocol for SOAP (4.0)',
      'Message Transport Protocol (mTLS 1.3)',
      'Service Metadata Protocol',
      'Download Signed Document',
      'ACME (RFC 8555)',
      'OCSP (RFC 6960)',
      'TSP (RFC 3161)',
    ],
    ports: [
      {
        port: '5500',
        protocol: 'TCP / mTLS',
        direction: 'bidirectional',
        purpose: {
          en: 'Encrypted message exchange between Security Servers',
          fr: 'Échange de messages chiffrés entre Security Servers',
        },
      },
      {
        port: '5577',
        protocol: 'TCP / TLS',
        direction: 'bidirectional',
        purpose: {
          en: 'OCSP response exchange between Security Servers',
          fr: 'Échange des réponses OCSP entre Security Servers',
        },
      },
      {
        port: '80 / 443',
        protocol: 'HTTP / HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Local interface for Consumer Information Systems',
          fr: 'Interface locale pour les systèmes d’information consommateurs',
        },
      },
      {
        port: '4000',
        protocol: 'HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Security Server Admin UI & Management REST API',
          fr: 'Interface d’administration et API REST du Security Server',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-client-auth',
        label: 'Client SS Auth Cert (mTLS)',
        usage: 'AUTH',
        subject: 'CN=ss-client-01.gov.galaxy, O=Ministry of Digital Services',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-3072 / SHA-256',
        serialNumber: '0x2B:88:14:F0:A1:01',
        validFrom: '2025-03-01',
        validTo: '2027-03-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Authenticates the Client Security Server when establishing the mTLS tunnel on port 5500.',
          fr: 'Authentifie le Security Server Client lors de l’établissement du tunnel mTLS sur le port 5500.',
        },
      },
      {
        id: 'cert-client-sign',
        label: 'Member Signing Cert (SIGN)',
        usage: 'SIGN',
        subject: 'CN=10000001, O=Ministry of Digital Services, C=EE',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-3072 / SHA-256',
        serialNumber: '0x2B:88:14:F0:A1:02',
        validFrom: '2025-03-01',
        validTo: '2027-03-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs outgoing requests on behalf of the X-Road Member to guarantee integrity and non-repudiation.',
          fr: 'Signe les requêtes sortantes au nom du Membre X-Road pour garantir intégrité et non-répudiation.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Ports 5500 (messaging) and 5577 (OCSP) are the signature inter-Security Server ports to remember for X-Road certifications.',
        'A single Security Server can host multiple Members and Subsystems.',
      ],
      fr: [
        'Les ports 5500 (messagerie) et 5577 (OCSP) sont les ports inter-Security Servers incontournables pour les certifications X-Road.',
        'Un même Security Server peut héberger plusieurs Membres et Sous-systèmes.',
      ],
    },
    position: [-3.8, 0.2, 1.4],
    scale: 1.2,
    color: '#0066FF',
    accentColor: '#00C8FF',
    source: 'NIIS Security Server Architecture & Process Diagrams',
    subComponents: SECURITY_SERVER_SUBCOMPONENTS,
    internalLinks: SECURITY_SERVER_INTERNAL_LINKS,
  },
  {
    id: 'provider-ss',
    code: 'SS-P',
    xroadIdentifier: 'EE-GALAXY/GOV/20000002/ss-provider-01',
    type: 'security-server',
    category: 'security-server',
    name: {
      en: 'Provider Security Server',
      fr: 'Security Server Fournisseur',
    },
    shortRole: {
      en: 'Verifies signatures, enforces ACLs & shields services',
      fr: 'Vérifie les signatures, applique les ACL et protège les services',
    },
    summary: {
      en: 'The Provider Security Server protects the Service Provider’s Information System. It terminates mTLS, validates the client’s signature and OCSP proof, enforces subsystem-level Access Control Lists (ACLs), logs the exchange, and forwards authorized calls.',
      fr: 'Le Security Server Fournisseur protège le système d’information du fournisseur de service. Il termine le mTLS, valide la signature et la preuve OCSP du client, applique les listes de contrôle d’accès (ACL) par sous-système, journalise et relaie les appels autorisés.',
    },
    responsibilities: {
      en: [
        'Authenticates the Client Security Server via mTLS (port 5500)',
        'Verifies incoming message signature and OCSP status against Global Configuration',
        'Enforces granular Access Rights (ACL) per Subsystem and REST/SOAP service',
        'Forwards authorized requests to the internal Provider Information System',
        'Signs responses with the Provider Member SIGN key and records Message Logs',
      ],
      fr: [
        'Authentifie le Security Server Client via mTLS (port 5500)',
        'Vérifie la signature du message entrant et le statut OCSP via la Global Configuration',
        'Applique les droits d’accès granulaires (ACL) par Sous-système et service REST/SOAP',
        'Transmet les requêtes autorisées au système d’information fournisseur interne',
        'Signe les réponses avec la clé SIGN du fournisseur et alimente le Message Log',
      ],
    },
    protocols: [
      'Message Protocol for REST (/r1)',
      'Message Protocol for SOAP (4.0)',
      'Message Transport Protocol (mTLS 1.3)',
      'Service Metadata Protocol',
      'Operational & Environmental Monitoring (JMX E/F)',
      'OpenAPI 3 / WSDL',
    ],
    ports: [
      {
        port: '5500',
        protocol: 'TCP / mTLS',
        direction: 'inbound',
        purpose: {
          en: 'Receives encrypted X-Road messages from Client Security Servers',
          fr: 'Reçoit les messages X-Road chiffrés des Security Servers Clients',
        },
      },
      {
        port: '5577',
        protocol: 'TCP / TLS',
        direction: 'bidirectional',
        purpose: {
          en: 'OCSP response retrieval between Security Servers',
          fr: 'Récupération des réponses OCSP entre Security Servers',
        },
      },
      {
        port: '8443',
        protocol: 'HTTPS',
        direction: 'outbound',
        purpose: {
          en: 'Forwards authorized service calls to internal Provider Information System',
          fr: 'Transmet les appels de service autorisés au système d’information interne',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-provider-auth',
        label: 'Provider SS Auth Cert (mTLS)',
        usage: 'AUTH',
        subject: 'CN=ss-provider-01.registry.galaxy, O=Population Registry',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-3072 / SHA-256',
        serialNumber: '0x5F:12:9C:D4:B2:01',
        validFrom: '2025-03-10',
        validTo: '2027-03-10',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Authenticates the Provider Security Server during mTLS handshake.',
          fr: 'Authentifie le Security Server Fournisseur durant la négociation mTLS.',
        },
      },
      {
        id: 'cert-provider-sign',
        label: 'Provider Member Signing Cert (SIGN)',
        usage: 'SIGN',
        subject: 'CN=20000002, O=Population Registry, C=EE',
        issuer: 'CN=X-Road Galaxy Trust Root CA, C=EE',
        algorithm: 'RSA-3072 / SHA-256',
        serialNumber: '0x5F:12:9C:D4:B2:02',
        validFrom: '2025-03-10',
        validTo: '2027-03-10',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Signs outgoing responses so the Consumer can cryptographically verify the service provider’s answer.',
          fr: 'Signe les réponses sortantes afin que le Consommateur vérifie cryptographiquement la réponse du fournisseur.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Access rights (ACLs) are always configured on the Provider Security Server, granted to Client Subsystems or Local/Global Groups.',
      ],
      fr: [
        'Les droits d’accès (ACL) sont toujours configurés sur le Security Server Fournisseur, accordés aux Sous-systèmes Clients ou à des groupes locaux/globaux.',
      ],
    },
    position: [3.8, 0.2, 1.4],
    scale: 1.2,
    color: '#0066FF',
    accentColor: '#00D26A',
    source: 'NIIS Security Server Architecture & Process Diagrams',
    subComponents: SECURITY_SERVER_SUBCOMPONENTS,
    internalLinks: SECURITY_SERVER_INTERNAL_LINKS,
  },
  {
    id: 'client-member',
    code: 'M-C',
    xroadIdentifier: 'EE-GALAXY/GOV/10000001',
    type: 'member',
    category: 'organization',
    name: {
      en: 'Consumer Member',
      fr: 'Membre Consommateur (Member)',
    },
    shortRole: {
      en: 'Legal organization registered in X-Road (GOV)',
      fr: 'Organisation légale enregistrée dans X-Road (GOV)',
    },
    summary: {
      en: 'An X-Road Member represents a legal entity (e.g., government agency, bank, hospital) identified by Instance, Member Class (GOV, COM, NGO), and Member Code. It owns Signing certificates and groups its applications into Subsystems.',
      fr: 'Un Membre X-Road représente une entité légale (ministère, banque, hôpital) identifiée par l’Instance, la Member Class (GOV, COM, NGO) et le Member Code. Il détient les certificats de signature et regroupe ses applications en Sous-systèmes.',
    },
    responsibilities: {
      en: [
        'Legal accountability for all messages signed with its Member SIGN key',
        'Organizes technical services into logical Subsystems',
        'Registered centrally by the X-Road Operator on the Central Server',
      ],
      fr: [
        'Responsabilité légale sur tous les messages signés avec sa clé SIGN de Membre',
        'Organise ses services techniques en Sous-systèmes logiques',
        'Enregistré au niveau central par l’Opérateur X-Road sur le Central Server',
      ],
    },
    protocols: ['X-Road Member Identifier'],
    ports: [],
    certificates: [],
    keyTakeaways: {
      en: [
        'Member Identifier format: INSTANCE / MEMBER_CLASS / MEMBER_CODE (e.g., EE-GALAXY/GOV/10000001).',
      ],
      fr: [
        'Format d’identifiant d’un Membre : INSTANCE / MEMBER_CLASS / MEMBER_CODE (ex. EE-GALAXY/GOV/10000001).',
      ],
    },
    position: [-6.6, -1.6, 0.4],
    scale: 0.78,
    color: '#00A3FF',
    accentColor: '#00C8FF',
    parentId: 'client-ss',
  },
  {
    id: 'client-subsystem',
    code: 'SUB-C',
    xroadIdentifier: 'EE-GALAXY/GOV/10000001/CITIZEN-PORTAL',
    type: 'subsystem',
    category: 'organization',
    name: {
      en: 'Consumer Subsystem',
      fr: 'Sous-système Consommateur (Subsystem)',
    },
    shortRole: {
      en: 'Logical caller identity used for ACL authorization',
      fr: 'Identité logique appelante utilisée pour les ACL',
    },
    summary: {
      en: 'A Subsystem is a logical partition of an X-Road Member representing a specific service domain or application. In X-Road, access rights (ACLs) and service calls are always bound to Subsystems, not directly to Members.',
      fr: 'Un Sous-système est une partition logique d’un Membre X-Road représentant un domaine fonctionnel ou une application précise. Dans X-Road, les droits d’accès (ACL) et les appels de service s’appuient toujours sur les Sous-systèmes.',
    },
    responsibilities: {
      en: [
        'Provides the exact X-Road-Client identifier sent in REST/SOAP requests',
        'Acts as the granularity unit for ACL permissions on Provider Security Servers',
        'Isolates access privileges between different apps of the same organization',
      ],
      fr: [
        'Fournit l’identifiant X-Road-Client exact transmis dans les requêtes REST/SOAP',
        'Sert d’unité de granularité pour les permissions ACL sur les Security Servers fournisseurs',
        'Isole les privilèges d’accès entre différentes applications d’une même organisation',
      ],
    },
    protocols: ['X-Road-Client Header (REST)', 'xrd:client Header (SOAP)'],
    ports: [],
    certificates: [],
    keyTakeaways: {
      en: [
        'Subsystem Identifier: INSTANCE/CLASS/MEMBER/SUBSYSTEM. Always use Subsystems (not bare Members) when granting service access.',
      ],
      fr: [
        'Identifiant Sous-système : INSTANCE/CLASS/MEMBER/SUBSYSTEM. Les droits de service s’accordent toujours aux Sous-systèmes.',
      ],
    },
    position: [-5.9, -0.7, 3.2],
    scale: 0.72,
    color: '#00C8FF',
    accentColor: '#0066FF',
    parentId: 'client-ss',
  },
  {
    id: 'consumer-is',
    code: 'IS-C',
    type: 'information-system',
    category: 'information-system',
    name: {
      en: 'Consumer Information System',
      fr: 'Système d’Information Client',
    },
    shortRole: {
      en: 'Client web portal / backend initiating data requests',
      fr: 'Portail / backend métier initiant les requêtes de données',
    },
    summary: {
      en: 'The Consumer Information System (e.g., Citizen e-Portal) is the organization’s internal application that consumes data from external X-Road services. It talks only to its own Client Security Server over REST or SOAP.',
      fr: 'Le Système d’Information Client (ex. Portail Citoyen) est l’application interne qui consomme des données via X-Road. Il communique uniquement avec son propre Security Server Client en REST ou SOAP.',
    },
    responsibilities: {
      en: [
        'Constructs REST (with X-Road-Client header) or SOAP requests',
        'Calls the local Client Security Server endpoint',
        'Processes the verified business response returned by X-Road',
      ],
      fr: [
        'Construit les requêtes REST (avec l’en-tête X-Road-Client) ou SOAP',
        'Appelle le point de terminaison du Security Server Client local',
        'Traite la réponse métier vérifiée retournée par X-Road',
      ],
    },
    protocols: ['HTTPS / REST (OpenAPI)', 'HTTPS / SOAP (XML)'],
    ports: [
      {
        port: '443',
        protocol: 'HTTPS',
        direction: 'outbound',
        purpose: {
          en: 'Calls Client Security Server REST/SOAP proxy endpoint',
          fr: 'Appelle le proxy REST/SOAP du Security Server Client',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-is-client-tls',
        label: 'Internal Client IS TLS Cert',
        usage: 'TLS_INTERNAL',
        subject: 'CN=citizen-portal.internal.gov',
        issuer: 'Internal Organization CA',
        algorithm: 'ECDSA P-256 / SHA-256',
        serialNumber: '0x11:AA:04:77:09:FE',
        validFrom: '2025-05-01',
        validTo: '2026-12-31',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Secures the internal connection between the Consumer IS and its Client Security Server (HTTPS + certificate verification).',
          fr: 'Sécurise la connexion interne entre le SI Client et son Security Server Client (HTTPS avec vérification de certificat).',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'The Information System does NOT need to implement X-Road cryptography itself — the Security Server handles mTLS, signing, OCSP, and TSA transparently.',
      ],
      fr: [
        'Le Système d’Information n’a PAS besoin d’implémenter la cryptographie X-Road : le Security Server gère mTLS, signature, OCSP et TSA de manière transparente.',
      ],
    },
    position: [-7.6, -2.3, 4.1],
    scale: 0.9,
    color: '#00C8FF',
    accentColor: '#00D26A',
  },
  {
    id: 'provider-subsystem',
    code: 'SUB-P',
    xroadIdentifier: 'EE-GALAXY/GOV/20000002/POPULATION-API',
    type: 'subsystem',
    category: 'organization',
    name: {
      en: 'Provider Subsystem',
      fr: 'Sous-système Fournisseur (Subsystem)',
    },
    shortRole: {
      en: 'Exposes registered REST/SOAP services & owns ACLs',
      fr: 'Expose les services REST/SOAP enregistrés et porte les ACL',
    },
    summary: {
      en: 'The Provider Subsystem publishes OpenAPI (REST) or WSDL (SOAP) service definitions on the Provider Security Server and defines exactly which Consumer Subsystems are allowed to call each endpoint.',
      fr: 'Le Sous-système Fournisseur publie les définitions de services OpenAPI (REST) ou WSDL (SOAP) sur le Security Server Fournisseur et définit exactement quels Sous-systèmes Clients ont le droit d’appeler chaque service.',
    },
    responsibilities: {
      en: [
        'Publishes REST (OpenAPI 3) and/or SOAP (WSDL) service catalogs',
        'Defines granular Access Control Lists (ACLs) per service endpoint',
        'Maps X-Road service codes to internal Provider IS URLs',
      ],
      fr: [
        'Publie les catalogues de services REST (OpenAPI 3) et/ou SOAP (WSDL)',
        'Définit les listes de contrôle d’accès (ACL) granulaires par service',
        'Associe les codes de service X-Road aux URLs internes du SI Fournisseur',
      ],
    },
    protocols: ['OpenAPI 3 (REST)', 'WSDL 1.1 (SOAP)', 'X-Road ACL'],
    ports: [],
    certificates: [],
    keyTakeaways: {
      en: [
        'REST URL pattern on X-Road: /r1/{instance}/{class}/{member}/{subsystem}/{serviceCode}/{path}.',
      ],
      fr: [
        'Format d’URL REST sur X-Road : /r1/{instance}/{class}/{member}/{subsystem}/{serviceCode}/{path}.',
      ],
    },
    position: [5.9, -0.7, 3.2],
    scale: 0.72,
    color: '#00D26A',
    accentColor: '#00C8FF',
    parentId: 'provider-ss',
  },
  {
    id: 'provider-is',
    code: 'IS-P',
    type: 'information-system',
    category: 'information-system',
    name: {
      en: 'Provider Information System',
      fr: 'Système d’Information Fournisseur',
    },
    shortRole: {
      en: 'Backend database & API serving authoritative records',
      fr: 'Backend & API délivrant les données de référence',
    },
    summary: {
      en: 'The Provider Information System (e.g., National Population Registry) hosts the actual business API and database. It is shielded from the public internet and accepts requests solely from its Provider Security Server.',
      fr: 'Le Système d’Information Fournisseur (ex. Registre National de Population) héberge l’API métier et la base de données. Isolé d’Internet, il n’accepte que les requêtes relayées par son Security Server Fournisseur.',
    },
    responsibilities: {
      en: [
        'Executes the business logic and queries authoritative data stores',
        'Trusts caller identity headers forwarded by its Provider Security Server',
        'Returns structured JSON (REST) or XML (SOAP) responses',
      ],
      fr: [
        'Exécute la logique métier et interroge les bases de données de référence',
        'Fait confiance aux en-têtes d’identité transmis par son Security Server Fournisseur',
        'Retourne les réponses structurées JSON (REST) ou XML (SOAP)',
      ],
    },
    protocols: ['HTTPS / REST', 'HTTPS / SOAP'],
    ports: [
      {
        port: '8443',
        protocol: 'HTTPS',
        direction: 'inbound',
        purpose: {
          en: 'Receives authorized service requests from Provider Security Server',
          fr: 'Reçoit les requêtes de service autorisées du Security Server Fournisseur',
        },
      },
    ],
    certificates: [
      {
        id: 'cert-is-provider-tls',
        label: 'Internal Provider IS TLS Cert',
        usage: 'TLS_INTERNAL',
        subject: 'CN=population-api.internal.registry',
        issuer: 'Internal Organization CA',
        algorithm: 'ECDSA P-256 / SHA-256',
        serialNumber: '0x33:BB:82:10:4C:91',
        validFrom: '2025-04-01',
        validTo: '2027-04-01',
        ocspStatus: 'GOOD',
        roleDescription: {
          en: 'Encrypts traffic between the Provider Security Server and the internal backend API.',
          fr: 'Chiffre le trafic entre le Security Server Fournisseur et l’API backend interne.',
        },
      },
    ],
    keyTakeaways: {
      en: [
        'Defense in depth: even internally, X-Road recommends HTTPS with certificate verification between Security Server and Information System.',
      ],
      fr: [
        'Défense en profondeur : même en réseau interne, X-Road recommande HTTPS avec vérification de certificat entre le Security Server et le Système d’Information.',
      ],
    },
    position: [7.6, -2.3, 4.1],
    scale: 0.9,
    color: '#00D26A',
    accentColor: '#0066FF',
  },
];

export const XROAD_CONNECTIONS: XRoadConnection[] = [
  {
    id: 'conn-mtls-main',
    from: 'client-ss',
    to: 'provider-ss',
    kind: 'mtls-message',
    securityLayer: 'mtls',
    label: {
      en: 'Mutual TLS (mTLS) Message Tunnel — Port 5500',
      fr: 'Tunnel de messages TLS Mutuel (mTLS) — Port 5500',
    },
    protocol: 'mTLS 1.3 + Signed X-Road Message',
    encrypted: true,
    color: '#00D26A',
    arcHeight: 1.5,
  },
  {
    id: 'conn-global-config-client',
    from: 'central-server',
    to: 'client-ss',
    kind: 'global-config',
    securityLayer: 'governance',
    label: {
      en: 'Signed Global Configuration Sync (60s)',
      fr: 'Synchronisation Global Configuration signée (60s)',
    },
    protocol: 'HTTP/HTTPS + Config Anchor Verification',
    encrypted: false,
    color: '#6A3CFF',
    arcHeight: 0.8,
  },
  {
    id: 'conn-global-config-proxy',
    from: 'central-server',
    to: 'config-proxy',
    kind: 'global-config',
    securityLayer: 'governance',
    label: {
      en: 'Global Configuration Replication',
      fr: 'Réplication Global Configuration',
    },
    protocol: 'HTTP/HTTPS',
    encrypted: false,
    color: '#7C5CFF',
    arcHeight: 0.5,
  },
  {
    id: 'conn-proxy-provider',
    from: 'config-proxy',
    to: 'provider-ss',
    kind: 'global-config',
    securityLayer: 'governance',
    label: {
      en: 'Signed Global Configuration via Proxy',
      fr: 'Global Configuration signée via Proxy',
    },
    protocol: 'HTTP/HTTPS',
    encrypted: false,
    color: '#6A3CFF',
    arcHeight: 0.8,
  },
  {
    id: 'conn-ca-central',
    from: 'trust-ca',
    to: 'central-server',
    kind: 'trust-ca',
    securityLayer: 'trust',
    label: {
      en: 'Approved CA Trust Anchor Registration',
      fr: 'Enregistrement de la CA approuvée',
    },
    protocol: 'X.509 Root Certificate',
    encrypted: true,
    color: '#9B51E0',
    arcHeight: 0.5,
  },
  {
    id: 'conn-ocsp-client',
    from: 'client-ss',
    to: 'trust-ocsp',
    kind: 'trust-ocsp',
    securityLayer: 'trust',
    label: {
      en: 'OCSP Certificate Status Check',
      fr: 'Vérification du statut certificat OCSP',
    },
    protocol: 'OCSP (RFC 6960)',
    encrypted: false,
    color: '#8B5CF6',
    arcHeight: 0.7,
  },
  {
    id: 'conn-ocsp-provider',
    from: 'provider-ss',
    to: 'trust-ocsp',
    kind: 'trust-ocsp',
    securityLayer: 'trust',
    label: {
      en: 'OCSP Certificate Status Check',
      fr: 'Vérification du statut certificat OCSP',
    },
    protocol: 'OCSP (RFC 6960)',
    encrypted: false,
    color: '#8B5CF6',
    arcHeight: 0.7,
  },
  {
    id: 'conn-tsa-client',
    from: 'client-ss',
    to: 'trust-tsa',
    kind: 'trust-tsa',
    securityLayer: 'trust',
    label: {
      en: 'Message Log Batch Time-Stamping (TSA)',
      fr: 'Horodatage par lot du Message Log (TSA)',
    },
    protocol: 'TSP (RFC 3161)',
    encrypted: true,
    color: '#A855F7',
    arcHeight: 1.1,
  },
  {
    id: 'conn-tsa-provider',
    from: 'provider-ss',
    to: 'trust-tsa',
    kind: 'trust-tsa',
    securityLayer: 'trust',
    label: {
      en: 'Message Log Batch Time-Stamping (TSA)',
      fr: 'Horodatage par lot du Message Log (TSA)',
    },
    protocol: 'TSP (RFC 3161)',
    encrypted: true,
    color: '#A855F7',
    arcHeight: 0.9,
  },
  {
    id: 'conn-is-client',
    from: 'consumer-is',
    to: 'client-ss',
    kind: 'internal-api',
    securityLayer: 'acl',
    label: {
      en: 'Internal Consumer API Request (HTTPS)',
      fr: 'Requête API interne Consommateur (HTTPS)',
    },
    protocol: 'HTTPS (REST / SOAP)',
    encrypted: true,
    color: '#00C8FF',
    arcHeight: 0.4,
  },
  {
    id: 'conn-client-member',
    from: 'client-member',
    to: 'client-ss',
    kind: 'membership',
    securityLayer: 'acl',
    label: {
      en: 'Member Hosting & SIGN Key Binding',
      fr: 'Hébergement Membre & liaison clé SIGN',
    },
    protocol: 'X-Road Identity',
    encrypted: true,
    color: '#0066FF',
    arcHeight: 0.25,
  },
  {
    id: 'conn-client-sub',
    from: 'client-subsystem',
    to: 'client-ss',
    kind: 'membership',
    securityLayer: 'acl',
    label: {
      en: 'Subsystem Registration (X-Road-Client)',
      fr: 'Enregistrement Sous-système (X-Road-Client)',
    },
    protocol: 'X-Road Identity',
    encrypted: true,
    color: '#00C8FF',
    arcHeight: 0.25,
  },
  {
    id: 'conn-provider-sub',
    from: 'provider-ss',
    to: 'provider-subsystem',
    kind: 'membership',
    securityLayer: 'acl',
    label: {
      en: 'ACL Enforcement & Service Routing',
      fr: 'Contrôle ACL & routage de service',
    },
    protocol: 'X-Road ACL',
    encrypted: true,
    color: '#00D26A',
    arcHeight: 0.25,
  },
  {
    id: 'conn-is-provider',
    from: 'provider-ss',
    to: 'provider-is',
    kind: 'internal-api',
    securityLayer: 'acl',
    label: {
      en: 'Authorized Backend Service Call (HTTPS)',
      fr: 'Appel backend autorisé (HTTPS)',
    },
    protocol: 'HTTPS (REST / SOAP)',
    encrypted: true,
    color: '#00D26A',
    arcHeight: 0.4,
  },
];

export const NODE_MAP: Record<string, XRoadNode> = Object.fromEntries(
  XROAD_NODES.map((node) => [node.id, node])
);
