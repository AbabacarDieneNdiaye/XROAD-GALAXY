import { z } from 'zod';

const localizedTextSchema = z.object({
  en: z.string().min(1),
  fr: z.string().min(1),
});

const localizedListSchema = z.object({
  en: z.array(z.string().min(1)).min(1),
  fr: z.array(z.string().min(1)).min(1),
});

export const certificateSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  usage: z.enum(['AUTH', 'SIGN', 'TLS_INTERNAL', 'ROOT_CA', 'TSA']),
  subject: z.string().min(1),
  issuer: z.string().min(1),
  algorithm: z.string().min(1),
  serialNumber: z.string().min(1),
  validFrom: z.string().min(1),
  validTo: z.string().min(1),
  ocspStatus: z.enum(['GOOD', 'REVOKED', 'EXPIRED']),
  roleDescription: localizedTextSchema,
});

export const portInfoSchema = z.object({
  port: z.string().min(1),
  protocol: z.string().min(1),
  direction: z.enum(['inbound', 'outbound', 'bidirectional']),
  purpose: localizedTextSchema,
});

export const subComponentSchema = z.object({
  id: z.string().min(1),
  name: localizedTextSchema,
  processName: z.string().min(1),
  tier: z.enum(['core', 'addon', 'external']),
  interfaces: z.array(z.string().min(1)),
  protocols: z.array(z.string().min(1)),
  summary: localizedTextSchema,
  source: z.string().min(1),
});

export const internalLinkSchema = z.object({
  id: z.string().min(1),
  fromSubId: z.string().min(1),
  toSubId: z.string().min(1),
  protocol: z.string().min(1),
  label: localizedTextSchema,
});

export const xroadNodeSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  xroadIdentifier: z.string().optional(),
  type: z.enum([
    'central-server',
    'configuration-proxy',
    'ca',
    'ocsp',
    'tsa',
    'security-server',
    'member',
    'subsystem',
    'information-system',
  ]),
  category: z.enum(['governance', 'trust', 'security-server', 'organization', 'information-system']),
  name: localizedTextSchema,
  shortRole: localizedTextSchema,
  summary: localizedTextSchema,
  responsibilities: localizedListSchema,
  protocols: z.array(z.string().min(1)),
  ports: z.array(portInfoSchema),
  certificates: z.array(certificateSchema),
  keyTakeaways: localizedListSchema,
  position: z.tuple([z.number(), z.number(), z.number()]),
  scale: z.number().positive(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  parentId: z.string().optional(),
  officialDocUrl: z.string().url().optional(),
  source: z.string().min(1).optional(),
  subComponents: z.array(subComponentSchema).optional(),
  internalLinks: z.array(internalLinkSchema).optional(),
});

export const xroadConnectionSchema = z.object({
  id: z.string().min(1),
  from: z.string().min(1),
  to: z.string().min(1),
  kind: z.enum([
    'mtls-message',
    'global-config',
    'trust-ocsp',
    'trust-tsa',
    'trust-ca',
    'internal-api',
    'membership',
  ]),
  securityLayer: z.enum(['mtls', 'trust', 'acl', 'governance']),
  label: localizedTextSchema,
  protocol: z.string().min(1),
  encrypted: z.boolean(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  arcHeight: z.number().optional(),
});

export const flowStepSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: localizedTextSchema,
  description: localizedTextSchema,
  technicalDetail: localizedTextSchema,
  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),
  connectionId: z.string().optional(),
  action: z.enum([
    'request',
    'config-check',
    'sign',
    'ocsp',
    'mtls',
    'acl',
    'process',
    'timestamp',
    'response',
  ]),
  packetLabel: z.string().min(1),
  packetColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  headersPreview: z.string().optional(),
  securityMechanisms: z.array(z.string().min(1)),
});

