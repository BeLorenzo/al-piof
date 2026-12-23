import React from 'react';
import {
  Mountain,
  Wind,
  Gauge,
  Droplets,
  Sun,
  Moon,
  CloudRain,
  History,
  FileText,
  Scale,
  Eye,
  Cloud,
  Clock,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../i18n';
import { ToggleSwitch } from './ToggleSwitch';
import type { BentoCardId } from '../../types/weather.types';

const ESSENTIAL_CARDS: BentoCardId[] = ['airQuality', 'wind', 'humidity', 'sunMoon'];
const FULL_CARDS: BentoCardId[] = [
  'visibility',
  'cloudSun',
  'airQuality',
  'pressureDew',
  'wind',
  'humidity',
  'uv',
  'sunMoon',
];

const CARD_DEFS: { id: BentoCardId; icon: React.ElementType }[] = [
  { id: 'visibility', icon: Eye },
  { id: 'cloudSun', icon: Cloud },
  { id: 'airQuality', icon: Wind },
  { id: 'pressureDew', icon: Gauge },
  { id: 'wind', icon: Wind },
  { id: 'humidity', icon: Droplets },
  { id: 'uv', icon: Sun },
  { id: 'sunMoon', icon: Moon },
  { id: 'freezingLevel', icon: Mountain },
];

export const LayoutSettingsTab: React.FC = () => {
  const { preferences, updatePreferences } = useAppStore();
  const { t } = useTranslation();
  const l = t.settings.layout;

  const toggleBentoCard = (cardId: BentoCardId) => {
    const current = preferences.visibleBentoCards;
    if (current.includes(cardId)) {
      if (current.length <= 1) return;
      updatePreferences({ visibleBentoCards: current.filter((c) => c !== cardId) });
    } else {
      updatePreferences({ visibleBentoCards: [...current, cardId] });
    }
  };

  const isEssentialPreset =
    preferences.visibleBentoCards.length <= 4 &&
    !preferences.showHistoricalAlmanac &&
    !preferences.showHourScrubber;

  return (
    <div className="space-y-4 animate-fade-in text-xs">
      {/* Quick Density Switch */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-100">{l.densityTitle}</div>
          <div className="text-[10.5px] text-slate-400 mt-0.5">
            {isEssentialPreset ? l.densityEssentialDesc : l.densityFullDesc}
          </div>
        </div>
        <div className="flex p-0.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] shrink-0">
          <button
            type="button"
            onClick={() =>
              updatePreferences({
                visibleBentoCards: ESSENTIAL_CARDS,
                showHistoricalAlmanac: false,
                showHourScrubber: false,
              })
            }
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              isEssentialPreset
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {l.essential}
          </button>
          <button
            type="button"
            onClick={() =>
              updatePreferences({
                visibleBentoCards: FULL_CARDS,
                showHistoricalAlmanac: true,
              })
            }
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              !isEssentialPreset
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {l.complete}
          </button>
        </div>
      </div>

      {/* Bento Cards Visibility */}
      <div>
        <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
          {l.bentoCardsHeader}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {CARD_DEFS.map(({ id, icon: CardIcon }) => {
            const isVisible = preferences.visibleBentoCards.includes(id);
            const label = l.cards[id];
            return (
              <div
                key={id}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                  isVisible
                    ? 'bg-slate-950/70 border-slate-700/80 text-white'
                    : 'bg-slate-950/30 border-slate-900 text-slate-500 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`p-1.5 rounded-lg shrink-0 ${
                      isVisible ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <CardIcon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold truncate">{label}</span>
                </div>
                <ToggleSwitch
                  checked={isVisible}
                  onChange={() => toggleBentoCard(id)}
                  ariaLabel={label}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Home Sections Toggle */}
      <div>
        <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
          {l.mainSectionsHeader}
        </div>
        <div className="space-y-1.5">
          <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-xs font-medium text-slate-200 truncate">
                {l.sections.textSummary}
              </span>
            </div>
            <ToggleSwitch
              checked={preferences.showTextSummary}
              onChange={(checked) => updatePreferences({ showTextSummary: checked })}
              ariaLabel={l.sections.textSummary}
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Scale className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="text-xs font-medium text-slate-200 truncate">
                {l.sections.modelComparison}
              </span>
            </div>
            <ToggleSwitch
              checked={preferences.showModelComparison}
              onChange={(checked) => updatePreferences({ showModelComparison: checked })}
              ariaLabel={l.sections.modelComparison}
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <History className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs font-medium text-slate-200 truncate">
                {l.sections.historicalAlmanac}
              </span>
            </div>
            <ToggleSwitch
              checked={preferences.showHistoricalAlmanac}
              onChange={(checked) => updatePreferences({ showHistoricalAlmanac: checked })}
              ariaLabel={l.sections.historicalAlmanac}
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-xs font-medium text-slate-200 truncate">
                {l.sections.hourScrubber}
              </span>
            </div>
            <ToggleSwitch
              checked={Boolean(preferences.showHourScrubber)}
              onChange={(checked) => updatePreferences({ showHourScrubber: checked })}
              ariaLabel={l.sections.hourScrubber}
            />
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CloudRain className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="text-xs font-medium text-slate-200 truncate">
                {l.sections.bottomRadarPreview}
              </span>
            </div>
            <ToggleSwitch
              checked={preferences.showBottomRadarPreview}
              onChange={(checked) => updatePreferences({ showBottomRadarPreview: checked })}
              ariaLabel={l.sections.bottomRadarPreview}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
