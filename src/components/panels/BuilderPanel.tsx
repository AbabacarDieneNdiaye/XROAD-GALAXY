import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Blocks,
  Plus,
  Trash2,
  Globe2,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import {
  getMergedTopology,
  useBuilderStore,
  type BuilderNodeKind,
} from '@/store/useBuilderStore';

export function BuilderPanel() {
  const { t } = useTranslation();
  const language = useGalaxyStore((s) => s.language);
  const selectNode = useGalaxyStore((s) => s.selectNode);
  const setCameraPreset = useGalaxyStore((s) => s.setCameraPreset);

  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);
  const addCustomNode = useBuilderStore((s) => s.addCustomNode);
  const removeCustomNode = useBuilderStore((s) => s.removeCustomNode);
  const toggleFederation = useBuilderStore((s) => s.toggleFederation);
  const resetBuilder = useBuilderStore((s) => s.resetBuilder);
  const exportTopologyJson = useBuilderStore((s) => s.exportTopologyJson);
  const importTopologyJson = useBuilderStore((s) => s.importTopologyJson);

  const [kind, setKind] = useState<BuilderNodeKind>('security-server');
  const [code, setCode] = useState('SS-B1');
  const [name, setName] = useState('Bank Security Server');
  const [targetNodeId, setTargetNodeId] = useState('central-server');
  const [jsonBuffer, setJsonBuffer] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const { nodes: allNodes } = getMergedTopology(
    customNodes,
    customConnections,
    federationEnabled
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addCustomNode({ kind, code, name, targetNodeId });
    selectNode(created.id);
    setCode(kind === 'security-server' ? `SS-${customNodes.length + 2}` : `SUB-${customNodes.length + 2}`);
    setName('');
  };

  const handleExport = () => {
    const json = exportTopologyJson();
    setJsonBuffer(json);
    setImportFeedback(null);
  };

  const handleImport = () => {
    const res = importTopologyJson(jsonBuffer);
    if (res.ok) {
      setImportFeedback({ ok: true, msg: t('builder.importSuccess') });
    } else {
      setImportFeedback({ ok: false, msg: res.error ?? 'Invalid JSON' });
    }
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed top-20 right-4 bottom-4 z-20 w-[calc(100vw-2rem)] sm:w-[410px] xl:w-[450px] hud-panel rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-space-border/80 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Blocks className="w-5 h-5 text-xroad-cyan" />
            <h2 className="font-display font-bold text-base text-white">{t('builder.title')}</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t('builder.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetBuilder();
            setCameraPreset('global');
          }}
          className="p-2 rounded-lg bg-space-deep border border-space-border text-slate-400 hover:text-white"
          title={t('builder.resetBtn')}
          aria-label={t('builder.resetBtn')}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {/* Multi-Instance Federation Card */}
        <div
          className={`p-3.5 rounded-xl border transition-all space-y-2 ${
            federationEnabled
              ? 'bg-xroad-purple/18 border-xroad-purple shadow-glow-purple'
              : 'bg-space-deep/70 border-space-border'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-xroad-purple" />
              <span className="font-display font-semibold text-xs text-white">
                {t('builder.federationTitle')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleFederation();
                setCameraPreset('global');
              }}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                federationEnabled
                  ? 'bg-xroad-green/20 border-xroad-green text-xroad-green'
                  : 'bg-xroad-purple/20 border-xroad-purple text-xroad-purple hover:bg-xroad-purple/30'
              }`}
            >
              {federationEnabled ? t('builder.federationActive') : t('builder.federationOff')}
            </button>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            {t('builder.federationDesc')}
          </p>
        </div>

        {/* Add Custom Component Form */}
        <form
          onSubmit={handleAdd}
          className="p-3.5 rounded-xl bg-space-deep/75 border border-space-border space-y-2.5"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan">
            {t('builder.addNodeTitle')}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="builder-kind" className="block text-[10px] text-slate-400 mb-1">
                {t('builder.nodeKind')}
              </label>
              <select
                id="builder-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as BuilderNodeKind)}
                className="w-full rounded-lg bg-space-black/80 border border-space-border px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-xroad-cyan"
              >
                <option value="security-server">{t('builder.kindSecurityServer')}</option>
                <option value="member">{t('builder.kindMember')}</option>
                <option value="subsystem">{t('builder.kindSubsystem')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="builder-code" className="block text-[10px] text-slate-400 mb-1">
                {t('builder.nodeCode')}
              </label>
              <input
                id="builder-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-lg bg-space-black/80 border border-space-border px-2.5 py-1.5 text-xs font-mono text-xroad-cyan focus:outline-none focus:border-xroad-cyan"
              />
            </div>
          </div>

          <div>
            <label htmlFor="builder-name" className="block text-[10px] text-slate-400 mb-1">
              {t('builder.nodeName')}
            </label>
            <input
              id="builder-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('builder.nodeNamePlaceholder')}
              className="w-full rounded-lg bg-space-black/80 border border-space-border px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-xroad-cyan"
            />
          </div>

          <div>
            <label htmlFor="builder-target" className="block text-[10px] text-slate-400 mb-1">
              {t('builder.connectTo')}
            </label>
            <select
              id="builder-target"
              value={targetNodeId}
              onChange={(e) => setTargetNodeId(e.target.value)}
              className="w-full rounded-lg bg-space-black/80 border border-space-border px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-xroad-cyan"
            >
              {allNodes.map((n) => (
                <option key={n.id} value={n.id} className="bg-space-deep text-white">
                  [{n.code}] {n.name[language]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-xroad-blue hover:bg-xroad-blue/90 text-white font-display font-semibold text-xs flex items-center justify-center gap-1.5 shadow-glow-blue transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('builder.addButton')}</span>
          </button>
        </form>

        {/* Custom Nodes List */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            {t('builder.customNodesList', { count: customNodes.length })}
          </div>
          {customNodes.length === 0 ? (
            <p className="text-xs text-slate-400 italic">{t('builder.noCustomNodes')}</p>
          ) : (
            <div className="space-y-1.5">
              {customNodes.map((node) => (
                <div
                  key={node.id}
                  className="p-2.5 rounded-xl bg-space-deep/70 border border-space-border flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => selectNode(node.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-xroad-cyan">{node.code}</span>
                      <span className="text-xs font-display font-semibold text-white truncate">
                        {node.name[language]}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {node.xroadIdentifier}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCustomNode(node.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-xroad-red hover:bg-xroad-red/10 transition-colors"
                    aria-label={`Remove ${node.code}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* JSON Import / Export */}
        <div className="p-3.5 rounded-xl bg-space-black/80 border border-space-border space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-xroad-cyan">
            {t('builder.importExportTitle')}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 py-1.5 px-2.5 rounded-lg bg-space-deep border border-space-border hover:border-xroad-cyan text-xs text-slate-200 flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-xroad-cyan" />
              <span>{t('builder.exportBtn')}</span>
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={!jsonBuffer.trim()}
              className="flex-1 py-1.5 px-2.5 rounded-lg bg-space-deep border border-space-border hover:border-xroad-green text-xs text-slate-200 disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-xroad-green" />
              <span>{t('builder.importBtn')}</span>
            </button>
          </div>
          <textarea
            rows={4}
            value={jsonBuffer}
            onChange={(e) => setJsonBuffer(e.target.value)}
            placeholder='{ "schemaVersion": "3.0", ... }'
            className="w-full rounded-lg bg-space-deep/80 border border-space-border p-2 text-[10px] font-mono text-xroad-cyan focus:outline-none focus:border-xroad-cyan"
          />
          {importFeedback && (
            <div
              className={`flex items-center gap-1.5 text-xs ${
                importFeedback.ok ? 'text-xroad-green' : 'text-xroad-red'
              }`}
            >
              {importFeedback.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">{importFeedback.msg}</span>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
