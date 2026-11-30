import type { QuizQuestion } from '@/types/xroad';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ARCHITECTURE (8 questions)
  {
    id: 'q-arch-1',
    category: 'architecture',
    difficulty: 'easy',
    question: {
      en: 'Does operational business data (REST/SOAP payloads) ever pass through the X-Road Central Server?',
      fr: 'Les données métiers opérationnelles (charges utiles REST/SOAP) transitent-elles par le Central Server X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'Yes, the Central Server acts as a central message broker', fr: 'Oui, le Central Server agit comme un broker de messages central' } },
      { id: 'b', text: { en: 'No, messages flow peer-to-peer directly between Security Servers', fr: 'Non, les messages circulent en pair-à-pair directement entre les Security Servers' } },
      { id: 'c', text: { en: 'Only for SOAP messages, not for REST', fr: 'Uniquement pour les messages SOAP, pas pour REST' } },
      { id: 'd', text: { en: 'Only when the Configuration Proxy is disabled', fr: 'Uniquement lorsque le Configuration Proxy est désactivé' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'X-Road uses a decentralized, peer-to-peer data exchange model. Business payloads travel directly between Client and Provider Security Servers; the Central Server only distributes signed Global Configuration.',
      fr: 'X-Road repose sur un modèle d’échange décentralisé pair-à-pair. Les données métiers transitent directement entre Security Servers ; le Central Server ne diffuse que la Global Configuration signée.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-arch-2',
    category: 'architecture',
    difficulty: 'easy',
    question: {
      en: 'Which component acts as the secure gateway protecting a Service Provider’s internal Information System?',
      fr: 'Quel composant agit comme passerelle sécurisée protégeant le Système d’Information interne d’un fournisseur de service ?',
    },
    options: [
      { id: 'a', text: { en: 'Central Server', fr: 'Central Server' } },
      { id: 'b', text: { en: 'Provider Security Server', fr: 'Security Server Fournisseur' } },
      { id: 'c', text: { en: 'OCSP Responder', fr: 'Répondeur OCSP' } },
      { id: 'd', text: { en: 'Time-Stamping Authority', fr: 'Autorité d’Horodatage (TSA)' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'The Provider Security Server terminates mTLS, verifies client signatures and OCSP proofs, enforces ACLs, and forwards only authorized calls to the internal Provider Information System.',
      fr: 'Le Security Server Fournisseur termine le mTLS, vérifie la signature et la preuve OCSP du client, applique les ACL et ne relaie que les appels autorisés au SI interne.',
    },
    relatedNodeId: 'provider-ss',
  },
  {
    id: 'q-arch-3',
    category: 'architecture',
    difficulty: 'easy',
    question: {
      en: 'What is the correct hierarchical structure of a full X-Road Subsystem identifier?',
      fr: 'Quelle est la structure hiérarchique correcte d’un identifiant complet de Sous-système X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'MEMBER_CODE / INSTANCE / SUBSYSTEM / CLASS', fr: 'MEMBER_CODE / INSTANCE / SUBSYSTEM / CLASS' } },
      { id: 'b', text: { en: 'INSTANCE / MEMBER_CLASS / MEMBER_CODE / SUBSYSTEM_CODE', fr: 'INSTANCE / MEMBER_CLASS / MEMBER_CODE / SUBSYSTEM_CODE' } },
      { id: 'c', text: { en: 'SECURITY_SERVER / MEMBER / SUBSYSTEM', fr: 'SECURITY_SERVER / MEMBER / SUBSYSTEM' } },
      { id: 'd', text: { en: 'CA / INSTANCE / SUBSYSTEM / PORT', fr: 'CA / INSTANCE / SUBSYSTEM / PORT' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Every X-Road Subsystem is uniquely identified as INSTANCE/MEMBER_CLASS/MEMBER_CODE/SUBSYSTEM_CODE (for example: EE-GALAXY/GOV/10000001/CITIZEN-PORTAL).',
      fr: 'Chaque Sous-système X-Road est identifié de façon unique par INSTANCE/MEMBER_CLASS/MEMBER_CODE/SUBSYSTEM_CODE (ex. EE-GALAXY/GOV/10000001/CITIZEN-PORTAL).',
    },
    relatedNodeId: 'client-subsystem',
  },
  {
    id: 'q-arch-4',
    category: 'architecture',
    difficulty: 'medium',
    question: {
      en: 'What is the primary purpose of a Configuration Proxy in an X-Road ecosystem?',
      fr: 'Quel est le rôle principal d’un Configuration Proxy dans un écosystème X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'To decrypt and inspect REST payloads for auditing', fr: 'Déchiffrer et inspecter les charges utiles REST pour audit' } },
      { id: 'b', text: { en: 'To issue X.509 certificates to new members', fr: 'Émettre des certificats X.509 aux nouveaux membres' } },
      { id: 'c', text: { en: 'To offload Global Configuration distribution, add HA, and support federation', fr: 'Décharger la distribution de la Global Configuration, assurer la HA et supporter la fédération' } },
      { id: 'd', text: { en: 'To replace the Time-Stamping Authority', fr: 'Remplacer l’Autorité d’Horodatage (TSA)' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'A Configuration Proxy downloads Global Configuration from the Central Server, re-signs it, and redistributes it to Security Servers or federated X-Road instances.',
      fr: 'Un Configuration Proxy télécharge la Global Configuration depuis le Central Server, la re-signe et la redistribue aux Security Servers ou aux instances fédérées.',
    },
    relatedNodeId: 'config-proxy',
  },
  {
    id: 'q-arch-5',
    category: 'architecture',
    difficulty: 'medium',
    question: {
      en: 'Can a single X-Road Security Server host multiple Members and Subsystems?',
      fr: 'Un même Security Server X-Road peut-il héberger plusieurs Membres et Sous-systèmes ?',
    },
    options: [
      { id: 'a', text: { en: 'Yes, a Security Server can serve its owner plus additional hosted Members and Subsystems', fr: 'Oui, un Security Server peut héberger son propriétaire ainsi que d’autres Membres et Sous-systèmes' } },
      { id: 'b', text: { en: 'No, strictly one Subsystem per Security Server', fr: 'Non, strictement un seul Sous-système par Security Server' } },
      { id: 'c', text: { en: 'Only one Member, with at most two Subsystems', fr: 'Un seul Membre, avec au maximum deux Sous-systèmes' } },
      { id: 'd', text: { en: 'Only when federated with another country', fr: 'Uniquement en cas de fédération avec un autre pays' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'A Security Server has one Owner Member, and can host multiple additional client Members and Subsystems (a common multi-tenant hosting pattern in X-Road).',
      fr: 'Un Security Server possède un Membre propriétaire et peut héberger de nombreux autres Membres et Sous-systèmes clients (modèle d’hébergement mutualisé courant dans X-Road).',
    },
    relatedNodeId: 'client-ss',
  },
  {
    id: 'q-arch-6',
    category: 'architecture',
    difficulty: 'medium',
    question: {
      en: 'Which entity represents a legal organization (e.g. a ministry or bank) in X-Road?',
      fr: 'Quelle entité représente une organisation légale (ex. ministère ou banque) dans X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'Subsystem', fr: 'Subsystem' } },
      { id: 'b', text: { en: 'Member', fr: 'Member' } },
      { id: 'c', text: { en: 'Configuration Anchor', fr: 'Configuration Anchor' } },
      { id: 'd', text: { en: 'Information System', fr: 'Information System' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'An X-Road Member represents a legal entity accountable for signed messages, while Subsystems are logical groupings of services or applications belonging to that Member.',
      fr: 'Un Membre X-Road représente une entité légale responsable des messages signés, tandis que les Sous-systèmes sont des regroupements logiques appartenant à ce Membre.',
    },
    relatedNodeId: 'client-member',
  },
  {
    id: 'q-arch-7',
    category: 'architecture',
    difficulty: 'hard',
    question: {
      en: 'What happens to live data exchanges if the Central Server goes offline for 3 minutes?',
      fr: 'Que se passe-t-il pour les échanges de données en cours si le Central Server tombe en panne pendant 3 minutes ?',
    },
    options: [
      { id: 'a', text: { en: 'All message exchanges stop immediately', fr: 'Tous les échanges de messages s’arrêtent immédiatement' } },
      { id: 'b', text: { en: 'Exchanges continue normally because Security Servers use their cached Global Configuration until it expires (default 10 min)', fr: 'Les échanges continuent normalement grâce au cache de Global Configuration des Security Servers (validité par défaut : 10 min)' } },
      { id: 'c', text: { en: 'Messages switch to unencrypted HTTP', fr: 'Les messages basculent en HTTP non chiffré' } },
      { id: 'd', text: { en: 'Security Servers reboot automatically', fr: 'Les Security Servers redémarrent automatiquement' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Because Security Servers cache the signed Global Configuration (default expiration 600 seconds / 10 minutes), brief Central Server outages do not interrupt live data exchange.',
      fr: 'Les Security Servers mettant en cache la Global Configuration signée (expiration par défaut 600 secondes / 10 minutes), une coupure courte du Central Server n’interrompt pas les échanges.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-arch-8',
    category: 'architecture',
    difficulty: 'easy',
    question: {
      en: 'Does a Consumer Information System need to implement mTLS 5500 and message signing itself?',
      fr: 'Un Système d’Information Client doit-il implémenter lui-même le mTLS sur le port 5500 et la signature des messages ?',
    },
    options: [
      { id: 'a', text: { en: 'Yes, every application must hold Member SIGN keys directly', fr: 'Oui, chaque application doit détenir directement les clés SIGN du Membre' } },
      { id: 'b', text: { en: 'No, the Client Security Server handles X-Road signing, OCSP, mTLS, and TSA transparently', fr: 'Non, le Security Server Client gère de façon transparente la signature, OCSP, mTLS et TSA' } },
      { id: 'c', text: { en: 'Only for REST services', fr: 'Uniquement pour les services REST' } },
      { id: 'd', text: { en: 'Only for high-volume government portals', fr: 'Uniquement pour les portails gouvernementaux à fort trafic' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Information Systems communicate with their local Security Server over standard HTTP/HTTPS (REST or SOAP), offloading all X-Road cryptography to the Security Server.',
      fr: 'Les Systèmes d’Information communiquent avec leur Security Server local en HTTP/HTTPS standard (REST ou SOAP), déléguant toute la cryptographie X-Road au Security Server.',
    },
    relatedNodeId: 'consumer-is',
  },

  // SECURITY (8 questions)
  {
    id: 'q-sec-1',
    category: 'security',
    difficulty: 'easy',
    question: {
      en: 'What is the difference between an AUTH certificate and a SIGN certificate in X-Road?',
      fr: 'Quelle est la différence entre un certificat AUTH et un certificat SIGN dans X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'AUTH establishes the mTLS tunnel between Security Servers; SIGN signs messages on behalf of a Member', fr: 'AUTH établit le tunnel mTLS entre Security Servers ; SIGN signe les messages au nom d’un Membre' } },
      { id: 'b', text: { en: 'AUTH is for REST and SIGN is for SOAP', fr: 'AUTH sert pour REST et SIGN pour SOAP' } },
      { id: 'c', text: { en: 'AUTH is issued by the TSA and SIGN by OCSP', fr: 'AUTH est émis par la TSA et SIGN par OCSP' } },
      { id: 'd', text: { en: 'There is no difference; X-Road uses one shared certificate for both', fr: 'Il n’y a aucune différence ; X-Road utilise un seul certificat pour les deux' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'X-Road enforces strict key separation: the Security Server owns an AUTH key/cert for mTLS transport security, while each Member owns a SIGN key/cert for message-level integrity and non-repudiation.',
      fr: 'X-Road impose une séparation stricte des clés : le Security Server détient une clé AUTH pour le transport mTLS, tandis que chaque Membre détient une clé SIGN pour la signature et la non-répudiation des messages.',
    },
    relatedNodeId: 'client-ss',
  },
  {
    id: 'q-sec-2',
    category: 'security',
    difficulty: 'easy',
    question: {
      en: 'What role does the OCSP Responder play in X-Road security?',
      fr: 'Quel rôle joue le répondeur OCSP dans la sécurité d’X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'Encrypts database tables inside the Provider IS', fr: 'Chiffre les tables de base de données dans le SI Fournisseur' } },
      { id: 'b', text: { en: 'Provides signed near real-time validity status (GOOD/REVOKED) for AUTH and SIGN certificates', fr: 'Fournit un statut de validité signé quasi temps réel (GOOD/REVOKED) pour les certificats AUTH et SIGN' } },
      { id: 'c', text: { en: 'Stores SOAP WSDL files', fr: 'Stocke les fichiers WSDL SOAP' } },
      { id: 'd', text: { en: 'Assigns IP addresses to Security Servers', fr: 'Attribue les adresses IP aux Security Servers' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Security Servers query approved OCSP Responders to verify certificates are not revoked and attach fresh signed OCSP responses as validity proof.',
      fr: 'Les Security Servers interrogent les répondeurs OCSP approuvés pour vérifier que les certificats ne sont pas révoqués et joignent ces réponses signées comme preuve de validité.',
    },
    relatedNodeId: 'trust-ocsp',
  },
  {
    id: 'q-sec-3',
    category: 'security',
    difficulty: 'easy',
    question: {
      en: 'Why does X-Road use a Time-Stamping Authority (TSA)?',
      fr: 'Pourquoi X-Road utilise-t-il une Autorité d’Horodatage (TSA) ?',
    },
    options: [
      { id: 'a', text: { en: 'To synchronize NTP clocks on Linux servers', fr: 'Pour synchroniser l’horloge NTP des serveurs Linux' } },
      { id: 'b', text: { en: 'To cryptographically time-stamp Message Logs (RFC 3161) and guarantee long-term non-repudiation', fr: 'Pour horodater cryptographiquement les Message Logs (RFC 3161) et garantir la non-répudiation à long terme' } },
      { id: 'c', text: { en: 'To measure HTTP request latency', fr: 'Pour mesurer la latence des requêtes HTTP' } },
      { id: 'd', text: { en: 'To renew expired Global Configuration files', fr: 'Pour renouveler les fichiers de Global Configuration expirés' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'RFC 3161 time-stamps prove that signed messages in the Message Log existed at a specific moment while the signing certificates were valid, providing long-term evidentiary value.',
      fr: 'Les jetons d’horodatage RFC 3161 prouvent que les messages signés du Message Log existaient à un instant précis alors que les certificats étaient valides, assurant leur valeur probante.',
    },
    relatedNodeId: 'trust-tsa',
  },
  {
    id: 'q-sec-4',
    category: 'security',
    difficulty: 'medium',
    question: {
      en: 'Where are service Access Control Lists (ACLs) configured and enforced?',
      fr: 'Où les listes de contrôle d’accès (ACL) des services sont-elles configurées et appliquées ?',
    },
    options: [
      { id: 'a', text: { en: 'On the Central Server', fr: 'Sur le Central Server' } },
      { id: 'b', text: { en: 'On the Client Security Server', fr: 'Sur le Security Server Client' } },
      { id: 'c', text: { en: 'On the Provider Security Server', fr: 'Sur le Security Server Fournisseur' } },
      { id: 'd', text: { en: 'On the Certification Authority (CA)', fr: 'Sur l’Autorité de Certification (CA)' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Data owners retain full sovereignty: ACLs are always managed and enforced on the Provider Security Server, granting access to specific Client Subsystems or groups.',
      fr: 'Les propriétaires de données conservent leur pleine souveraineté : les ACL sont toujours gérées et appliquées sur le Security Server Fournisseur.',
    },
    relatedNodeId: 'provider-ss',
  },
  {
    id: 'q-sec-5',
    category: 'security',
    difficulty: 'medium',
    question: {
      en: 'What is the Configuration Anchor file used for when bootstrapping a Security Server?',
      fr: 'À quoi sert le fichier Configuration Anchor lors de l’initialisation d’un Security Server ?',
    },
    options: [
      { id: 'a', text: { en: 'It provides the Central Server URL and public key to verify the authenticity of the Global Configuration', fr: 'Il fournit l’URL du Central Server et la clé publique permettant de vérifier l’authenticité de la Global Configuration' } },
      { id: 'b', text: { en: 'It contains the database password of the Provider IS', fr: 'Il contient le mot de passe de la base de données du SI Fournisseur' } },
      { id: 'c', text: { en: 'It disables TLS verification for local testing', fr: 'Il désactive la vérification TLS pour les tests locaux' } },
      { id: 'd', text: { en: 'It stores all Member private keys', fr: 'Il stocke toutes les clés privées des Membres' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'The Configuration Anchor establishes the initial root of trust between a Security Server and its Central Server (or Configuration Proxy), allowing it to verify signed Global Configuration downloads.',
      fr: 'Le Configuration Anchor établit la racine de confiance initiale entre un Security Server et son Central Server (ou Proxy), lui permettant de vérifier la signature de la Global Configuration.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-sec-6',
    category: 'security',
    difficulty: 'hard',
    question: {
      en: 'What happens if a Member’s SIGN certificate is revoked and the OCSP Responder returns REVOKED?',
      fr: 'Que se passe-t-il si le certificat SIGN d’un Membre est révoqué et que le répondeur OCSP retourne REVOKED ?',
    },
    options: [
      { id: 'a', text: { en: 'Messages are sent unsigned with a warning header', fr: 'Les messages sont envoyés sans signature avec un en-tête d’avertissement' } },
      { id: 'b', text: { en: 'The Security Server refuses to sign/accept messages using that certificate', fr: 'Le Security Server refuse de signer ou d’accepter les messages utilisant ce certificat' } },
      { id: 'c', text: { en: 'The Central Server automatically issues a replacement key', fr: 'Le Central Server génère automatiquement une clé de remplacement' } },
      { id: 'd', text: { en: 'Only SOAP messages are blocked; REST continues', fr: 'Seuls les messages SOAP sont bloqués ; REST continue' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'A valid (GOOD) OCSP response is strictly required. If the certificate is REVOKED or OCSP proof expires, message signing and verification fail immediately.',
      fr: 'Une réponse OCSP valide (GOOD) est strictement requise. Si le certificat est révoqué ou si la preuve OCSP expire, la signature et la validation échouent immédiatement.',
    },
    relatedNodeId: 'trust-ocsp',
  },
  {
    id: 'q-sec-7',
    category: 'security',
    difficulty: 'medium',
    question: {
      en: 'How does X-Road recommend securing the internal link between a Security Server and its Information System?',
      fr: 'Comment X-Road recommande-t-il de sécuriser le lien interne entre un Security Server et son Système d’Information ?',
    },
    options: [
      { id: 'a', text: { en: 'Plain HTTP is mandatory because mTLS already protects the outside', fr: 'HTTP en clair est obligatoire car mTLS protège déjà l’extérieur' } },
      { id: 'b', text: { en: 'HTTPS with TLS certificate verification (defense in depth)', fr: 'HTTPS avec vérification de certificat TLS (défense en profondeur)' } },
      { id: 'c', text: { en: 'FTP over port 21', fr: 'FTP sur le port 21' } },
      { id: 'd', text: { en: 'SSH tunneling only', fr: 'Tunnel SSH uniquement' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'X-Road supports HTTP, HTTPS, and HTTPS NO AUTH internally, with HTTPS + certificate verification strongly recommended in production for defense in depth.',
      fr: 'X-Road supporte HTTP, HTTPS et HTTPS NO AUTH en interne, avec une forte recommandation pour HTTPS + vérification de certificat en production.',
    },
    relatedNodeId: 'provider-is',
  },
  {
    id: 'q-sec-8',
    category: 'security',
    difficulty: 'hard',
    question: {
      en: 'In what container format can signed & time-stamped X-Road Message Log records be exported for offline verification?',
      fr: 'Sous quel format de conteneur les enregistrements signés et horodatés du Message Log peuvent-ils être exportés pour vérification hors ligne ?',
    },
    options: [
      { id: 'a', text: { en: 'ASiC (Associated Signature Containers)', fr: 'ASiC (Associated Signature Containers)' } },
      { id: 'b', text: { en: 'CSV plain text', fr: 'CSV texte brut' } },
      { id: 'c', text: { en: 'Docker TAR image', fr: 'Image TAR Docker' } },
      { id: 'd', text: { en: 'JWT Bearer token', fr: 'Jeton JWT Bearer' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'X-Road archives signed messages together with their signature, hash chain, OCSP proof, and RFC 3161 time-stamp inside standardized ASiC containers.',
      fr: 'X-Road archive les messages signés accompagnés de leur signature, chaîne de hachage, preuve OCSP et jeton RFC 3161 dans des conteneurs normalisés ASiC.',
    },
    relatedNodeId: 'trust-tsa',
  },

  // FLOWS & PROTOCOLS (8 questions)
  {
    id: 'q-flow-1',
    category: 'flows',
    difficulty: 'easy',
    question: {
      en: 'Which HTTP header must a Consumer IS include in every X-Road REST request to identify the calling subsystem?',
      fr: 'Quel en-tête HTTP un SI Client doit-il inclure dans chaque requête REST X-Road pour identifier le sous-système appelant ?',
    },
    options: [
      { id: 'a', text: { en: 'X-Road-Client', fr: 'X-Road-Client' } },
      { id: 'b', text: { en: 'X-Forwarded-Member', fr: 'X-Forwarded-Member' } },
      { id: 'c', text: { en: 'X-SOAP-Subsystem', fr: 'X-SOAP-Subsystem' } },
      { id: 'd', text: { en: 'Authorization-XRoad', fr: 'Authorization-XRoad' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Every X-Road REST request must specify the calling subsystem in the X-Road-Client HTTP header (e.g., EE-GALAXY/GOV/10000001/CITIZEN-PORTAL).',
      fr: 'Chaque requête REST X-Road doit préciser le sous-système appelant dans l’en-tête HTTP X-Road-Client (ex. EE-GALAXY/GOV/10000001/CITIZEN-PORTAL).',
    },
    relatedNodeId: 'consumer-is',
  },
  {
    id: 'q-flow-2',
    category: 'flows',
    difficulty: 'easy',
    question: {
      en: 'What URL prefix is used by the X-Road Message Protocol for REST?',
      fr: 'Quel préfixe d’URL est utilisé par le protocole de messages X-Road pour REST ?',
    },
    options: [
      { id: 'a', text: { en: '/soap/v1/', fr: '/soap/v1/' } },
      { id: 'b', text: { en: '/r1/', fr: '/r1/' } },
      { id: 'c', text: { en: '/xroad-api/', fr: '/xroad-api/' } },
      { id: 'd', text: { en: '/mtls/', fr: '/mtls/' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'X-Road REST calls use the /r1/{instance}/{class}/{member}/{subsystem}/{serviceCode}/... URL pattern.',
      fr: 'Les appels REST X-Road utilisent le format d’URL /r1/{instance}/{class}/{member}/{subsystem}/{serviceCode}/....',
    },
    relatedNodeId: 'provider-subsystem',
  },
  {
    id: 'q-flow-3',
    category: 'flows',
    difficulty: 'medium',
    question: {
      en: 'Which two TCP ports are used for inter-Security Server communication in X-Road?',
      fr: 'Quels sont les deux ports TCP utilisés pour la communication entre Security Servers dans X-Road ?',
    },
    options: [
      { id: 'a', text: { en: '8080 and 8443', fr: '8080 et 8443' } },
      { id: 'b', text: { en: '5500 (messaging) and 5577 (OCSP)', fr: '5500 (messagerie) et 5577 (OCSP)' } },
      { id: 'c', text: { en: '4000 and 4001', fr: '4000 et 4001' } },
      { id: 'd', text: { en: '22 and 443', fr: '22 et 443' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Port 5500 carries encrypted mTLS message traffic between Security Servers, and port 5577 carries OCSP responses between Security Servers.',
      fr: 'Le port 5500 transporte le trafic de messages chiffrés mTLS entre Security Servers, et le port 5577 échange les réponses OCSP entre Security Servers.',
    },
    relatedNodeId: 'client-ss',
  },
  {
    id: 'q-flow-4',
    category: 'flows',
    difficulty: 'medium',
    question: {
      en: 'During a live X-Road request, when does TSA time-stamping normally occur?',
      fr: 'Lors d’une requête X-Road en temps réel, quand intervient normalement l’horodatage par la TSA ?',
    },
    options: [
      { id: 'a', text: { en: 'Synchronously before every single HTTP packet leaves the Client IS', fr: 'De façon synchrone avant que chaque paquet HTTP ne quitte le SI Client' } },
      { id: 'b', text: { en: 'Asynchronously in batches over Merkle-tree hashes of Message Log entries', fr: 'De façon asynchrone par lots sur les empreintes (arbre de Merkle) du Message Log' } },
      { id: 'c', text: { en: 'Once a year during certificate renewal', fr: 'Une fois par an lors du renouvellement de certificat' } },
      { id: 'd', text: { en: 'Only when an error occurs', fr: 'Uniquement lorsqu’une erreur survient' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Batch time-stamping runs asynchronously in the background using Merkle hash trees, avoiding extra round-trip latency on individual API requests.',
      fr: 'L’horodatage par lots s’exécute en arrière-plan via des arbres de hachage de Merkle, évitant d’ajouter de la latence sur chaque appel API.',
    },
    relatedNodeId: 'trust-tsa',
  },
  {
    id: 'q-flow-5',
    category: 'flows',
    difficulty: 'medium',
    question: {
      en: 'In X-Road SOAP Protocol 4.0, where are the client and target service identifiers placed?',
      fr: 'Dans le protocole SOAP X-Road 4.0, où sont placés les identifiants du client et du service cible ?',
    },
    options: [
      { id: 'a', text: { en: 'Inside the SOAP <Header> using <xrd:client> and <xrd:service> XML elements', fr: 'Dans le <Header> SOAP via les éléments XML <xrd:client> et <xrd:service>' } },
      { id: 'b', text: { en: 'In URL query parameters', fr: 'Dans les paramètres de requête URL' } },
      { id: 'c', text: { en: 'Inside HTTP cookies', fr: 'Dans les cookies HTTP' } },
      { id: 'd', text: { en: 'In the TLS SNI extension', fr: 'Dans l’extension TLS SNI' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'X-Road SOAP 4.0 embeds structured XML headers (<xrd:client>, <xrd:service>, <xrd:id>, <xrd:protocolVersion>) inside the SOAP Envelope Header.',
      fr: 'X-Road SOAP 4.0 intègre des en-têtes XML structurés (<xrd:client>, <xrd:service>, <xrd:id>, <xrd:protocolVersion>) dans l’en-tête de l’enveloppe SOAP.',
    },
    relatedNodeId: 'client-ss',
  },
  {
    id: 'q-flow-6',
    category: 'flows',
    difficulty: 'medium',
    question: {
      en: 'How does the Client Security Server know the network address (IP/hostname) of the Provider Security Server?',
      fr: 'Comment le Security Server Client connaît-il l’adresse réseau (IP/nom d’hôte) du Security Server Fournisseur ?',
    },
    options: [
      { id: 'a', text: { en: 'The Consumer IS hardcodes the Provider IP address', fr: 'Le SI Client code en dur l’adresse IP du Fournisseur' } },
      { id: 'b', text: { en: 'From its locally cached signed Global Configuration', fr: 'Grâce à sa Global Configuration signée en cache local' } },
      { id: 'c', text: { en: 'By broadcasting ARP requests on the internet', fr: 'En diffusant des requêtes ARP sur Internet' } },
      { id: 'd', text: { en: 'By asking the TSA', fr: 'En interrogeant la TSA' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Global Configuration maps every registered Subsystem to the Provider Security Server(s) hosting it and their network addresses and AUTH certificate hashes.',
      fr: 'La Global Configuration associe chaque Sous-système enregistré aux Security Servers qui l’hébergent, avec leurs adresses réseau et empreintes de certificats AUTH.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-flow-7',
    category: 'flows',
    difficulty: 'hard',
    question: {
      en: 'Which signature(s) are created during a complete successful X-Road request-response cycle?',
      fr: 'Quelle(s) signature(s) sont créées durant un cycle complet requête-réponse X-Road réussi ?',
    },
    options: [
      { id: 'a', text: { en: 'Only the request is signed by the Client Security Server', fr: 'Seule la requête est signée par le Security Server Client' } },
      { id: 'b', text: { en: 'Only the response is signed by the Provider Security Server', fr: 'Seule la réponse est signée par le Security Server Fournisseur' } },
      { id: 'c', text: { en: 'Both: the Client SS signs the request with the Consumer Member key, and the Provider SS signs the response with the Provider Member key', fr: 'Les deux : le SS Client signe la requête avec la clé du Membre Client, et le SS Fournisseur signe la réponse avec la clé du Membre Fournisseur' } },
      { id: 'd', text: { en: 'The Central Server countersigns both messages', fr: 'Le Central Server contresigne les deux messages' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Mutual non-repudiation is achieved because the request is signed by the Consumer Member’s SIGN key and the response is signed by the Provider Member’s SIGN key.',
      fr: 'La non-répudiation mutuelle est assurée car la requête est signée par la clé SIGN du Membre Consommateur et la réponse par la clé SIGN du Membre Fournisseur.',
    },
    relatedNodeId: 'provider-ss',
  },
  {
    id: 'q-flow-8',
    category: 'flows',
    difficulty: 'easy',
    question: {
      en: 'Which specification formats can a Provider Subsystem import to describe its services on a Security Server?',
      fr: 'Quels formats de spécification un Sous-système Fournisseur peut-il importer pour décrire ses services sur un Security Server ?',
    },
    options: [
      { id: 'a', text: { en: 'OpenAPI 3 (for REST) and WSDL (for SOAP)', fr: 'OpenAPI 3 (pour REST) et WSDL (pour SOAP)' } },
      { id: 'b', text: { en: 'Only WSDL 1.1', fr: 'Uniquement WSDL 1.1' } },
      { id: 'c', text: { en: 'GraphQL SDL only', fr: 'GraphQL SDL uniquement' } },
      { id: 'd', text: { en: 'SQL DDL schemas', fr: 'Schémas SQL DDL' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'X-Road supports REST services (via OpenAPI 3 descriptions or base paths) as well as SOAP services (via WSDL files).',
      fr: 'X-Road prend en charge les services REST (via descriptions OpenAPI 3 ou chemins de base) ainsi que les services SOAP (via fichiers WSDL).',
    },
    relatedNodeId: 'provider-subsystem',
  },

  // ADMINISTRATION (8 questions)
  {
    id: 'q-admin-1',
    category: 'administration',
    difficulty: 'easy',
    question: {
      en: 'On which default HTTPS port is the Security Server and Central Server Administration UI served?',
      fr: 'Sur quel port HTTPS par défaut est servie l’interface d’administration du Security Server et du Central Server ?',
    },
    options: [
      { id: 'a', text: { en: 'Port 4000', fr: 'Port 4000' } },
      { id: 'b', text: { en: 'Port 5500', fr: 'Port 5500' } },
      { id: 'c', text: { en: 'Port 3000', fr: 'Port 3000' } },
      { id: 'd', text: { en: 'Port 5577', fr: 'Port 5577' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Port 4000 (HTTPS) exposes the web Administration UI and Management REST API on both Central Servers and Security Servers.',
      fr: 'Le port 4000 (HTTPS) expose l’interface web d’administration et l’API REST de gestion sur les Central Servers comme sur les Security Servers.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-admin-2',
    category: 'administration',
    difficulty: 'easy',
    question: {
      en: 'How often do Security Servers download the Global Configuration by default?',
      fr: 'À quelle fréquence par défaut les Security Servers téléchargent-ils la Global Configuration ?',
    },
    options: [
      { id: 'a', text: { en: 'Every 60 seconds', fr: 'Toutes les 60 secondes' } },
      { id: 'b', text: { en: 'Once per day at midnight', fr: 'Une fois par jour à minuit' } },
      { id: 'c', text: { en: 'Every 6 hours', fr: 'Toutes les 6 heures' } },
      { id: 'd', text: { en: 'Only on manual restart', fr: 'Uniquement au redémarrage manuel' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'The configuration client daemon polls the Central Server (or Configuration Proxy) every 60 seconds by default to keep routing and trust anchors up to date.',
      fr: 'Le démon client de configuration interroge le Central Server (ou le Configuration Proxy) toutes les 60 secondes par défaut.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-admin-3',
    category: 'administration',
    difficulty: 'medium',
    question: {
      en: 'What is the purpose of X-Road Federation?',
      fr: 'Quel est l’objectif de la Fédération X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'Allowing members of two independent X-Road instances (e.g., two countries) to exchange data securely', fr: 'Permettre aux membres de deux instances X-Road indépendantes (ex. deux pays) d’échanger des données en toute sécurité' } },
      { id: 'b', text: { en: 'Combining two PostgreSQL databases on one Security Server', fr: 'Fusionner deux bases PostgreSQL sur un même Security Server' } },
      { id: 'c', text: { en: 'Replacing OCSP with self-signed certificates', fr: 'Remplacer OCSP par des certificats auto-signés' } },
      { id: 'd', text: { en: 'Sharing a single Member SIGN private key across organizations', fr: 'Partager une même clé privée SIGN entre organisations' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Federation connects two autonomous X-Road instances (such as Estonia’s X-tee and Finland’s Suomi.fi) by exchanging external Configuration Anchors via Central Servers / Configuration Proxies.',
      fr: 'La fédération relie deux instances X-Road autonomes (comme X-tee en Estonie et Suomi.fi en Finlande) en échangeant leurs Configuration Anchors externes.',
    },
    relatedNodeId: 'config-proxy',
  },
  {
    id: 'q-admin-4',
    category: 'administration',
    difficulty: 'medium',
    question: {
      en: 'Where should Security Server private keys (AUTH and SIGN) ideally be stored in high-security production?',
      fr: 'Où les clés privées (AUTH et SIGN) d’un Security Server doivent-elles idéalement être stockées en production haute sécurité ?',
    },
    options: [
      { id: 'a', text: { en: 'In a public Git repository', fr: 'Dans un dépôt Git public' } },
      { id: 'b', text: { en: 'Inside a Hardware Security Module (HSM) via PKCS#11', fr: 'Dans un Hardware Security Module (HSM) via PKCS#11' } },
      { id: 'c', text: { en: 'Inside browser localStorage', fr: 'Dans le localStorage du navigateur' } },
      { id: 'd', text: { en: 'On the Central Server', fr: 'Sur le Central Server' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'While X-Road includes a software token for testing or standard setups, production high-assurance environments store AUTH and SIGN private keys in a PKCS#11 HSM.',
      fr: 'Bien qu’X-Road propose un soft-token pour les tests ou déploiements standards, les environnements critiques stockent les clés privées AUTH et SIGN dans un HSM PKCS#11.',
    },
    relatedNodeId: 'client-ss',
  },
  {
    id: 'q-admin-5',
    category: 'administration',
    difficulty: 'medium',
    question: {
      en: 'Which two monitoring types are officially supported by X-Road Security Servers?',
      fr: 'Quels sont les deux types de monitoring officiellement supportés par les Security Servers X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'Operational Monitoring (message metadata/metrics) and Environmental Monitoring (system health/versions)', fr: 'Operational Monitoring (métriques/métadonnées de messages) et Environmental Monitoring (santé système/versions)' } },
      { id: 'b', text: { en: 'Video Monitoring and Audio Monitoring', fr: 'Monitoring Vidéo et Monitoring Audio' } },
      { id: 'c', text: { en: 'Central Payload Inspection and Key Logging', fr: 'Inspection centrale des payloads et journalisation des clés' } },
      { id: 'd', text: { en: 'DNS Monitoring and BGP Monitoring', fr: 'Monitoring DNS et Monitoring BGP' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Operational Monitoring collects metadata about exchanged messages (timestamps, sizes, durations, success/error) without storing payloads, while Environmental Monitoring reports host/package health.',
      fr: 'L’Operational Monitoring collecte les métadonnées des messages (horodatages, tailles, durées, succès/erreurs) sans stocker les données métiers, tandis que l’Environmental Monitoring rapporte l’état du système.',
    },
    relatedNodeId: 'provider-ss',
  },
  {
    id: 'q-admin-6',
    category: 'administration',
    difficulty: 'medium',
    question: {
      en: 'After generating an AUTH keypair and receiving a signed certificate from the CA, what step makes the Security Server discoverable in the ecosystem?',
      fr: 'Après avoir généré une paire de clés AUTH et reçu le certificat signé par la CA, quelle étape rend le Security Server découvrable dans l’écosystème ?',
    },
    options: [
      { id: 'a', text: { en: 'Registering the AUTH certificate with the Central Server (management request approval)', fr: 'Enregistrer le certificat AUTH auprès du Central Server (approbation de la requête de gestion)' } },
      { id: 'b', text: { en: 'Emailing the certificate to every Consumer IS', fr: 'Envoyer le certificat par e-mail à chaque SI Client' } },
      { id: 'c', text: { en: 'Disabling the firewall on port 80', fr: 'Désactiver le pare-feu sur le port 80' } },
      { id: 'd', text: { en: 'Uploading the private key to the TSA', fr: 'Téléverser la clé privée sur la TSA' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'The Security Server submits an AUTH certificate registration request to the Central Server (port 4001). Once approved, it is published in Global Configuration.',
      fr: 'Le Security Server soumet une requête d’enregistrement de son certificat AUTH au Central Server (port 4001). Une fois approuvé, il est publié dans la Global Configuration.',
    },
    relatedNodeId: 'central-server',
  },
  {
    id: 'q-admin-7',
    category: 'administration',
    difficulty: 'hard',
    question: {
      en: 'What is the difference between a Local Group and a Global Group for ACL management?',
      fr: 'Quelle est la différence entre un Local Group et un Global Group pour la gestion des ACL ?',
    },
    options: [
      { id: 'a', text: { en: 'Local Groups are defined per Subsystem on a Provider Security Server; Global Groups are defined centrally on the Central Server and usable across the instance', fr: 'Les Local Groups sont définis par Sous-système sur un Security Server Fournisseur ; les Global Groups sont définis sur le Central Server et réutilisables dans toute l’instance' } },
      { id: 'b', text: { en: 'Local Groups are only for SOAP; Global Groups are only for REST', fr: 'Les Local Groups sont réservés à SOAP ; les Global Groups à REST' } },
      { id: 'c', text: { en: 'Global Groups bypass mTLS encryption', fr: 'Les Global Groups contournent le chiffrement mTLS' } },
      { id: 'd', text: { en: 'Local Groups are managed by the CA', fr: 'Les Local Groups sont gérés par la CA' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Global Groups (managed on the Central Server) simplify granting ACLs to broad sets of subsystems (e.g., all hospitals), while Local Groups are customized locally by a Provider Subsystem.',
      fr: 'Les Global Groups (gérés sur le Central Server) simplifient l’attribution d’ACL à des ensembles de sous-systèmes (ex. tous les hôpitaux), tandis que les Local Groups sont créés localement par un Sous-système Fournisseur.',
    },
    relatedNodeId: 'provider-subsystem',
  },
  {
    id: 'q-admin-8',
    category: 'administration',
    difficulty: 'easy',
    question: {
      en: 'Which organization maintains and develops the open-source X-Road core software?',
      fr: 'Quelle organisation maintient et développe le cœur open-source d’X-Road ?',
    },
    options: [
      { id: 'a', text: { en: 'NIIS (Nordic Institute for Interoperability Solutions)', fr: 'NIIS (Nordic Institute for Interoperability Solutions)' } },
      { id: 'b', text: { en: 'IETF', fr: 'IETF' } },
      { id: 'c', text: { en: 'W3C', fr: 'W3C' } },
      { id: 'd', text: { en: 'ICANN', fr: 'ICANN' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'X-Road is developed and maintained as open-source software (MIT license) by NIIS — the Nordic Institute for Interoperability Solutions.',
      fr: 'X-Road est développé et maintenu en open-source (licence MIT) par le NIIS — Nordic Institute for Interoperability Solutions.',
    },
    relatedNodeId: 'central-server',
  },
];
