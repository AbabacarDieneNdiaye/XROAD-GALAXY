import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { XRoadConnection, XRoadNode } from '@/types/xroad';
import { customTopologyExportSchema } from '@/types/schemas';
import { FEDERATION_CONNECTIONS, FEDERATION_NODES } from '@/data/governance';
import { XROAD_CONNECTIONS, XROAD_NODES } from '@/data/topology';
import { findNonCollidingPosition } from '@/scene/layout';

export type BuilderNodeKind = 'security-server' | 'member' | 'subsystem';

interface BuilderState {
  customNodes: XRoadNode[];
  customConnections: XRoadConnection[];
  federationEnabled: boolean;

  addCustomNode: (input: {
    kind: BuilderNodeKind;
    code: string;
    name: string;
    targetNodeId: string;
  }) => XRoadNode;
  removeCustomNode: (nodeId: string) => void;
  toggleFederation: () => void;
  resetBuilder: () => void;
  exportTopologyJson: () => string;
  importTopologyJson: (raw: string) => { ok: boolean; error?: string };
}

export function getMergedTopology(
  customNodes: XRoadNode[],
  customConnections: XRoadConnection[],
  federationEnabled: boolean
): { nodes: XRoadNode[]; connections: XRoadConnection[]; nodeMap: Record<string, XRoadNode> } {
  const nodes = [
    ...XROAD_NODES,
    ...(federationEnabled ? FEDERATION_NODES : []),
    ...customNodes,
  ];
  const connections = [
    ...XROAD_CONNECTIONS,
    ...(federationEnabled ? FEDERATION_CONNECTIONS : []),
    ...customConnections,
  ];
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return { nodes, connections, nodeMap };
}

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set, get) => ({
      customNodes: [],
      customConnections: [],
      federationEnabled: false,

      addCustomNode: ({ kind, code, name, targetNodeId }) => {
        const state = get();
        const index = state.customNodes.length;
        const { nodes: existingNodes } = getMergedTopology(
          state.customNodes,
          state.customConnections,
          state.federationEnabled
        );
        const position = findNonCollidingPosition(
          existingNodes.map((n) => n.position),
          kind
        );

        const cleanCode = code.trim().toUpperCase().slice(0, 10) || `N-${index + 1}`;
        const cleanName = name.trim() || `Custom ${cleanCode}`;
        const id = `custom-${kind}-${Date.now()}-${index}`;

        const color =
          kind === 'security-server' ? '#0066FF' : kind === 'member' ? '#00A3FF' : '#00C8FF';

        const newNode: XRoadNode = {
          id,
          code: cleanCode,
          xroadIdentifier:
            kind === 'security-server'
              ? `EE-GALAXY/COM/50000${index + 1}/${cleanCode.toLowerCase()}`
              : kind === 'member'
                ? `EE-GALAXY/COM/50000${index + 1}`
                : `EE-GALAXY/COM/50000${index + 1}/${cleanCode}`,
          type: kind,
          category: kind === 'security-server' ? 'security-server' : 'organization',
          name: { en: cleanName, fr: cleanName },
          shortRole: {
            en: `Custom ${kind} added via Ecosystem Builder`,
            fr: `${kind} personnalisé ajouté via l’Ecosystem Builder`,
          },
          summary: {
            en: `User-designed ${kind} integrated into the X-Road Galaxy topology and linked to ${targetNodeId}.`,
            fr: `Composant ${kind} conçu par l’utilisateur, intégré à la galaxie X-Road et relié à ${targetNodeId}.`,
          },
          responsibilities: {
            en: ['Participates in custom X-Road Galaxy architecture simulation'],
            fr: ['Participe à la simulation d’architecture personnalisée X-Road Galaxy'],
          },
          protocols: kind === 'security-server' ? ['mTLS 1.3 (Port 5500)', 'REST / SOAP'] : ['X-Road Identity'],
          ports:
            kind === 'security-server'
              ? [
                  {
                    port: '5500',
                    protocol: 'TCP / mTLS',
                    direction: 'bidirectional',
                    purpose: {
                      en: 'Encrypted peer-to-peer X-Road exchange',
                      fr: 'Échange X-Road pair-à-pair chiffré',
                    },
                  },
                ]
              : [],
          certificates: [],
          keyTakeaways: {
            en: ['Exportable and shareable via JSON topology snapshots.'],
            fr: ['Exportable et partageable via les snapshots de topologie JSON.'],
          },
          position,
          scale: kind === 'security-server' ? 1.1 : 0.78,
          color,
          accentColor: '#00D26A',
        };

        const newConn: XRoadConnection = {
          id: `conn-${id}`,
          from: id,
          to: targetNodeId,
          kind: kind === 'security-server' ? 'mtls-message' : 'membership',
          securityLayer: kind === 'security-server' ? 'mtls' : 'acl',
          label: {
            en: kind === 'security-server' ? 'Custom mTLS Tunnel (5500)' : 'Custom Subsystem Link',
            fr: kind === 'security-server' ? 'Tunnel mTLS personnalisé (5500)' : 'Lien Sous-système personnalisé',
          },
          protocol: kind === 'security-server' ? 'mTLS 1.3' : 'X-Road Identity',
          encrypted: true,
          color: kind === 'security-server' ? '#00D26A' : '#00C8FF',
          arcHeight: kind === 'security-server' ? 1.1 : 0.45,
        };

        set((state) => ({
          customNodes: [...state.customNodes, newNode],
          customConnections: [...state.customConnections, newConn],
        }));

        return newNode;
      },

      removeCustomNode: (nodeId) =>
        set((state) => ({
          customNodes: state.customNodes.filter((n) => n.id !== nodeId),
          customConnections: state.customConnections.filter(
            (c) => c.from !== nodeId && c.to !== nodeId
          ),
        })),

      toggleFederation: () =>
        set((state) => ({ federationEnabled: !state.federationEnabled })),

      resetBuilder: () =>
        set({ customNodes: [], customConnections: [], federationEnabled: false }),

      exportTopologyJson: () => {
        const { customNodes, customConnections, federationEnabled } = get();
        return JSON.stringify(
          {
            schemaVersion: '3.0',
            exportedAt: new Date().toISOString(),
            federationEnabled,
            customNodes,
            customConnections,
          },
          null,
          2
        );
      },

      importTopologyJson: (raw) => {
        try {
          if (raw.length > 100_000) {
            return { ok: false, error: 'Topology JSON exceeds 100 KB safety limit' };
          }
          const parsed = JSON.parse(raw);
          const validated = customTopologyExportSchema.parse(parsed);
          if (validated.customNodes.length > 50 || validated.customConnections.length > 100) {
            return { ok: false, error: 'Topology exceeds maximum node/connection limit' };
          }
          set({
            federationEnabled: validated.federationEnabled,
            customNodes: validated.customNodes,
            customConnections: validated.customConnections,
          });
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : 'Invalid JSON topology',
          };
        }
      },
    }),
    {
      name: 'xroad-galaxy-builder-v3',
    }
  )
);
