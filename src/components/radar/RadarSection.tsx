import React from 'react';
import { Maximize2 } from 'lucide-react';
import { WindyRadarEmbed } from './WindyRadarEmbed';
import { useTranslation } from '../../i18n';
import type { Location } from '../../types/weather.types';

interface RadarSectionProps {
  location: Location;
  isPreview?: boolean;
  onExpand?: () => void;
}

export const RadarSection: React.FC<RadarSectionProps> = ({
  location,
  isPreview = false,
  onExpand,
}) => {
  const { t } = useTranslation();

  return (
    <div className={`w-full ${isPreview ? 'p-4' : 'px-4 pt-3 pb-1'} space-y-2.5`}>
      {/* Hairline Obsidian Header */}
      <div className="px-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {t.radar.title}
          </span>
          {isPreview && (
            <span className="text-[10px] text-slate-500">{t.common.preview}</span>
          )}
        </div>
        <div className="text-[11px] text-slate-500 mt-0.5">{t.radar.subtitle}</div>
      </div>

      {/* Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800/75 bg-slate-950 card-surface">
        <div className={isPreview ? 'pointer-events-none' : ''}>
          <WindyRadarEmbed
            location={location}
            heightClass={isPreview ? 'h-[240px]' : 'h-[500px]'}
            defaultLayer="rain"
          />
        </div>

        {isPreview && onExpand && (
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex items-end justify-center p-4">
            <button
              onClick={onExpand}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-transform active:scale-95"
              type="button"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{t.radar.expandFullscreen}</span>
            </button>
          </div>
        )}
      </div>

      {/* Minimal Hairline Intensity Legend */}
      {!isPreview && (
        <div className="px-3.5 py-2 rounded-2xl bg-slate-900/55 border border-slate-800/75 text-[11px] text-slate-400 flex items-center justify-between gap-2 flex-wrap card-surface">
          <span className="text-slate-500 font-medium">{t.radar.intensityScale}</span>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>{t.radar.intensityLight}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
              <span>{t.radar.intensityModerate}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              <span>{t.radar.intensityHeavy}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span>{t.radar.intensityStorm}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
