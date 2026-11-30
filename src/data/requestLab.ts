import type {
  CallerSubsystem,
  ProviderService,
  RequestTraceHop,
  SimulatedRequestResult,
} from '@/types/xroad';

export const CALLER_SUBSYSTEMS: CallerSubsystem[] = [
  {
    id: 'caller-citizen-portal',
    xroadId: 'EE-GALAXY/GOV/10000001/CITIZEN-PORTAL',
    name: {
      en: 'Citizen e-Portal (GOV)',
      fr: 'Portail Citoyen (GOV)',
    },
    memberClass: 'GOV',
    description: {
      en: 'Public government portal authorized for citizen registry & SOAP lookups.',
      fr: 'Portail gouvernemental autorisé sur les services registre citoyen & SOAP.',
    },
  },
  {
    id: 'caller-health-app',
    xroadId: 'EE-GALAXY/COM/30000003/HEALTH-CLINIC',
    name: {
      en: 'Health Clinic App (COM)',
      fr: 'Application Clinique (COM)',
    },
    memberClass: 'COM',
    description: {
      en: 'Private healthcare provider with limited access to citizen identity verification.',
      fr: 'Établissement de santé privé avec accès limité à la vérification d’identité.',
    },
  },
  {
    id: 'caller-open-stats',
    xroadId: 'EE-GALAXY/NGO/40000004/OPEN-STATS',
    name: {
      en: 'Open Stats Research (NGO)',
      fr: 'Institut Open Stats (NGO)',
    },
    memberClass: 'NGO',
    description: {
      en: 'External research NGO with no default ACL on personal citizen records.',
      fr: 'ONG de recherche sans droits ACL par défaut sur les dossiers citoyens personnels.',
    },
  },
];

export const PROVIDER_SERVICES: ProviderService[] = [
  {
    id: 'svc-rest-citizen',
    code: 'citizens-get',
    protocol: 'REST',
    httpMethod: 'GET',
    pathOrAction: '/r1/EE-GALAXY/GOV/20000002/POPULATION-API/citizens/{param}',
    name: {
      en: 'Get Citizen Profile (REST)',
      fr: 'Profil Citoyen (REST)',
    },
    description: {
      en: 'Returns verified citizen civil status JSON from Population Registry.',
      fr: 'Retourne l’état civil citoyen vérifié en JSON depuis le Registre de Population.',
    },
    defaultParamValue: '482',
    paramLabel: {
      en: 'Citizen ID',
      fr: 'ID Citoyen',
    },
    defaultAllowedCallers: ['caller-citizen-portal', 'caller-health-app'],
  },
  {
    id: 'svc-rest-verify-address',
    code: 'address-verify',
    protocol: 'REST',
    httpMethod: 'POST',
    pathOrAction: '/r1/EE-GALAXY/GOV/20000002/POPULATION-API/citizens/verify-address',
    name: {
      en: 'Verify Residence Address (REST)',
      fr: 'Vérifier Adresse Domicile (REST)',
    },
    description: {
      en: 'Validates whether a citizen matches a registered residence postal code.',
      fr: 'Vérifie si un citoyen correspond au code postal de résidence enregistré.',
    },
    defaultParamValue: '10115-TLL',
    paramLabel: {
      en: 'Postal Code',
      fr: 'Code Postal',
    },
    defaultAllowedCallers: ['caller-citizen-portal'],
  },
  {
    id: 'svc-soap-citizen',
    code: 'getCitizen.v1',
    protocol: 'SOAP',
    httpMethod: 'POST',
    pathOrAction: 'EE-GALAXY/GOV/20000002/POPULATION-API/getCitizen/v1',
    name: {
      en: 'getCitizen.v1 (SOAP 4.0)',
      fr: 'getCitizen.v1 (SOAP 4.0)',
    },
    description: {
      en: 'Classic X-Road 4.0 SOAP/WSDL service returning XML citizen details.',
      fr: 'Service SOAP/WSDL classique X-Road 4.0 retournant les données citoyen en XML.',
    },
    defaultParamValue: '482',
    paramLabel: {
      en: 'Citizen ID',
      fr: 'ID Citoyen',
    },
    defaultAllowedCallers: ['caller-citizen-portal'],
  },
  {
    id: 'svc-soap-tax',
    code: 'getTaxClearance.v1',
    protocol: 'SOAP',
    httpMethod: 'POST',
    pathOrAction: 'EE-GALAXY/GOV/20000002/POPULATION-API/getTaxClearance/v1',
    name: {
      en: 'getTaxClearance.v1 (Restricted SOAP)',
      fr: 'getTaxClearance.v1 (SOAP Restreint)',
    },
    description: {
      en: 'Highly restricted fiscal clearance certificate service (strict ACL).',
      fr: 'Service d’attestation fiscale hautement restreint (ACL stricte).',
    },
    defaultParamValue: 'EE-994021',
    paramLabel: {
      en: 'Tax Reference',
      fr: 'Référence Fiscale',
    },
    defaultAllowedCallers: ['caller-citizen-portal'],
  },
];

