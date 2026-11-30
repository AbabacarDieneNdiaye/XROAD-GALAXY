import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, KeyRound, Lock, CheckCircle2, FileBadge2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { XROAD_NODES } from '@/data/topology';
import type { SecurityLayer } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';

const LAYERS: SecurityLayer[] = ['all', 'mtls', 'trust', 'acl', 'governance'];

export function SecurityPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const securityLayer = useGalaxyStore((s) => s.securityLayer);
  const setSecurityLayer = useGalaxyStore((s) => s.setSecurityLayer);
  const selectedCertificateId = useGalaxyStore((s) => s.selectedCertificateId);
  const selectCertificate = useGalaxyStore((s) => s.selectCertificate);
  const selectNode = useGalaxyStore((s) => s.selectNode);

  const allCertificates = useMemo(() => {
    return XROAD_NODES.flatMap((node) =>
      node.certificates.map((cert) => ({
        cert,
        node,
      }))
    );
  }, []);

  const activeEntry =
    allCertificates.find((e) => e.cert.id === selectedCertificateId) ?? allCertificates[0];

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[380px] xl:w-[420px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80">
        <div className="flex items-center gap-2 text-xroad-green">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="font-display font-bold text-base text-white">{t('securityView.title')}</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">{t('securityView.subtitle')}</p>

        {/* Layer filters */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {LAYERS.map((layer) => {
            const active = securityLayer === layer;
            return (
              <button
                key={layer}
                type="button"
                onClick={() => setSecurityLayer(layer)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  active
                    ? 'bg-xroad-green/20 border-xroad-green text-xroad-green shadow-glow-green'
                    : 'bg-space-deep/70 border-space-border text-slate-300 hover:border-slate-500'
                }`}
              >
                {t(`securityView.layers.${layer}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {/* Selected X.509 Certificate Inspector */}
        {activeEntry && (
          <div className="rounded-xl p-4 bg-space-black/80 border border-xroad-green/45 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileBadge2 className="w-4 h-4 text-xroad-green" />
                <span className="text-xs font-mono uppercase tracking-wider text-xroad-green">
                  {t('securityView.inspectorTitle')}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-xroad-green/20 text-xroad-green border border-xroad-green/40">
                {activeEntry.cert.usage}
              </span>
            </div>

            <div>
              <div className="font-display font-semibold text-sm text-white">
                {activeEntry.cert.label}
              </div>
              <button
                type="button"
                onClick={() => selectNode(activeEntry.node.id)}
                className="text-xs text-xroad-cyan hover:underline mt-0.5"
              >
                {activeEntry.node.name[language]} ({activeEntry.node.code})
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {activeEntry.cert.roleDescription[language]}
            </p>

            <div className="grid grid-cols-1 gap-2 pt-2 border-t border-space-border/80 text-[11px] font-mono">
              <div>
                <span className="text-slate-500">{t('securityView.subject')}: </span>
                <span className="text-slate-200 break-all">{activeEntry.cert.subject}</span>
              </div>
              <div>
                <span className="text-slate-500">{t('securityView.issuer')}: </span>
                <span className="text-slate-200 break-all">{activeEntry.cert.issuer}</span>
              </div>
              <div className="flex justify-between gap-2">
                <div>
                  <span className="text-slate-500">{t('securityView.algorithm')}: </span>
                  <span className="text-xroad-cyan">{activeEntry.cert.algorithm}</span>
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <div>
                  <span className="text-slate-500">{t('securityView.validity')}: </span>
                  <span className="text-slate-200">
                    {activeEntry.cert.validFrom} → {activeEntry.cert.validTo}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="truncate">
                  <span className="text-slate-500">{t('securityView.serial')}: </span>
                  <span className="text-slate-300">{activeEntry.cert.serialNumber}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-xroad-green/15 text-xroad-green text-[10px] font-bold shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  OCSP {activeEntry.cert.ocspStatus}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* List of all ecosystem certificates */}
        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-xroad-cyan" />
            <span>{t('securityView.allCertsTitle')}</span>
          </h3>
          <div className="space-y-1.5">
            {allCertificates.map(({ cert, node }) => {
              const isSelected = activeEntry?.cert.id === cert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => {
                    selectCertificate(cert.id);
                    selectNode(node.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-xroad-green/15 border-xroad-green/70 text-white'
                      : 'bg-space-deep/60 border-space-border/80 hover:border-xroad-cyan/50 text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-display font-semibold truncate flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-xroad-green shrink-0" />
                      <span>{cert.label}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {node.name[language]}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-space-black/80 border border-space-border text-xroad-cyan shrink-0">
                    {cert.usage}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
