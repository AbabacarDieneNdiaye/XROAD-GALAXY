import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { XRoadNodeCategory } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { getMergedTopology, useBuilderStore } from '@/store/useBuilderStore';

const CATEGORY_ORDER: XRoadNodeCategory[] = [
  'governance',
  'trust',
  'security-server',
  'organization',
  'information-system',
];

export function ComponentsIndexDrawer() {
  const { t } = useTranslation();
  const indexOpen = useGalaxyStore((s) => s.indexOpen);
  const setIndexOpen = useGalaxyStore((s) => s.setIndexOpen);
  const selectedNodeId = useGalaxyStore((s) => s.selectedNodeId);
  const selectNode = useGalaxyStore((s) => s.selectNode);
  const language = useGalaxyStore((s) => s.language);
  const setMode = useGalaxyStore((s) => s.setMode);
  const mode = useGalaxyStore((s) => s.mode);
  const customNodes = useBuilderStore((s) => s.customNodes);
  const customConnections = useBuilderStore((s) => s.customConnections);
  const federationEnabled = useBuilderStore((s) => s.federationEnabled);

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K / Cmd+K to toggle quick component index
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIndexOpen(!indexOpen);
      } else if (e.key === 'Escape' && indexOpen) {
        setIndexOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [indexOpen, setIndexOpen]);

  useEffect(() => {
    if (indexOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [indexOpen]);

  const grouped = useMemo(() => {
    const { nodes: allNodes } = getMergedTopology(
      customNodes,
      customConnections,
      federationEnabled
    );
    const q = query.trim().toLowerCase();
    const filtered = allNodes.filter((node) => {
      if (!q) return true;
      return (
        node.name[language].toLowerCase().includes(q) ||
        node.code.toLowerCase().includes(q) ||
        node.shortRole[language].toLowerCase().includes(q) ||
        (node.xroadIdentifier?.toLowerCase().includes(q) ?? false)
      );
    });

    return CATEGORY_ORDER.map((category) => ({
      category,
      nodes: filtered.filter((n) => n.category === category),
    })).filter((group) => group.nodes.length > 0);
  }, [query, language, customNodes, customConnections, federationEnabled]);

  return (
    <AnimatePresence>
      {indexOpen && (
        <motion.aside
          initial={{ x: -320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -320, opacity: 0 }}
          transition={{ duration: 0.22 }}
          aria-label={t('hud.componentsIndex')}
          className="fixed top-20 left-4 bottom-20 z-30 w-80 hud-panel rounded-2xl flex flex-col overflow-hidden"
        >
          <div className="p-3.5 border-b border-space-border/80 flex items-center gap-2">
            <Search className="w-4 h-4 text-xroad-cyan shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('hud.searchPlaceholder')}
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
            {grouped.map(({ category, nodes }) => (
              <div key={category}>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                  {t(`categories.${category}`)}
                </div>
                <div className="space-y-1">
                  {nodes.map((node) => {
                    const active = selectedNodeId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          selectNode(node.id);
                          if (mode === 'quiz') setMode('explore');
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-xl border transition-all flex items-start gap-2.5 ${
                          active
                            ? 'bg-xroad-blue/20 border-xroad-cyan/70 text-white'
                            : 'bg-space-deep/40 border-transparent hover:border-space-border hover:bg-white/5 text-slate-200'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: node.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] text-xroad-cyan">{node.code}</span>
                            <span className="font-display text-xs font-semibold truncate">
                              {node.name[language]}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                            {node.shortRole[language]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
