import type { FailureScenario } from '@/types/xroad';

export const FAILURE_SCENARIOS: FailureScenario[] = [
  {
    id: 'fail-expired-auth',
    code: 'INC-01',
    severity: 'critical',
    title: {
      en: 'Expired AUTH Certificate (mTLS Handshake Failure)',
      fr: 'Certificat AUTH expiré (Échec Handshake mTLS)',
    },
    symptom: {
      en: 'All outgoing X-Road requests from Citizen Portal suddenly fail on port 5500 before reaching any Provider Security Server.',
      fr: 'Toutes les requêtes sortantes du Portail Citoyen échouent soudainement sur le port 5500 avant d’atteindre le moindre Security Server Fournisseur.',
    },
    errorCode: 'Server.ClientProxy.SslAuthenticationFailed',
    faultyNodeIds: ['client-ss'],
    brokenConnectionId: 'conn-mtls-main',
    simulatedLogs: [
      {
        timestamp: '22:01:12.104',
        source: 'client-ss/proxy.log',
        level: 'INFO',
        message: 'Incoming REST GET /r1/EE-GALAXY/GOV/20000002/POPULATION-API/citizens/482',
      },
      {
        timestamp: '22:01:12.129',
        source: 'client-ss/proxy.log',
        level: 'INFO',
        message: 'Opening mTLS 1.3 tunnel to ss-provider-01.registry.galaxy:5500',
      },
      {
        timestamp: '22:01:12.156',
        source: 'client-ss/proxy.log',
        level: 'ERROR',
        message: 'javax.net.ssl.SSLHandshakeException: Received fatal alert: certificate_expired',
      },
      {
        timestamp: '22:01:12.159',
        source: 'client-ss/proxy.log',
        level: 'ERROR',
        message: 'Fault returned: Server.ClientProxy.SslAuthenticationFailed (AUTH cert serial 0x2B:88:14:F0:A1:01 expired 2026-11-20)',
      },
    ],
    snapshot: {
      kind: 'certificate',
      title: 'Client SS Auth Cert (mTLS)',
      statusBroken: 'EXPIRED',
      statusFixed: 'VALID (ACTIVE)',
      fields: [
        { label: 'Usage', valueBroken: 'AUTH (mTLS Port 5500)', valueFixed: 'AUTH (mTLS Port 5500)' },
        { label: 'Owner', valueBroken: 'ss-client-01.gov.galaxy', valueFixed: 'ss-client-01.gov.galaxy' },
        { label: 'Valid To', valueBroken: '2026-11-20 (EXPIRED)', valueFixed: '2028-11-22 (OK)' },
        { label: 'Central Registration', valueBroken: 'REGISTERED (STALE)', valueFixed: 'REGISTERED (ACTIVE)' },
      ],
    },
    hints: {
      en: [
        'Inspect the System Logs: the TLS handshake fails on port 5500 with fatal alert certificate_expired.',
        'Check the Certificate Inspector: the Client Security Server AUTH certificate expired on 2026-11-20.',
      ],
      fr: [
        'Consultez les journaux système : le handshake TLS échoue sur le port 5500 avec l’alerte certificate_expired.',
        'Inspectez le certificat : le certificat AUTH du Security Server Client a expiré le 2026-11-20.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Provider Security Server blocked the subsystem via ACL',
          fr: 'Le Security Server Fournisseur a bloqué le sous-système par ACL',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Client Security Server AUTH certificate expired, breaking mTLS on port 5500',
          fr: 'Le certificat AUTH du Security Server Client est expiré, cassant le tunnel mTLS (port 5500)',
        },
      },
      {
        id: 'c',
        text: {
          en: 'The TSA server is unreachable for batch time-stamping',
          fr: 'Le serveur TSA est injoignable pour l’horodatage par lots',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The Consumer Information System sent an invalid JSON payload',
          fr: 'Le Système d’Information Client a envoyé un JSON invalide',
        },
      },
    ],
    correctDiagnosisId: 'b',
    rootCauseExplanation: {
      en: 'X-Road requires valid AUTH certificates on both Security Servers to establish the mutual TLS (mTLS) tunnel on port 5500. When the Client SS AUTH certificate expires, every outgoing exchange fails during TLS handshake.',
      fr: 'X-Road exige des certificats AUTH valides sur les deux Security Servers pour établir le tunnel TLS mutuel (mTLS) sur le port 5500. Lorsque le certificat AUTH expire, tout échange sortant échoue dès le handshake TLS.',
    },
    remediation: {
      buttonLabel: {
        en: 'Generate CSR, Install New AUTH Cert & Register on Central Server',
        fr: 'Installer le nouveau certificat AUTH & enregistrer sur le Central Server',
      },
      actionSummary: {
        en: 'New AUTH certificate issued by approved CA, activated on ss-client-01, and registered on the Central Server.',
        fr: 'Nouveau certificat AUTH émis par la CA approuvée, activé sur ss-client-01 et enregistré auprès du Central Server.',
      },
      verificationLog:
        '22:05:01.044 [INFO] client-ss/proxy.log — mTLS 1.3 handshake SUCCEEDED with new AUTH cert (valid until 2028-11-22). HTTP 200 OK.',
    },
    brokenHops: [
      {
        id: 'inc1-b1',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: {
          en: 'Consumer IS sends REST request to Client SS',
          fr: 'Le SI Client envoie la requête REST au SS Client',
        },
        packetLabel: 'GET /r1/.../citizens/482',
        status: 'ok',
        latencyMs: 5,
      },
      {
        id: 'inc1-b2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: {
          en: 'mTLS handshake ABORTED: Client SS AUTH certificate expired!',
          fr: 'Handshake mTLS INTERROMPU : certificat AUTH du SS Client expiré !',
        },
        packetLabel: 'ERR: cert_expired',
        status: 'denied',
        latencyMs: 14,
      },
    ],
    recoveredHops: [
      {
        id: 'inc1-r1',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: { en: 'Consumer IS retries REST call', fr: 'Le SI Client relance l’appel REST' },
        packetLabel: 'GET /r1/.../citizens/482',
        status: 'ok',
        latencyMs: 5,
      },
      {
        id: 'inc1-r2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: {
          en: 'mTLS 1.3 handshake SUCCEEDED with renewed AUTH certificate!',
          fr: 'Handshake mTLS 1.3 RÉUSSI avec le certificat AUTH renouvelé !',
        },
        packetLabel: 'mTLS 1.3 OK',
        status: 'ok',
        latencyMs: 21,
      },
      {
        id: 'inc1-r3',
        fromNodeId: 'provider-ss',
        toNodeId: 'provider-is',
        connectionId: 'conn-is-provider',
        label: { en: 'Backend serves citizen record (200 OK)', fr: 'Le backend délivre le dossier citoyen (200 OK)' },
        packetLabel: '200 OK',
        status: 'ok',
        latencyMs: 28,
      },
    ],
  },
  {
    id: 'fail-ocsp-revoked',
    code: 'INC-02',
    severity: 'critical',
    title: {
      en: 'Revoked SIGN Certificate (OCSP Verification Failed)',
      fr: 'Certificat SIGN révoqué (Échec validation OCSP)',
    },
    symptom: {
      en: 'The mTLS network path is healthy, but the Client Security Server refuses to sign any message for Member 10000001.',
      fr: 'Le réseau mTLS est sain, mais le Security Server Client refuse de signer tout message pour le Membre 10000001.',
    },
    errorCode: 'Server.ClientProxy.CannotSign',
    faultyNodeIds: ['client-ss', 'trust-ocsp'],
    brokenConnectionId: 'conn-ocsp-client',
    simulatedLogs: [
      {
        timestamp: '22:08:03.401',
        source: 'client-ss/signer.log',
        level: 'INFO',
        message: 'Refreshing OCSP status for Member SIGN cert serial 0x2B:88:14:F0:A1:02',
      },
      {
        timestamp: '22:08:03.488',
        source: 'trust-ocsp/responder.log',
        level: 'WARN',
        message: 'OCSP response signed: certStatus=REVOKED (reason=keyCompromise)',
      },
      {
        timestamp: '22:08:03.502',
        source: 'client-ss/signer.log',
        level: 'ERROR',
        message: 'Signing key for member EE-GALAXY/GOV/10000001 disabled: OCSP status is REVOKED',
      },
      {
        timestamp: '22:08:04.011',
        source: 'client-ss/proxy.log',
        level: 'ERROR',
        message: 'Fault returned: Server.ClientProxy.CannotSign — No valid SIGN certificate with GOOD OCSP status',
      },
    ],
    snapshot: {
      kind: 'certificate',
      title: 'Member Signing Cert (SIGN)',
      statusBroken: 'REVOKED (OCSP)',
      statusFixed: 'GOOD (OCSP)',
      fields: [
        { label: 'Usage', valueBroken: 'SIGN (Member 10000001)', valueFixed: 'SIGN (Member 10000001)' },
        { label: 'OCSP Status', valueBroken: 'REVOKED (keyCompromise)', valueFixed: 'GOOD (Fresh OCSP)' },
        { label: 'Serial', valueBroken: '0x2B:88:14:F0:A1:02', valueFixed: '0x2B:88:14:F0:A1:99' },
        { label: 'Signing State', valueBroken: 'BLOCKED', valueFixed: 'ACTIVE' },
      ],
    },
    hints: {
      en: [
        'Look at signer.log and responder.log: what status did the OCSP Responder return?',
        'The Member SIGN certificate was revoked (keyCompromise), so the Security Server refuses to sign outgoing requests.',
      ],
      fr: [
        'Regardez signer.log et responder.log : quel statut le répondeur OCSP a-t-il retourné ?',
        'Le certificat SIGN du Membre a été révoqué (keyCompromise), donc le Security Server refuse de signer les messages.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Global Configuration file has expired on the Central Server',
          fr: 'Le fichier de Global Configuration a expiré sur le Central Server',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Member SIGN certificate was revoked and OCSP returns REVOKED',
          fr: 'Le certificat SIGN du Membre a été révoqué et OCSP retourne REVOKED',
        },
      },
      {
        id: 'c',
        text: {
          en: 'Port 5500 is blocked by a firewall between Security Servers',
          fr: 'Le port 5500 est bloqué par un pare-feu entre les Security Servers',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The SOAP WSDL version is mismatched',
          fr: 'La version du fichier WSDL SOAP ne correspond pas',
        },
      },
    ],
    correctDiagnosisId: 'b',
    rootCauseExplanation: {
      en: 'Every signed X-Road message requires a fresh GOOD OCSP proof. When a SIGN certificate is revoked by the CA, OCSP immediately reports REVOKED and the Security Server blocks signing to prevent compromised key abuse.',
      fr: 'Chaque message X-Road signé exige une preuve OCSP GOOD fraîche. Dès qu’un certificat SIGN est révoqué par la CA, OCSP répond REVOKED et le Security Server bloque immédiatement toute signature.',
    },
    remediation: {
      buttonLabel: {
        en: 'Activate Replacement SIGN Key & Refresh OCSP Proof',
        fr: 'Activer la nouvelle clé SIGN & rafraîchir la preuve OCSP',
      },
      actionSummary: {
        en: 'Replacement SIGN certificate imported from CA, old revoked cert deleted, and fresh GOOD OCSP response cached.',
        fr: 'Nouveau certificat SIGN importé depuis la CA, ancien certificat révoqué supprimé et réponse OCSP GOOD mise en cache.',
      },
      verificationLog:
        '22:11:02.210 [INFO] client-ss/signer.log — OCSP status=GOOD for new SIGN cert 0x2B:88:14:F0:A1:99. Message signing restored.',
    },
    brokenHops: [
      {
        id: 'inc2-b1',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: { en: 'Consumer IS sends request', fr: 'Le SI Client envoie la requête' },
        packetLabel: 'REST Request',
        status: 'ok',
        latencyMs: 5,
      },
      {
        id: 'inc2-b2',
        fromNodeId: 'client-ss',
        toNodeId: 'trust-ocsp',
        connectionId: 'conn-ocsp-client',
        label: {
          en: 'OCSP Responder returns REVOKED — signing aborted!',
          fr: 'Le répondeur OCSP retourne REVOKED — signature annulée !',
        },
        packetLabel: 'OCSP: REVOKED',
        status: 'denied',
        latencyMs: 18,
      },
    ],
    recoveredHops: [
      {
        id: 'inc2-r1',
        fromNodeId: 'client-ss',
        toNodeId: 'trust-ocsp',
        connectionId: 'conn-ocsp-client',
        label: { en: 'Fresh OCSP check returns GOOD for new SIGN cert', fr: 'Vérification OCSP fraîche : GOOD pour le nouveau SIGN' },
        packetLabel: 'OCSP: GOOD',
        status: 'ok',
        latencyMs: 12,
      },
      {
        id: 'inc2-r2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: { en: 'Signed message + OCSP proof delivered over mTLS', fr: 'Message signé + preuve OCSP livré via mTLS' },
        packetLabel: 'Signed + OCSP OK',
        status: 'ok',
        latencyMs: 22,
      },
      {
        id: 'inc2-r3',
        fromNodeId: 'provider-ss',
        toNodeId: 'provider-is',
        connectionId: 'conn-is-provider',
        label: { en: 'Provider IS processes request (200 OK)', fr: 'Le SI Fournisseur traite la requête (200 OK)' },
        packetLabel: '200 OK',
        status: 'ok',
        latencyMs: 25,
      },
    ],
  },
  {
    id: 'fail-acl-denied',
    code: 'INC-03',
    severity: 'high',
    title: {
      en: 'Missing Provider ACL (Authorization Denied)',
      fr: 'ACL Fournisseur manquante (Autorisation refusée)',
    },
    symptom: {
      en: 'A newly onboarded Consumer Subsystem reaches the Provider Security Server over mTLS, yet every service call is rejected with HTTP 403.',
      fr: 'Un nouveau Sous-système Consommateur atteint bien le Security Server Fournisseur en mTLS, mais chaque appel est rejeté en HTTP 403.',
    },
    errorCode: 'Server.ServerProxy.AccessDenied',
    faultyNodeIds: ['provider-ss', 'provider-subsystem'],
    brokenConnectionId: 'conn-provider-sub',
    simulatedLogs: [
      {
        timestamp: '22:14:21.004',
        source: 'provider-ss/proxy.log',
        level: 'INFO',
        message: 'mTLS authenticated from ss-client-01; signature & OCSP verified (GOOD)',
      },
      {
        timestamp: '22:14:21.012',
        source: 'provider-ss/proxy.log',
        level: 'WARN',
        message: 'Checking ACL for caller EE-GALAXY/NGO/40000004/OPEN-STATS on service POPULATION-API/citizens-get',
      },
      {
        timestamp: '22:14:21.014',
        source: 'provider-ss/proxy.log',
        level: 'ERROR',
        message: 'Access DENIED: Caller subsystem not present in service ACL or authorized Global Group',
      },
      {
        timestamp: '22:14:21.016',
        source: 'provider-ss/proxy.log',
        level: 'ERROR',
        message: 'Returning Server.ServerProxy.AccessDenied (Provider IS was NOT contacted)',
      },
    ],
    snapshot: {
      kind: 'acl',
      title: 'POPULATION-API / citizens-get ACL',
      statusBroken: 'ACCESS DENIED',
      statusFixed: 'AUTHORIZED',
      fields: [
        { label: 'Caller Subsystem', valueBroken: 'EE-GALAXY/NGO/40000004/OPEN-STATS', valueFixed: 'EE-GALAXY/NGO/40000004/OPEN-STATS' },
        { label: 'Enforced On', valueBroken: 'Provider Security Server', valueFixed: 'Provider Security Server' },
        { label: 'ACL Entry', valueBroken: 'MISSING (Not Granted)', valueFixed: 'GRANTED (Subsystem ACL)' },
        { label: 'Provider IS Reached', valueBroken: 'NO (Blocked at perimeter)', valueFixed: 'YES (HTTP 200 OK)' },
      ],
    },
    hints: {
      en: [
        'Notice that mTLS, signature, and OCSP all succeeded on provider-ss before the error occurred.',
        'Where are service Access Control Lists configured in X-Road? Check provider-ss/proxy.log.',
      ],
      fr: [
        'Notez que mTLS, signature et OCSP ont tous réussi sur provider-ss avant l’erreur.',
        'Où les droits d’accès (ACL) des services sont-ils configurés dans X-Road ? Consultez provider-ss/proxy.log.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Provider Security Server lacks an ACL granting access to the calling Subsystem',
          fr: 'Le Security Server Fournisseur n’a pas d’ACL autorisant le Sous-système appelant',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Root CA certificate was removed from the Central Server',
          fr: 'Le certificat racine de la CA a été supprimé du Central Server',
        },
      },
      {
        id: 'c',
        text: {
          en: 'The Client Security Server AUTH certificate is expired',
          fr: 'Le certificat AUTH du Security Server Client est expiré',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The Provider database crashed with a timeout',
          fr: 'La base de données du fournisseur a planté avec un timeout',
        },
      },
    ],
    correctDiagnosisId: 'a',
    rootCauseExplanation: {
      en: 'Even with valid PKI credentials and an active mTLS tunnel, X-Road follows a strict default-deny authorization model. The Provider Subsystem administrator must explicitly grant ACL rights on the Provider Security Server.',
      fr: 'Même avec des certificats PKI valides et un tunnel mTLS actif, X-Road applique un modèle « refus par défaut ». L’administrateur du Sous-système Fournisseur doit accorder explicitement les droits ACL sur le Security Server Fournisseur.',
    },
    remediation: {
      buttonLabel: {
        en: 'Grant Subsystem ACL on Provider Security Server',
        fr: 'Accorder l’ACL au Sous-système sur le Security Server Fournisseur',
      },
      actionSummary: {
        en: 'ACL rule added on ss-provider-01 granting EE-GALAXY/NGO/40000004/OPEN-STATS access to citizens-get.',
        fr: 'Règle ACL ajoutée sur ss-provider-01 autorisant EE-GALAXY/NGO/40000004/OPEN-STATS sur citizens-get.',
      },
      verificationLog:
        '22:16:40.118 [INFO] provider-ss/proxy.log — ACL MATCH for OPEN-STATS -> forwarded to Provider IS (HTTP 200 OK).',
    },
    brokenHops: [
      {
        id: 'inc3-b1',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: { en: 'Valid mTLS & signed request arrives at Provider SS', fr: 'Requête mTLS signée valide reçue par le SS Fournisseur' },
        packetLabel: 'mTLS OK',
        status: 'ok',
        latencyMs: 20,
      },
      {
        id: 'inc3-b2',
        fromNodeId: 'provider-ss',
        toNodeId: 'provider-subsystem',
        connectionId: 'conn-provider-sub',
        label: {
          en: 'ACL check FAILED — AccessDenied returned, backend shielded!',
          fr: 'Contrôle ACL ÉCHOUÉ — AccessDenied renvoyé, backend protégé !',
        },
        packetLabel: '403 AccessDenied',
        status: 'denied',
        latencyMs: 3,
      },
    ],
    recoveredHops: [
      {
        id: 'inc3-r1',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: { en: 'Signed request delivered over mTLS', fr: 'Requête signée transmise via mTLS' },
        packetLabel: 'mTLS OK',
        status: 'ok',
        latencyMs: 19,
      },
      {
        id: 'inc3-r2',
        fromNodeId: 'provider-ss',
        toNodeId: 'provider-subsystem',
        connectionId: 'conn-provider-sub',
        label: { en: 'ACL check PASSED on Provider SS!', fr: 'Contrôle ACL VALIDÉ sur le SS Fournisseur !' },
        packetLabel: 'ACL: ALLOWED',
        status: 'ok',
        latencyMs: 3,
      },
      {
        id: 'inc3-r3',
        fromNodeId: 'provider-ss',
        toNodeId: 'provider-is',
        connectionId: 'conn-is-provider',
        label: { en: 'Request forwarded to Provider IS (200 OK)', fr: 'Requête relayée au SI Fournisseur (200 OK)' },
        packetLabel: '200 OK',
        status: 'ok',
        latencyMs: 26,
      },
    ],
  },
  {
    id: 'fail-global-config-expired',
    code: 'INC-04',
    severity: 'critical',
    title: {
      en: 'Global Configuration Expired (Central Server Unreachable)',
      fr: 'Global Configuration expirée (Central Server injoignable)',
    },
    symptom: {
      en: 'After 12 minutes of network isolation from the Central Server, Security Servers suddenly stop exchanging all messages across the galaxy.',
      fr: 'Après 12 minutes d’isolement réseau avec le Central Server, les Security Servers cessent soudainement tout échange dans la galaxie.',
    },
    errorCode: 'Server.ClientProxy.OutdatedGlobalConf',
    faultyNodeIds: ['central-server', 'client-ss'],
    brokenConnectionId: 'conn-global-config-client',
    simulatedLogs: [
      {
        timestamp: '22:18:00.002',
        source: 'client-ss/configuration_client.log',
        level: 'WARN',
        message: 'Failed to download Global Configuration from central-server (Connection timed out)',
      },
      {
        timestamp: '22:28:01.005',
        source: 'client-ss/configuration_client.log',
        level: 'ERROR',
        message: 'Global Configuration expired (> 600s threshold exceeded without fresh signed bundle)',
      },
      {
        timestamp: '22:28:05.311',
        source: 'client-ss/proxy.log',
        level: 'ERROR',
        message: 'Fault returned: Server.ClientProxy.OutdatedGlobalConf — Cannot verify trust anchors or routing',
      },
    ],
    snapshot: {
      kind: 'global-config',
      title: 'Global Configuration Cache (EE-GALAXY)',
      statusBroken: 'EXPIRED (>600s)',
      statusFixed: 'SYNCHRONIZED (60s)',
      fields: [
        { label: 'Sync Interval', valueBroken: '60s (12 consecutive failures)', valueFixed: '60s (Healthy)' },
        { label: 'Max Validity Window', valueBroken: '600 seconds (EXCEEDED)', valueFixed: '600 seconds (585s left)' },
        { label: 'Config Anchor', valueBroken: 'Valid, source unreachable', valueFixed: 'Verified RSA-4096' },
        { label: 'Fallback Proxy', valueBroken: 'Not configured', valueFixed: 'HA Config Proxy Active' },
      ],
    },
    hints: {
      en: [
        'Short Central Server outages (<10 min) are tolerated thanks to caching, but what happens past 600 seconds?',
        'Check configuration_client.log: OutdatedGlobalConf means the cached signed Global Configuration expired.',
      ],
      fr: [
        'Une coupure courte du Central Server (<10 min) est tolérée grâce au cache, mais que se passe-t-il après 600 secondes ?',
        'Consultez configuration_client.log : OutdatedGlobalConf indique que le cache signé de Global Configuration a expiré.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Global Configuration cache exceeded its 600s expiration window because Central Server / Proxy sync failed',
          fr: 'Le cache de Global Configuration a dépassé sa fenêtre d’expiration de 600s suite à l’échec de synchro',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Provider Information System returned malformed XML',
          fr: 'Le Système d’Information Fournisseur a retourné un XML mal formé',
        },
      },
      {
        id: 'c',
        text: {
          en: 'The Member SIGN certificate was revoked by OCSP',
          fr: 'Le certificat SIGN du Membre a été révoqué par OCSP',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The Security Server Admin UI port 4000 was closed',
          fr: 'Le port 4000 de l’interface d’administration a été fermé',
        },
      },
    ],
    correctDiagnosisId: 'a',
    rootCauseExplanation: {
      en: 'Security Servers refresh signed Global Configuration every 60 seconds and tolerate brief outages up to the expiration window (600s default). Once expired, Security Servers halt messaging for safety until fresh signed configuration is downloaded from the Central Server or a Configuration Proxy.',
      fr: 'Les Security Servers rafraîchissent la Global Configuration signée toutes les 60 secondes et tolèrent une coupure jusqu’à la fenêtre d’expiration (600s par défaut). Une fois expirée, les échanges s’arrêtent par sécurité jusqu’au retour d’une configuration signée fraîche.',
    },
    remediation: {
      buttonLabel: {
        en: 'Restore Central Server Link & Enable Configuration Proxy Failover',
        fr: 'Rétablir la synchro Central Server & activer le failover Proxy',
      },
      actionSummary: {
        en: 'Connectivity restored and Configuration Proxy added as HA fallback; fresh signed Global Configuration downloaded.',
        fr: 'Connectivité rétablie et Configuration Proxy ajouté en secours HA ; Global Configuration signée rafraîchie.',
      },
      verificationLog:
        '22:30:12.008 [INFO] client-ss/configuration_client.log — Global Configuration downloaded & verified (valid for 600s). Messaging resumed.',
    },
    brokenHops: [
      {
        id: 'inc4-b1',
        fromNodeId: 'central-server',
        toNodeId: 'client-ss',
        connectionId: 'conn-global-config-client',
        label: {
          en: 'Global Config sync TIMEOUT — cache expired (>600s)!',
          fr: 'TIMEOUT synchro Global Config — cache expiré (>600s) !',
        },
        packetLabel: 'ERR: OutdatedGlobalConf',
        status: 'denied',
        latencyMs: 0,
      },
      {
        id: 'inc4-b2',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: {
          en: 'Client SS rejects live requests until fresh Global Config arrives',
          fr: 'Le SS Client rejette les appels tant que la Global Config est expirée',
        },
        packetLabel: 'Blocked (Expired Cfg)',
        status: 'denied',
        latencyMs: 4,
      },
    ],
    recoveredHops: [
      {
        id: 'inc4-r1',
        fromNodeId: 'central-server',
        toNodeId: 'client-ss',
        connectionId: 'conn-global-config-client',
        label: {
          en: 'Fresh signed Global Configuration synchronized (60s cycle)',
          fr: 'Global Configuration signée synchronisée (cycle 60s)',
        },
        packetLabel: 'Global Config OK',
        status: 'ok',
        latencyMs: 16,
      },
      {
        id: 'inc4-r2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: { en: 'Live mTLS data exchange immediately resumes!', fr: 'Les échanges mTLS reprennent immédiatement !' },
        packetLabel: 'mTLS Resumed',
        status: 'ok',
        latencyMs: 22,
      },
    ],
  },
  {
    id: 'fail-tsa-unreachable',
    code: 'INC-05',
    severity: 'warning',
    title: {
      en: 'TSA Unreachable (Message Log Time-Stamping Backlog)',
      fr: 'TSA injoignable (Retard d’horodatage du Message Log)',
    },
    symptom: {
      en: 'Live REST/SOAP calls initially keep succeeding, but a high-priority compliance alert fires about un-timestamped Message Logs piling up (and eventually blocks logging if max backlog is hit).',
      fr: 'Les appels REST/SOAP continuent initialement de fonctionner, mais une alerte critique signale une accumulation de Message Logs non horodatés (qui finira par bloquer les échanges au seuil max).',
    },
    errorCode: 'Warning.MessageLog.TimestampingFailed',
    faultyNodeIds: ['trust-tsa', 'client-ss'],
    brokenConnectionId: 'conn-tsa-client',
    simulatedLogs: [
      {
        timestamp: '22:32:10.100',
        source: 'client-ss/proxy.log (messagelog)',
        level: 'INFO',
        message: 'Preparing Merkle-tree batch of 142 signed message records for RFC 3161 time-stamping',
      },
      {
        timestamp: '22:32:15.104',
        source: 'client-ss/proxy.log (messagelog)',
        level: 'WARN',
        message: 'TSA endpoint https://tsa01.galaxy.trust unreachable (HTTP 503 Service Unavailable)',
      },
      {
        timestamp: '22:35:15.209',
        source: 'client-ss/proxy.log (messagelog)',
        level: 'ERROR',
        message: 'Timestamping failed repeatedly — non-repudiation audit archive paused (backlog: 840 records)',
      },
    ],
    snapshot: {
      kind: 'tsa',
      title: 'Time-Stamping Authority (RFC 3161)',
      statusBroken: 'UNREACHABLE (503)',
      statusFixed: 'HEALTHY (RFC 3161)',
      fields: [
        { label: 'Primary TSA', valueBroken: 'tsa01.galaxy.trust (HTTP 503)', valueFixed: 'tsa02-backup.galaxy.trust (200 OK)' },
        { label: 'Un-timestamped Queue', valueBroken: '840 records (Growing)', valueFixed: '0 records (Flushed)' },
        { label: 'Live API Impact', valueBroken: 'Async until max-fail-time', valueFixed: 'None (Healthy)' },
        { label: 'Evidentiary Value', valueBroken: 'DEGRADED (At Risk)', valueFixed: 'VERIFIED (ASiC Ready)' },
      ],
    },
    hints: {
      en: [
        'Why do live calls keep working at first? Remember which X-Road trust operation runs asynchronously in batches.',
        'Check proxy.log (messagelog addon): the Time-Stamping Authority (TSA) is returning HTTP 503, delaying RFC 3161 time-stamping of Message Logs.',
      ],
      fr: [
        'Pourquoi les appels temps réel continuent-ils au début ? Rappelez-vous quelle opération de confiance s’exécute de façon asynchrone par lots.',
        'Consultez proxy.log (addon messagelog) : la TSA retourne HTTP 503, bloquant l’horodatage RFC 3161 des Message Logs.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Provider Subsystem deleted its OpenAPI specification',
          fr: 'Le Sous-système Fournisseur a supprimé sa spécification OpenAPI',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Time-Stamping Authority (TSA) is unreachable, preventing asynchronous RFC 3161 Message Log time-stamping',
          fr: 'L’Autorité d’Horodatage (TSA) est injoignable, empêchant l’horodatage RFC 3161 asynchrone des Message Logs',
        },
      },
      {
        id: 'c',
        text: {
          en: 'The Client Security Server AUTH certificate is expired',
          fr: 'Le certificat AUTH du Security Server Client est expiré',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The X-Road-Client header is missing on REST calls',
          fr: 'L’en-tête X-Road-Client est manquant sur les appels REST',
        },
      },
    ],
    correctDiagnosisId: 'b',
    rootCauseExplanation: {
      en: 'Because X-Road time-stamps Message Log hashes asynchronously in batches, a TSA outage does not immediately break live calls. However, if the TSA stays down beyond acceptable-timestamp-failure-period, the Security Server stops accepting messages to protect legal non-repudiation.',
      fr: 'Comme X-Road horodate les empreintes du Message Log de façon asynchrone par lots, une panne TSA ne coupe pas immédiatement les appels. Toutefois, si elle dépasse le délai maximal configuré, le Security Server bloque les échanges pour préserver la non-répudiation.',
    },
    remediation: {
      buttonLabel: {
        en: 'Failover to Secondary Approved TSA & Flush Message Log Batch',
        fr: 'Basculer vers la TSA secondaire approuvée & purger le lot',
      },
      actionSummary: {
        en: 'Secondary approved TSA configured on ss-client-01; all 840 queued Message Log records batch-timestamped via RFC 3161.',
        fr: 'TSA secondaire approuvée configurée sur ss-client-01 ; les 840 enregistrements en attente ont été horodatés en RFC 3161.',
      },
      verificationLog:
        '22:38:04.512 [INFO] client-ss/proxy.log (messagelog) — RFC 3161 time-stamp token received from tsa02-backup. Backlog flushed (0 pending).',
    },
    brokenHops: [
      {
        id: 'inc5-b1',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: {
          en: 'Live mTLS call succeeds & writes to Message Log',
          fr: 'L’appel mTLS réussit & écrit dans le Message Log',
        },
        packetLabel: 'mTLS 200 OK',
        status: 'ok',
        latencyMs: 20,
      },
      {
        id: 'inc5-b2',
        fromNodeId: 'client-ss',
        toNodeId: 'trust-tsa',
        connectionId: 'conn-tsa-client',
        label: {
          en: 'TSA batch time-stamping FAILED (HTTP 503) — backlog growing!',
          fr: 'Horodatage par lot TSA ÉCHOUÉ (HTTP 503) — file en hausse !',
        },
        packetLabel: 'ERR: TSA 503',
        status: 'denied',
        latencyMs: 5000,
      },
    ],
    recoveredHops: [
      {
        id: 'inc5-r1',
        fromNodeId: 'client-ss',
        toNodeId: 'trust-tsa',
        connectionId: 'conn-tsa-client',
        label: {
          en: 'Secondary TSA issues RFC 3161 batch time-stamp — backlog flushed!',
          fr: 'La TSA secondaire délivre le jeton RFC 3161 — file purgée !',
        },
        packetLabel: 'RFC 3161 OK',
        status: 'ok',
        latencyMs: 42,
      },
      {
        id: 'inc5-r2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: {
          en: 'Full non-repudiation & ASiC archiving restored!',
          fr: 'Non-répudiation complète & archivage ASiC rétablis !',
        },
        packetLabel: 'ASiC Verified',
        status: 'ok',
        latencyMs: 21,
      },
    ],
  },
  {
    id: 'fail-signer-token-locked',
    code: 'INC-06',
    severity: 'critical',
    title: {
      en: 'Signer Token Locked After Reboot (CKR_USER_NOT_LOGGED_IN)',
      fr: 'Jeton Signer verrouillé après redémarrage (CKR_USER_NOT_LOGGED_IN)',
    },
    symptom: {
      en: 'Right after a planned Ubuntu OS security patch reboot, Client Security Server rejects every outgoing call even though all certificates are valid and OCSP is GOOD.',
      fr: 'Juste après un redémarrage planifié pour mise à jour Ubuntu, le Security Server Client rejette tout appel sortant alors que tous les certificats sont valides et OCSP est GOOD.',
    },
    errorCode: 'Signer.CannotSign (CKR_USER_NOT_LOGGED_IN)',
    faultyNodeIds: ['client-ss'],
    brokenConnectionId: 'conn-is-client',
    simulatedLogs: [
      {
        timestamp: '22:41:02.011',
        source: 'client-ss/signer.log',
        level: 'INFO',
        message: 'xroad-signer started after system reboot; detected token softToken-0 (status: INACTIVE)',
      },
      {
        timestamp: '22:41:14.322',
        source: 'client-ss/signer.log',
        level: 'ERROR',
        message: 'PKCS#11 C_Sign failed: CKR_USER_NOT_LOGGED_IN — Token PIN has not been entered (xroad-autologin not installed)',
      },
      {
        timestamp: '22:41:14.326',
        source: 'client-ss/proxy.log',
        level: 'ERROR',
        message: 'Fault returned: Signer.CannotSign — Unable to sign outgoing message for member 10000001',
      },
    ],
    snapshot: {
      kind: 'certificate',
      title: 'xroad-signer Cryptographic Token (softToken-0 / HSM)',
      statusBroken: 'LOGGED OUT (LOCKED)',
      statusFixed: 'ACTIVE (LOGGED IN)',
      fields: [
        { label: 'Process', valueBroken: 'xroad-signer (running)', valueFixed: 'xroad-signer (running)' },
        { label: 'Token State', valueBroken: 'INACTIVE — CKR_USER_NOT_LOGGED_IN', valueFixed: 'ACTIVE — Unlocked via PIN' },
        { label: 'Certificates', valueBroken: 'AUTH & SIGN valid (keys inaccessible)', valueFixed: 'AUTH & SIGN active' },
        { label: 'Autologin Addon', valueBroken: 'Not configured', valueFixed: 'PIN entered (or Autologin configured)' },
      ],
    },
    hints: {
      en: [
        'Inspect client-ss/signer.log: look for the PKCS#11 error code CKR_USER_NOT_LOGGED_IN.',
        'After a Security Server reboot without the Autologin addon, the software token (or HSM session) stays locked until an administrator enters the PIN.',
      ],
      fr: [
        'Consultez client-ss/signer.log : repérez le code d’erreur PKCS#11 CKR_USER_NOT_LOGGED_IN.',
        'Après un redémarrage sans l’addon Autologin, le soft-token (ou la session HSM) reste verrouillé tant qu’un administrateur n’a pas saisi le PIN.',
      ],
    },
    diagnosisOptions: [
      {
        id: 'a',
        text: {
          en: 'The Central Server deleted the member during the reboot',
          fr: 'Le Central Server a supprimé le membre durant le redémarrage',
        },
      },
      {
        id: 'b',
        text: {
          en: 'The Provider Security Server revoked the subsystem ACL',
          fr: 'Le Security Server Fournisseur a révoqué l’ACL du sous-système',
        },
      },
      {
        id: 'c',
        text: {
          en: 'xroad-signer’s cryptographic token is logged out after reboot (PIN required / no Autologin)',
          fr: 'Le jeton cryptographique de xroad-signer est verrouillé après redémarrage (PIN requis / sans Autologin)',
        },
      },
      {
        id: 'd',
        text: {
          en: 'The TSA server rejected an expired RFC 3161 batch',
          fr: 'Le serveur TSA a rejeté un lot RFC 3161 expiré',
        },
      },
    ],
    correctDiagnosisId: 'c',
    rootCauseExplanation: {
      en: 'By design, xroad-signer keeps private keys locked inside the software keystore or PKCS#11 HSM after every restart. Unless the optional xroad-autologin addon is configured, an administrator must unlock the token in Admin UI (Keys and Certificates) with its PIN.',
      fr: 'Par sécurité, xroad-signer garde les clés privées verrouillées dans le keystore ou le HSM PKCS#11 après chaque redémarrage. Sans l’addon optionnel xroad-autologin, l’administrateur doit déverrouiller le jeton dans l’Admin UI avec son PIN.',
    },
    remediation: {
      buttonLabel: {
        en: 'Enter Token PIN in Admin UI (Unlock xroad-signer)',
        fr: 'Saisir le PIN du jeton dans l’Admin UI (Déverrouiller xroad-signer)',
      },
      actionSummary: {
        en: 'Token softToken-0 unlocked in Keys and Certificates; xroad-signer resumed signing immediately.',
        fr: 'Jeton softToken-0 déverrouillé dans Keys and Certificates ; xroad-signer a repris la signature immédiatement.',
      },
      verificationLog:
        '22:43:05.102 [INFO] client-ss/signer.log — Token softToken-0 logged in (status: ACTIVE). Signing & mTLS restored.',
    },
    brokenHops: [
      {
        id: 'inc6-b1',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: {
          en: 'Client Proxy receives REST call → asks xroad-signer to sign → CKR_USER_NOT_LOGGED_IN!',
          fr: 'Client Proxy reçoit l’appel → demande signature à xroad-signer → CKR_USER_NOT_LOGGED_IN !',
        },
        packetLabel: 'ERR: Token Locked',
        status: 'denied',
        latencyMs: 4,
      },
      {
        id: 'inc6-b2',
        fromNodeId: 'client-ss',
        toNodeId: 'consumer-is',
        connectionId: 'conn-is-client',
        label: {
          en: 'Signer.CannotSign returned before mTLS tunnel is even opened',
          fr: 'Signer.CannotSign retourné avant même l’ouverture du tunnel mTLS',
        },
        packetLabel: 'Signer.CannotSign',
        status: 'denied',
        latencyMs: 3,
      },
    ],
    recoveredHops: [
      {
        id: 'inc6-r1',
        fromNodeId: 'consumer-is',
        toNodeId: 'client-ss',
        connectionId: 'conn-is-client',
        label: {
          en: 'Unlocked xroad-signer signs request cleanly',
          fr: 'xroad-signer déverrouillé signe la requête',
        },
        packetLabel: 'Token ACTIVE',
        status: 'ok',
        latencyMs: 6,
      },
      {
        id: 'inc6-r2',
        fromNodeId: 'client-ss',
        toNodeId: 'provider-ss',
        connectionId: 'conn-mtls-main',
        label: {
          en: 'mTLS 5500 exchange restored end-to-end!',
          fr: 'Échange mTLS 5500 rétabli de bout en bout !',
        },
        packetLabel: '200 OK',
        status: 'ok',
        latencyMs: 22,
      },
    ],
  },
];