export const flowScenarioSchema = z.object({
  id: z.string().min(1),
  protocol: z.enum(['REST', 'SOAP', 'CONFIG']),
  title: localizedTextSchema,
  subtitle: localizedTextSchema,
  description: localizedTextSchema,
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  steps: z.array(flowStepSchema).min(2),
});

export const quizQuestionSchema = z.object({
  id: z.string().min(1),
  category: z.enum(['architecture', 'security', 'flows', 'administration']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  question: localizedTextSchema,
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        text: localizedTextSchema,
      })
    )
    .length(4),
  correctOptionId: z.string().min(1),
  explanation: localizedTextSchema,
  relatedNodeId: z.string().min(1),
  source: z.string().min(1).optional(),
});

export const callerSubsystemSchema = z.object({
  id: z.string().min(1),
  xroadId: z.string().min(1),
  name: localizedTextSchema,
  memberClass: z.enum(['GOV', 'COM', 'NGO']),
  description: localizedTextSchema,
});

export const providerServiceSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  protocol: z.enum(['REST', 'SOAP']),
  httpMethod: z.enum(['GET', 'POST']),
  pathOrAction: z.string().min(1),
  name: localizedTextSchema,
  description: localizedTextSchema,
  defaultParamValue: z.string().min(1),
  paramLabel: localizedTextSchema,
  defaultAllowedCallers: z.array(z.string().min(1)),
});

const requestTraceHopSchema = z.object({
  id: z.string().min(1),
  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),
  connectionId: z.string().optional(),
  label: localizedTextSchema,
  packetLabel: z.string().min(1),
  status: z.enum(['ok', 'denied']),
  latencyMs: z.number().nonnegative(),
});

export const failureScenarioSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  severity: z.enum(['critical', 'high', 'warning']),
  title: localizedTextSchema,
  symptom: localizedTextSchema,
  errorCode: z.string().min(1),
  faultyNodeIds: z.array(z.string().min(1)).min(1),
  brokenConnectionId: z.string().min(1),
  simulatedLogs: z
    .array(
      z.object({
        timestamp: z.string().min(1),
        source: z.string().min(1),
        level: z.enum(['INFO', 'WARN', 'ERROR']),
        message: z.string().min(1),
      })
    )
    .min(2),
  snapshot: z.object({
    kind: z.enum(['certificate', 'acl', 'global-config', 'tsa']),
    title: z.string().min(1),
    statusBroken: z.string().min(1),
    statusFixed: z.string().min(1),
    fields: z
      .array(
        z.object({
          label: z.string().min(1),
          valueBroken: z.string().min(1),
          valueFixed: z.string().min(1),
        })
      )
      .min(2),
  }),
  hints: localizedListSchema,
  diagnosisOptions: z
    .array(
      z.object({
        id: z.string().min(1),
        text: localizedTextSchema,
      })
    )
    .length(4),
  correctDiagnosisId: z.string().min(1),
  rootCauseExplanation: localizedTextSchema,
  remediation: z.object({
    buttonLabel: localizedTextSchema,
    actionSummary: localizedTextSchema,
    verificationLog: z.string().min(1),
  }),
  brokenHops: z.array(requestTraceHopSchema).min(2),
  recoveredHops: z.array(requestTraceHopSchema).min(2),
});

export const customTopologyExportSchema = z.object({
  schemaVersion: z.literal('3.0'),
  exportedAt: z.string().min(1),
  federationEnabled: z.boolean(),
  customNodes: z.array(xroadNodeSchema),
  customConnections: z.array(xroadConnectionSchema),
});

export const governanceWorkflowSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  title: localizedTextSchema,
  summary: localizedTextSchema,
  steps: z
    .array(
      z.object({
        id: z.string().min(1),
        actor: localizedTextSchema,
        title: localizedTextSchema,
        description: localizedTextSchema,
        actionButton: localizedTextSchema,
        highlightNodeIds: z.array(z.string().min(1)).min(1),
        highlightConnectionId: z.string().optional(),
      })
    )
    .min(3),
});
