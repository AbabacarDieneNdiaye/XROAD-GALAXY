import { useMemo, useState } from 'react';
import { Layers, ArrowRight, Cpu, Plug, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
  SubComponentTier,
  XRoadInternalLink,
  XRoadSubComponent,
} from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';

interface SecurityServerXRayProps {
  subComponents: XRoadSubComponent[];
  internalLinks: XRoadInternalLink[];
}

const TIER_META: Record<
  SubComponentTier,
  { badgeClass: string; borderClass: string; dotColor: string }
> = {
  core: {
    badgeClass: 'bg-xroad-purple/20 text-purple-300 border-xroad-purple/50',
    borderClass: 'border-xroad-purple/45',
    dotColor: '#6A3CFF',
  },
  addon: {
    badgeClass: 'bg-xroad-cyan/15 text-xroad-cyan border-xroad-cyan/40',
    borderClass: 'border-xroad-cyan/40',
    dotColor: '#00C8FF',
  },
  external: {
    badgeClass: 'bg-xroad-green/15 text-xroad-green border-xroad-green/40',
    borderClass: 'border-xroad-green/40',
    dotColor: '#00D26A',
  },
};

export function SecurityServerXRay({
  subComponents,
  internalLinks,
}: SecurityServerXRayProps) {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);

  const [tierFilter, setTierFilter] = useState<'all' | SubComponentTier>('all');
  const [selectedSubId, setSelectedSubId] = useState<string>(subComponents[0]?.id ?? '');

  const subMap = useMemo(
    () => Object.fromEntries(subComponents.map((s) => [s.id, s])),
    [subComponents]
  );

  const visibleSubs = useMemo(
    () =>
      tierFilter === 'all'
        ? subComponents
        : subComponents.filter((s) => s.tier === tierFilter),
    [subComponents, tierFilter]
  );

  const activeSub =
    visibleSubs.find((s) => s.id === selectedSubId) ?? visibleSubs[0] ?? subComponents[0];

  const activeLinks = useMemo(() => {
    if (!activeSub) return [];
    return internalLinks.filter(
      (link) => link.fromSubId === activeSub.id || link.toSubId === activeSub.id
    );
  }, [activeSub, internalLinks]);

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div className="p-3 rounded-xl bg-xroad-purple/10 border border-xroad-purple/35">
        <div className="flex items-center gap-1.5 text-xs font-display font-bold text-white">
          <Layers className="w-4 h-4 text-xroad-purple" />
          <span>{t('encyclopedia.xrayTitle')}</span>
        </div>
        <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
          {t('encyclopedia.xraySubtitle')}
        </p>

        {/* Tier filter pills */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {(
            [
              { id: 'all', label: t('encyclopedia.xrayTierAll') },
              { id: 'core', label: t('encyclopedia.xrayTierCore') },
              { id: 'addon', label: t('encyclopedia.xrayTierAddon') },
              { id: 'external', label: t('encyclopedia.xrayTierExternal') },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTierFilter(item.id)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                tierFilter === item.id
                  ? 'bg-xroad-cyan/20 border-xroad-cyan text-xroad-cyan'
                  : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-component grid */}
      <div className="grid grid-cols-1 gap-1.5">
        {visibleSubs.map((sub) => {
          const isSelected = activeSub?.id === sub.id;
          const meta = TIER_META[sub.tier];
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubId(sub.id)}
              className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                isSelected
                  ? `bg-space-deep border-xroad-cyan shadow-glow-cyan text-white`
                  : 'bg-space-deep/55 border-space-border/80 hover:border-slate-500 text-slate-200'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.dotColor }}
                  />
                  <span className="text-xs font-display font-semibold truncate">
                    {sub.name[language]}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                  {sub.processName}
                </div>
              </div>
              <span
                className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border shrink-0 ${meta.badgeClass}`}
              >
                {sub.tier}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-component Technical Inspector */}
      {activeSub && (
        <div
          className={`p-3.5 rounded-xl bg-space-black/85 border space-y-2.5 ${
            TIER_META[activeSub.tier].borderClass
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-display font-bold text-sm text-white">
                {activeSub.name[language]}
              </h4>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-xroad-cyan mt-0.5">
                <Cpu className="w-3 h-3" />
                <span>{activeSub.processName}</span>
              </div>
            </div>
            <span
              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                TIER_META[activeSub.tier].badgeClass
              }`}
            >
              {activeSub.tier}
            </span>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed">{activeSub.summary[language]}</p>

          {/* Interfaces */}
          {activeSub.interfaces.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activeSub.interfaces.map((iface) => (
                <span
                  key={iface}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-space-deep border border-space-border text-[10px] font-mono text-slate-200"
                >
                  <Plug className="w-2.5 h-2.5 text-xroad-cyan" />
                  <span>{iface}</span>
                </span>
              ))}
            </div>
          )}

          {/* Protocols */}
          <div className="flex flex-wrap gap-1">
            {activeSub.protocols.map((proto) => (
              <span
                key={proto}
                className="px-2 py-0.5 rounded bg-xroad-blue/15 border border-xroad-blue/35 text-[10px] font-mono text-xroad-cyan"
              >
                {proto}
              </span>
            ))}
          </div>

          {/* Internal links involving this sub-component */}
          {activeLinks.length > 0 && (
            <div className="pt-2 border-t border-space-border/80 space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Shield className="w-3 h-3 text-xroad-green" />
                <span>{t('encyclopedia.xrayInternalFlows')}</span>
              </div>
              {activeLinks.map((link) => {
                const fromSub = subMap[link.fromSubId];
                const toSub = subMap[link.toSubId];
                const targetId =
                  link.fromSubId === activeSub.id ? link.toSubId : link.fromSubId;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      setTierFilter('all');
                      setSelectedSubId(targetId);
                    }}
                    className="w-full text-left p-2 rounded-lg bg-space-deep/70 border border-space-border/70 hover:border-xroad-cyan/60 transition-colors space-y-0.5"
                  >
                    <div className="flex items-center gap-1 text-[10px] font-mono text-xroad-cyan">
                      <span className="truncate">{fromSub?.name[language] ?? link.fromSubId}</span>
                      <ArrowRight className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                      <span className="truncate text-xroad-green">
                        {toSub?.name[language] ?? link.toSubId}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug">
                      {link.label[language]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="text-[10px] font-mono text-slate-500 pt-1">
            {t('encyclopedia.xraySource')}: {activeSub.source}
          </div>
        </div>
      )}
    </div>
  );
}