export function buildDefaultAclMatrix(): Record<string, string[]> {
  return Object.fromEntries(
    PROVIDER_SERVICES.map((svc) => [svc.id, [...svc.defaultAllowedCallers]])
  );
}

function makeRequestId(callerId: string, serviceId: string, paramValue: string): string {
  let hash = 2166136261;
  const seed = `${callerId}|${serviceId}|${paramValue}`;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `xrd-${hex}-4b9a-91c2`;
}

function buildRequestPreview(
  caller: CallerSubsystem,
  service: ProviderService,
  paramValue: string,
  requestId: string
): string {
  const safeParam = paramValue.trim() || service.defaultParamValue;

  if (service.protocol === 'REST') {
    const resolvedPath = service.pathOrAction.replace('{param}', encodeURIComponent(safeParam));
    if (service.httpMethod === 'GET') {
      return [
        `GET ${resolvedPath} HTTP/1.1`,
        `Host: ss-client-01.internal:443`,
        `X-Road-Client: ${caller.xroadId}`,
        `X-Road-Id: ${requestId}`,
        `Accept: application/json`,
      ].join('\n');
    }
    return [
      `POST ${resolvedPath} HTTP/1.1`,
      `Host: ss-client-01.internal:443`,
      `X-Road-Client: ${caller.xroadId}`,
      `X-Road-Id: ${requestId}`,
      `Content-Type: application/json`,
      ``,
      JSON.stringify({ postalCode: safeParam, verifyActive: true }, null, 2),
    ].join('\n');
  }

  const [instance, memberClass, memberCode, subsystemCode, serviceCode, serviceVersion] =
    service.pathOrAction.split('/');
  const [cInstance, cClass, cMember, cSub] = caller.xroadId.split('/');

  return [
    `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"`,
    `                  xmlns:xrd="http://x-road.eu/xsd/xroad.xsd"`,
    `                  xmlns:id="http://x-road.eu/xsd/identifiers">`,
    `  <soapenv:Header>`,
    `    <xrd:client id:objectType="SUBSYSTEM">`,
    `      <id:xRoadInstance>${cInstance}</id:xRoadInstance>`,
    `      <id:memberClass>${cClass}</id:memberClass>`,
    `      <id:memberCode>${cMember}</id:memberCode>`,
    `      <id:subsystemCode>${cSub}</id:subsystemCode>`,
    `    </xrd:client>`,
    `    <xrd:service id:objectType="SERVICE">`,
    `      <id:xRoadInstance>${instance}</id:xRoadInstance>`,
    `      <id:memberClass>${memberClass}</id:memberClass>`,
    `      <id:memberCode>${memberCode}</id:memberCode>`,
    `      <id:subsystemCode>${subsystemCode}</id:subsystemCode>`,
    `      <id:serviceCode>${serviceCode}</id:serviceCode>`,
    `      <id:serviceVersion>${serviceVersion}</id:serviceVersion>`,
    `    </xrd:service>`,
    `    <xrd:id>${requestId}</xrd:id>`,
    `    <xrd:protocolVersion>4.0</xrd:protocolVersion>`,
    `  </soapenv:Header>`,
    `  <soapenv:Body>`,
    `    <ns:${serviceCode}><param>${safeParam}</param></ns:${serviceCode}>`,
    `  </soapenv:Body>`,
    `</soapenv:Envelope>`,
  ].join('\n');
}

