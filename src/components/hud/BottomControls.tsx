import { Camera, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CameraPreset } from '@/types/xroad';
import { useGalaxyStore } from '@/store/useGalaxyStore';

const PRESETS: CameraPreset[] = ['global', 'governance', 'trust', 'client', 'provider'];

const LEGEND_ITEMS = [
  { color: '#6A3CFF', key: 'governance' },
  { color: '#9B51E0', key: 'trust' },
  { color: '#0066FF', key: 'security-server' },
  { color: '#00C8FF', key: 'organization' },
  { color: '#00D26A', key: 'information-system' },
] as const;

export function BottomControls() {
  const { t } = useTranslation();
  const mode = useGalaxyStore((s) => s.mode);
  const cameraPreset = useGalaxyStore((s) => s.cameraPreset);
  const setCameraPreset = useGalaxyStore((s) => s.setCameraPreset);

  if (mode === 'quiz') return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-20 pointer-events-none flex flex-wrap items-end justify-between gap-3">
      {/* Camera Presets */}
      <div className="pointer-events-auto hud-panel rounded-xl px-2.5 py-2 flex flex-wrap items-center gap-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-slate-400 px-1.5">
          <Camera className="w-3.5 h-3.5 text-xroad-cyan" />
          <span className="hidden sm:inline">{t('camera.label')}</span>
        </span>
        {PRESETS.map((preset) => {
          const active = cameraPreset === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => setCameraPreset(preset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                active
                  ? 'bg-xroad-blue/25 text-xroad-cyan border border-xroad-cyan/50'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {t(`camera.${preset}`)}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setCameraPreset('global')}
          className="p-1.5 rounded-lg text-slate-400 hover:text-xroad-cyan hover:bg-white/5 transition-colors"
          title={t('camera.reset')}
          aria-label={t('camera.reset')}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Legend & Hint */}
      <div className="hidden lg:flex flex-col items-end gap-1.5 mr-[400px] xl:mr-[430px]">
        <div className="pointer-events-auto hud-pill rounded-xl px-3 py-1.5 flex items-center gap-3 text-[11px] text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <span key={item.key} className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{t(`categories.${item.key}`)}</span>
            </span>
          ))}
        </div>
        <div className="text-[11px] text-slate-500 px-1">{t('hud.dragHint')}</div>
      </div>
    </div>
  );
}
