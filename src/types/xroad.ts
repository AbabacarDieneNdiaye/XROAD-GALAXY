export type Language = 'en' | 'fr';

export interface LocalizedText {
  en: string;
  fr: string;
}

export type XRoadNodeCategory =
  | 'governance'
  | 'trust'
  | 'security-server'
  | 'organization'
  | 'information-system';

export type XRoadNodeType =
  | 'central-server'
  | 'configuration-proxy'
  | 'ca'
  | 'ocsp'
  | 'tsa'
  | 'security-server'
  | 'member'
  | 'subsystem'
  | 'information-system';

export type SecurityLayer = 'all' | 'mtls' | 'trust' | 'acl' | 'governance';

export type AppMode =
  | 'explore'
  | 'security'
  | 'flow'
  | 'request'
  | 'troubleshoot'
  | 'builder'
  | 'monitoring'
  | 'governance'
  | 'quiz';

export type CameraPreset = 'global' | 'client' | 'provider' | 'trust' | 'governance';

export interface XRoadCertificate {
  id: string;
  label: string;
  usage: 'AUTH' | 'SIGN' | 'TLS_INTERNAL' | 'ROOT_CA' | 'TSA';
  subject: string;
  issuer: string;
  algorithm: string;
  serialNumber: string;
  validFrom: string;
  validTo: string;
  ocspStatus: 'GOOD' | 'REVOKED' | 'EXPIRED';
  roleDescription: LocalizedText;
}

export interface XRoadPortInfo {
  port: string;
  protocol: string;
  direction: 'inbound' | 'outbound' | 'bidirectional';
  purpose: LocalizedText;
}

export type SubComponentTier = 'core' | 'addon' | 'external';

export interface XRoadSubComponent {
  id: string;
  name: LocalizedText;
  processName: string;
  tier: SubComponentTier;
  interfaces: string[];
  protocols: string[];
  summary: LocalizedText;
  source: string;
}

export interface XRoadInternalLink {
  id: string;
  fromSubId: string;
  toSubId: string;
  protocol: string;
  label: LocalizedText;
}

export interface XRoadNode {
  id: string;
  code: string;
  xroadIdentifier?: string;
  type: XRoadNodeType;
  category: XRoadNodeCategory;
  name: LocalizedText;
  shortRole: LocalizedText;
  summary: LocalizedText;
  responsibilities: {
    en: string[];
    fr: string[];
  };
  protocols: string[];
  ports: XRoadPortInfo[];
  certificates: XRoadCertificate[];
  keyTakeaways: {
    en: string[];
    fr: string[];
  };
  position: [number, number, number];
  scale: number;
  color: string;
  accentColor: string;
  parentId?: string;
  officialDocUrl?: string;
  source?: string;
  subComponents?: XRoadSubComponent[];
  internalLinks?: XRoadInternalLink[];
}

export type ConnectionKind =
  | 'mtls-message'
  | 'global-config'
  | 'trust-ocsp'
  | 'trust-tsa'
  | 'trust-ca'
  | 'internal-api'
  | 'membership';

export interface XRoadConnection {
  id: string;
  from: string;
  to: string;
  kind: ConnectionKind;
  securityLayer: Exclude<SecurityLayer, 'all'>;
  label: LocalizedText;
  protocol: string;
  encrypted: boolean;
  color: string;
  arcHeight?: number;
}

export type FlowStepAction =
  | 'request'
  | 'config-check'
  | 'sign'
  | 'ocsp'
  | 'mtls'
  | 'acl'
  | 'process'
  | 'timestamp'
  | 'response';

export interface FlowStep {
  id: string;
  order: number;
  title: LocalizedText;
  description: LocalizedText;
  technicalDetail: LocalizedText;
  fromNodeId: string;
  toNodeId: string;
  connectionId?: string;
  action: FlowStepAction;
  packetLabel: string;
  packetColor: string;
  headersPreview?: string;
  securityMechanisms: string[];
}

export interface FlowScenario {
  id: string;
  protocol: 'REST' | 'SOAP' | 'CONFIG';
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  steps: FlowStep[];
}

export type QuizCategory = 'architecture' | 'security' | 'flows' | 'administration';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  question: LocalizedText;
  options: {
    id: string;
    text: LocalizedText;
  }[];
  correctOptionId: string;
  explanation: LocalizedText;
  relatedNodeId: string;
  source?: string;
}

export interface CallerSubsystem {
  id: string;
  xroadId: string;
  name: LocalizedText;
  memberClass: 'GOV' | 'COM' | 'NGO';
  description: LocalizedText;
}

export interface ProviderService {
  id: string;
  code: string;
  protocol: 'REST' | 'SOAP';
  httpMethod: 'GET' | 'POST';
  pathOrAction: string;
  name: LocalizedText;
  description: LocalizedText;
  defaultParamValue: string;
  paramLabel: LocalizedText;
  defaultAllowedCallers: string[];
}

export interface RequestTraceHop {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  connectionId?: string;
  label: LocalizedText;
  packetLabel: string;
  status: 'ok' | 'denied';
  latencyMs: number;
}

export interface SimulatedRequestResult {
  requestId: string;
  timestamp: string;
  caller: CallerSubsystem;
  service: ProviderService;
  paramValue: string;
  aclAllowed: boolean;
  httpStatus: number;
  statusText: string;
  totalLatencyMs: number;
  requestPreview: string;
  responsePreview: string;
  hops: RequestTraceHop[];
}

export interface SimulatedLogEntry {
  timestamp: string;
  source: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
}

export interface IncidentDiagnosticSnapshot {
  kind: 'certificate' | 'acl' | 'global-config' | 'tsa';
  title: string;
  statusBroken: string;
  statusFixed: string;
  fields: {
    label: string;
    valueBroken: string;
    valueFixed: string;
  }[];
}

export interface FailureScenario {
  id: string;
  code: string;
  severity: 'critical' | 'high' | 'warning';
  title: LocalizedText;
  symptom: LocalizedText;
  errorCode: string;
  faultyNodeIds: string[];
  brokenConnectionId: string;
  simulatedLogs: SimulatedLogEntry[];
  snapshot: IncidentDiagnosticSnapshot;
  hints: {
    en: string[];
    fr: string[];
  };
  diagnosisOptions: {
    id: string;
    text: LocalizedText;
  }[];
  correctDiagnosisId: string;
  rootCauseExplanation: LocalizedText;
  remediation: {
    buttonLabel: LocalizedText;
    actionSummary: LocalizedText;
    verificationLog: string;
  };
  brokenHops: RequestTraceHop[];
  recoveredHops: RequestTraceHop[];
}

export interface GovernanceWorkflowStep {
  id: string;
  actor: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  actionButton: LocalizedText;
  highlightNodeIds: string[];
  highlightConnectionId?: string;
}

export interface GovernanceWorkflow {
  id: string;
  code: string;
  title: LocalizedText;
  summary: LocalizedText;
  steps: GovernanceWorkflowStep[];
}

export interface LearningTrackStep {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  targetMode: AppMode;
  targetNodeId?: string;
}

export interface LearningTrack {
  id: string;
  role: 'developer' | 'admin' | 'architect';
  title: LocalizedText;
  subtitle: LocalizedText;
  badgeColor: string;
  steps: LearningTrackStep[];
}