function buildResponsePreview(
  caller: CallerSubsystem,
  service: ProviderService,
  paramValue: string,
  requestId: string,
  aclAllowed: boolean
): string {
  const safeParam = paramValue.trim() || service.defaultParamValue;

  if (!aclAllowed) {
    if (service.protocol === 'REST') {
      return [
        `HTTP/1.1 403 Forbidden`,
        `Content-Type: application/json`,
        `X-Road-Id: ${requestId}`,
        `X-Road-Error: Server.ServerProxy.AccessDenied`,
        ``,
        JSON.stringify(
          {
            type: 'Server.ServerProxy.AccessDenied',
            message: `Request is not allowed: ${caller.xroadId} lacks ACL rights for ${service.code}`,
            enforcedBy: 'EE-GALAXY/GOV/20000002/ss-provider-01',
          },
          null,
          2
        ),
      ].join('\n');
    }

    return [
      `HTTP/1.1 500 Internal Server Error (SOAP Fault)`,
      `Content-Type: text/xml; charset=utf-8`,
      ``,
      `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">`,
      `  <soapenv:Body>`,
      `    <soapenv:Fault>`,
      `      <faultcode>Server.ServerProxy.AccessDenied</faultcode>`,
      `      <faultstring>Request is not allowed for ${caller.xroadId}</faultstring>`,
      `      <detail>ACL denied on Provider Security Server before reaching Provider IS</detail>`,
      `    </soapenv:Fault>`,
      `  </soapenv:Body>`,
      `</soapenv:Envelope>`,
    ].join('\n');
  }

  if (service.protocol === 'REST') {
    const payload =
      service.id === 'svc-rest-citizen'
        ? {
            citizenId: safeParam,
            fullName: 'Kertu Tamm',
            status: 'ACTIVE',
            municipality: 'Tallinn',
            verifiedByXRoad: true,
          }
        : {
            postalCode: safeParam,
            residenceMatched: true,
            registryTimestamp: '2026-11-22T22:00:00Z',
          };

    return [
      `HTTP/1.1 200 OK`,
      `Content-Type: application/json`,
      `X-Road-Id: ${requestId}`,
      `X-Road-Request-Hash: sha512:9e4f...b21a`,
      `X-Road-Signature: Verified (Member 20000002 SIGN)`,
      ``,
      JSON.stringify(payload, null, 2),
    ].join('\n');
  }

  return [
    `HTTP/1.1 200 OK`,
    `Content-Type: text/xml; charset=utf-8`,
    `X-Road-Id: ${requestId}`,
    ``,
    `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">`,
    `  <soapenv:Body>`,
    `    <ns:${service.code.split('.')[0]}Response>`,
    `      <reference>${safeParam}</reference>`,
    `      <status>VERIFIED</status>`,
    `      <signedBy>EE-GALAXY/GOV/20000002</signedBy>`,
    `    </ns:${service.code.split('.')[0]}Response>`,
    `  </soapenv:Body>`,
    `</soapenv:Envelope>`,
  ].join('\n');
}

