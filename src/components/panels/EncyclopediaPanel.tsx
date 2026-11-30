import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Cpu,
  Shield,
  Layers,
  CheckCircle2,
  Lightbulb,
  ExternalLink,
  ArrowRight,
  Network,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';
import { SecurityServerXRay } from './SecurityServerXRay';

type TabKey = 'overview' | 'technical' | 'security' | 'xray';

export function EncyclopediaPanel() {
  const { t } = useTranslation();
  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const selectNode = useGalaxyStore((s) => s.selectNode);
  const language = useGalaxyStore((s) => s.language);
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);
  const [tab, setTab] = useState<TabKey>('overview');

  const { nodeMap, connections } = useMemo(
    () => getMergedTopology(customNodes, customConnections, federationEnabled),
    [customNodes, customConnections, federationEnabled]
  );

  const node = selectedNodeId ? nodeMap[selectedNodeId] : null;

  const connectedNodes = useMemo(() => {
    if (!node) return [];
    const relatedIds = new Set<string>();
    for (const conn of connections) {
      if (conn.from === node.id) relatedIds.add(conn.to);
      if (conn.to === node.id) relatedIds.add(conn.from);
    }
    return Array.from(relatedIds)
      .map((id) => nodeMap[id])
      .filter((n): n is NonNullable<typeof n> => Boolean(n));
  }, [node, connections, nodeMap]);

  if (!node) {
    return (
      <aside className="fixed top-20 right-4 bottom-4 z-20 w-[360px] xl:w-[400px] hud-panel rounded-2xl p-6 flex flex-col justify-center items-center text-center">
        <BookOpen className="w-10 h-10 text-xroad-cyan mb-3 opacity-80" />
        <h2 className="font-display font-semibold text-base text-white">
          {t('encyclopedia.selectPromptTitle')}
        </h2>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
          {t('encyclopedia.selectPromptDesc')}
        </p>
      </aside>
    );
  }

  return (
    <motion.aside
      key={node.id}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[370px] xl:w-[410px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80 bg-gradient-to-r from-space-panel/90 to-space-deep/60">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded-full border"
            style={{
              borderColor: `${node.color}80`,
              backgroundColor: `${node.color}20`,
              color: node.color,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node.color }} />
            {t(`categories.${node.category}`)}
          </span>
          <span className="font-mono text-xs text-xroad-cyan font-semibold">{node.code}</span>
        </div>

        <h2 className="font-display font-bold text-lg text-white mt-2 leading-snug">
          {node.name[language]}
        </h2>
        <p className="text-xs text-slate-300 mt-0.5">{node.shortRole[language]}</p>

        {node.xroadIdentifier && (
          <div className="mt-2.5 px-2.5 py-1.5 rounded-lg bg-space-black/70 border border-space-border/90">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">
              {t('encyclopedia.xroadId')}
            </div>
            <div className="text-xs font-mono text-xroad-cyan break-all mt-0.5">
              {node.xroadIdentifier}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div
        className={`grid ${
          node.subComponents?.length ? 'grid-cols-4' : 'grid-cols-3'
        } border-b border-space-border/80 bg-space-black/40 p-1 gap-1`}
      >
        {(
          [
            { key: 'overview', icon: BookOpen },
            { key: 'technical', icon: Cpu },
            { key: 'security', icon: Shield },
            ...(node.subComponents?.length
              ? [{ key: 'xray' as const, icon: Layers }]
              : []),
          ] as const
        ).map(({ key, icon: Icon }) => {
          const activeTab =
            tab === 'xray' && !node.subComponents?.length ? 'overview' : tab;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-medium transition-colors ${
                activeTab === key
                  ? key === 'xray'
                    ? 'bg-xroad-purple/25 text-purple-200 border border-xroad-purple/60'
                    : 'bg-xroad-blue/25 text-xroad-cyan border border-xroad-cyan/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t(`encyclopedia.${key}`)}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {tab === 'xray' && node.subComponents && node.subComponents.length > 0 && (
          <SecurityServerXRay
            subComponents={node.subComponents}
            internalLinks={node.internalLinks ?? []}
          />
        )}

        {(tab === 'overview' || (tab === 'xray' && !node.subComponents?.length)) && (
          <>
            <p className="text-sm text-slate-200 leading-relaxed">{node.summary[language]}</p>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-xroad-cyan mb-2">
                {t('encyclopedia.responsibilities')}
              </h3>
              <ul className="space-y-2">
                {node.responsibilities[language].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-xroad-green shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-3 bg-xroad-blue/10 border border-xroad-blue/35">
              <div className="flex items-center gap-1.5 text-xs font-display font-semibold text-xroad-cyan mb-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>{t('encyclopedia.takeaways')}</span>
              </div>
              <ul className="space-y-1.5">
                {node.keyTakeaways[language].map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-200 leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
            </div>

            {connectedNodes.length > 0 && (
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Network className="w-3.5 h-3.5 text-xroad-cyan" />
                  <span>{t('encyclopedia.connections')}</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {connectedNodes.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => selectNode(target.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-space-deep border border-space-border hover:border-xroad-cyan/60 text-xs text-slate-200 hover:text-white transition-colors"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: target.color }}
                      />
                      <span>{target.name[language]}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'technical' && (
          <>
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-xroad-cyan mb-2">
                {t('encyclopedia.protocolsTitle')}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {node.protocols.map((proto) => (
                  <span
                    key={proto}
                    className="px-2.5 py-1 rounded-md bg-space-deep border border-space-border text-xs font-mono text-slate-200"
                  >
                    {proto}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-xroad-cyan mb-2">
                {t('encyclopedia.portsTitle')}
              </h3>
              {node.ports.length === 0 ? (
                <p className="text-xs text-slate-400 italic">{t('encyclopedia.noPorts')}</p>
              ) : (
                <div className="space-y-2">
                  {node.ports.map((p) => (
                    <div
                      key={`${p.port}-${p.protocol}`}
                      className="p-3 rounded-xl bg-space-deep/80 border border-space-border"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-xroad-cyan">
                          {t('encyclopedia.portLabel')} {p.port}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-xroad-blue/20 text-xroad-cyan">
                          {p.protocol}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1.5">{p.purpose[language]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'security' && (
          <div className="space-y-3">
            {node.certificates.length === 0 ? (
              <p className="text-xs text-slate-400 italic">{t('encyclopedia.noCerts')}</p>
            ) : (
              node.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3.5 rounded-xl bg-space-deep/90 border border-xroad-green/35 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-semibold text-sm text-white">
                      {cert.label}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-xroad-green/20 text-xroad-green border border-xroad-green/40">
                      {cert.usage}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {cert.roleDescription[language]}
                  </p>
                  <div className="text-[11px] font-mono space-y-1 pt-2 border-t border-space-border/80 text-slate-300">
                    <div>
                      <span className="text-slate-500">{t('encyclopedia.algorithmLabel')}: </span>
                      {cert.algorithm}
                    </div>
                    <div>
                      <span className="text-slate-500">{t('encyclopedia.validityLabel')}: </span>
                      {cert.validFrom} → {cert.validTo}
                    </div>
                    <div>
                      <span className="text-slate-500">{t('encyclopedia.ocspLabel')}: </span>
                      <span className="text-xroad-green font-semibold">{cert.ocspStatus}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer link */}
      {node.officialDocUrl && (
        <div className="p-3 border-t border-space-border/80 bg-space-black/50">
          <a
            href={node.officialDocUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-xroad-cyan hover:text-white transition-colors"
          >
            <span>{t('encyclopedia.openDocs')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </motion.aside>
  );
}