export function executeSimulatedRequest(params: {
  callerId: string;
  serviceId: string;
  paramValue: string;
  aclMatrix: Record<string, string[]>;
}): SimulatedRequestResult {
  const caller =
    CALLER_SUBSYSTEMS.find((c) => c.id === params.callerId) ?? CALLER_SUBSYSTEMS[0];
  const service =
    PROVIDER_SERVICES.find((s) => s.id === params.serviceId) ?? PROVIDER_SERVICES[0];
  const paramValue = params.paramValue.trim() || service.defaultParamValue;
  const allowedCallers = params.aclMatrix[service.id] ?? [];
  const aclAllowed = allowedCallers.includes(caller.id);
  const requestId = makeRequestId(caller.id, service.id, paramValue);

  const hops: RequestTraceHop[] = aclAllowed
    ? [
        {
          id: 'hop-1',
          fromNodeId: 'consumer-is',
          toNodeId: 'client-ss',
          connectionId: 'conn-is-client',
          label: {
            en: `Consumer IS sends ${service.protocol} request (${caller.xroadId.split('/').pop()})`,
            fr: `Le SI Client envoie la requête ${service.protocol} (${caller.xroadId.split('/').pop()})`,
          },
          packetLabel: `${service.protocol} ${service.code}`,
          status: 'ok',
          latencyMs: 6,
        },
        {
          id: 'hop-2',
          fromNodeId: 'client-ss',
          toNodeId: 'provider-ss',
          connectionId: 'conn-mtls-main',
          label: {
            en: 'Signed with Member SIGN key & sent via mTLS 5500 (OCSP GOOD)',
            fr: 'Signée avec clé SIGN Membre & envoyée via mTLS 5500 (OCSP GOOD)',
          },
          packetLabel: 'mTLS + Signed',
          status: 'ok',
          latencyMs: 24,
        },
        {
          id: 'hop-3',
          fromNodeId: 'provider-ss',
          toNodeId: 'provider-subsystem',
          connectionId: 'conn-provider-sub',
          label: {
            en: `Provider ACL check PASSED for ${caller.xroadId.split('/').pop()}`,
            fr: `Contrôle ACL Fournisseur VALIDÉ pour ${caller.xroadId.split('/').pop()}`,
          },
          packetLabel: 'ACL: ALLOWED',
          status: 'ok',
          latencyMs: 4,
        },
        {
          id: 'hop-4',
          fromNodeId: 'provider-ss',
          toNodeId: 'provider-is',
          connectionId: 'conn-is-provider',
          label: {
            en: 'Forwarded to Provider Information System backend',
            fr: 'Relayée au backend du Système d’Information Fournisseur',
          },
          packetLabel: 'Backend Exec',
          status: 'ok',
          latencyMs: 31,
        },
        {
          id: 'hop-5',
          fromNodeId: 'provider-ss',
          toNodeId: 'client-ss',
          connectionId: 'conn-mtls-main',
          label: {
            en: 'Provider SS signs response & returns over mTLS tunnel',
            fr: 'Le SS Fournisseur signe la réponse & la renvoie via mTLS',
          },
          packetLabel: '200 OK Signed',
          status: 'ok',
          latencyMs: 21,
        },
        {
          id: 'hop-6',
          fromNodeId: 'client-ss',
          toNodeId: 'consumer-is',
          connectionId: 'conn-is-client',
          label: {
            en: 'Verified response delivered to Consumer IS (logged for TSA)',
            fr: 'Réponse vérifiée livrée au SI Client (journalisée pour TSA)',
          },
          packetLabel: '200 OK',
          status: 'ok',
          latencyMs: 5,
        },
      ]
    : [
        {
          id: 'hop-1',
          fromNodeId: 'consumer-is',
          toNodeId: 'client-ss',
          connectionId: 'conn-is-client',
          label: {
            en: `Consumer IS sends ${service.protocol} request (${caller.xroadId.split('/').pop()})`,
            fr: `Le SI Client envoie la requête ${service.protocol} (${caller.xroadId.split('/').pop()})`,
          },
          packetLabel: `${service.protocol} ${service.code}`,
          status: 'ok',
          latencyMs: 6,
        },
        {
          id: 'hop-2',
          fromNodeId: 'client-ss',
          toNodeId: 'provider-ss',
          connectionId: 'conn-mtls-main',
          label: {
            en: 'mTLS handshake & signature succeed — delivered to Provider SS',
            fr: 'Handshake mTLS & signature réussis — reçu par le SS Fournisseur',
          },
          packetLabel: 'mTLS + Signed',
          status: 'ok',
          latencyMs: 22,
        },
        {
          id: 'hop-3',
          fromNodeId: 'provider-ss',
          toNodeId: 'provider-subsystem',
          connectionId: 'conn-provider-sub',
          label: {
            en: `ACL DENIED: ${caller.xroadId.split('/').pop()} is not authorized — Provider IS shielded!`,
            fr: `ACL REFUSÉE : ${caller.xroadId.split('/').pop()} non autorisé — SI Fournisseur protégé !`,
          },
          packetLabel: '403 ACL DENIED',
          status: 'denied',
          latencyMs: 3,
        },
        {
          id: 'hop-4',
          fromNodeId: 'provider-ss',
          toNodeId: 'client-ss',
          connectionId: 'conn-mtls-main',
          label: {
            en: 'Provider SS returns Server.ServerProxy.AccessDenied fault',
            fr: 'Le SS Fournisseur renvoie l’erreur Server.ServerProxy.AccessDenied',
          },
          packetLabel: 'AccessDenied Fault',
          status: 'denied',
          latencyMs: 18,
        },
        {
          id: 'hop-5',
          fromNodeId: 'client-ss',
          toNodeId: 'consumer-is',
          connectionId: 'conn-is-client',
          label: {
            en: 'Fault delivered to Consumer IS (backend never contacted)',
            fr: 'Erreur transmise au SI Client (backend jamais contacté)',
          },
          packetLabel: service.protocol === 'REST' ? '403 Forbidden' : 'SOAP Fault',
          status: 'denied',
          latencyMs: 4,
        },
      ];

  const totalLatencyMs = hops.reduce((sum, h) => sum + h.latencyMs, 0);

  return {
    requestId,
    timestamp: new Date().toISOString(),
    caller,
    service,
    paramValue,
    aclAllowed,
    httpStatus: aclAllowed ? 200 : service.protocol === 'REST' ? 403 : 500,
    statusText: aclAllowed
      ? 'OK'
      : service.protocol === 'REST'
        ? 'Forbidden (AccessDenied)'
        : 'SOAP Fault (AccessDenied)',
    totalLatencyMs,
    requestPreview: buildRequestPreview(caller, service, paramValue, requestId),
    responsePreview: buildResponsePreview(caller, service, paramValue, requestId, aclAllowed),
    hops,
  };
}
