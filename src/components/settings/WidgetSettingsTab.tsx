import React, { useState } from 'react';
import {
  Smartphone,
  Check,
  CloudRain,
  Wind,
  Leaf,
  Sun,
  Gauge,
  Droplets,
  Maximize2,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatTemplate, useTranslation } from '../../i18n';
import { WidgetLivePreview } from './WidgetLivePreview';
import { ToggleSwitch } from './ToggleSwitch';
import type {
  NormalizedWeatherData,
  WidgetConfig,
  WidgetTheme,
} from '../../types/weather.types';

interface WidgetSettingsTabProps {
  weatherData?: NormalizedWeatherData;
}

type WidgetToggleKey = Exclude<keyof WidgetConfig, 'theme'>;

const WIDGET_THEME_DEFS: {
  id: WidgetTheme;
  previewBg: string;
  border: string;
}[] = [
  { id: 'obsidian', previewBg: 'bg-[#0D1016]', border: 'border-[#222734]' },
  { id: 'glass', previewBg: 'bg-[#0B0E14]/90 backdrop-blur-md', border: 'border-white/20' },
  { id: 'slate_dark', previewBg: 'bg-[#0F141F]', border: 'border-[#1E2636]' },
  { id: 'oled', previewBg: 'bg-black', border: 'border-[#1E2026]' },
  { id: 'light', previewBg: 'bg-[#FAFAF9]', border: 'border-[#E2E5EA]' },
  { id: 'rose_milk', previewBg: 'bg-[#FDF2F4]', border: 'border-[#F3CBD3]' },
];

const METRIC_TOGGLE_DEFS: {
  key: WidgetToggleKey;
  icon: React.ElementType;
  iconClass: string;
}[] = [
  { key: 'showRain', icon: CloudRain, iconClass: 'text-sky-400' },
  { key: 'showWind', icon: Wind, iconClass: 'text-indigo-400' },
  { key: 'showAqi', icon: Leaf, iconClass: 'text-emerald-400' },
  { key: 'showUv', icon: Sun, iconClass: 'text-amber-400' },
  { key: 'showPressure', icon: Gauge, iconClass: 'text-purple-400' },
  { key: 'showHumidity', icon: Droplets, iconClass: 'text-cyan-400' },
];

export const WidgetSettingsTab: React.FC<WidgetSettingsTabProps> = ({ weatherData }) => {
  const { preferences, updatePreferences, selectedLocation } = useAppStore();
  const { t } = useTranslation();
  const w = t.settings.widget;
  const [previewSize, setPreviewSize] = useState<'4x1' | '4x2'>('4x1');

  const widgetConfig: WidgetConfig = preferences.widgetConfig || {
    theme: 'glass',
    showRain: true,
    showWind: true,
    showAqi: true,
    showUv: true,
    showPressure: true,
    showHumidity: true,
  };

  const handleUpdate = (partial: Partial<WidgetConfig>) => {
    updatePreferences({
      widgetConfig: {
        ...widgetConfig,
        ...partial,
      },
    });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <div className="flex items-center justify-between mb-2 gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            {formatTemplate(w.previewTitle, { size: previewSize })}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {(['4x1', '4x2'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setPreviewSize(sz)}
                className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold transition-all ${
                  previewSize === sz
                    ? 'text-sky-400 bg-sky-500/15 border-sky-500/30'
                    : 'text-slate-400 bg-slate-900 border-slate-800 hover:text-slate-300'
                }`}
              >
                {sz === '4x1' ? w.size4x1 : w.size4x2}
              </button>
            ))}
          </div>
        </div>

        <WidgetLivePreview
          selectedLocation={selectedLocation}
          widgetConfig={widgetConfig}
          previewSize={previewSize}
          weatherData={weatherData}
        />

        <p className="text-[10px] text-slate-400 mt-1.5 flex items-start gap-1">
          <Maximize2 className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />
          <span>
            {w.resizeHintPrefix}
            <strong>4x1</strong>
            {w.resizeHintMid}
            <strong>4x2</strong>
            {w.resizeHintEnd}
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300">{w.styleHeader}</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {WIDGET_THEME_DEFS.map((themeItem) => (
            <button
              key={themeItem.id}
              onClick={() => handleUpdate({ theme: themeItem.id })}
              type="button"
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                widgetConfig.theme === themeItem.id
                  ? 'border-sky-400 ring-1 ring-sky-400/40 font-bold bg-slate-800'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-4 h-4 rounded-full border shrink-0 ${themeItem.previewBg} ${themeItem.border}`} />
                <span className="truncate">{w.themes[themeItem.id]}</span>
              </div>
              {widgetConfig.theme === themeItem.id && (
                <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300">{w.chipsHeader}</div>
        <div className="space-y-1.5">
          {METRIC_TOGGLE_DEFS.map((item) => {
            const Icon = item.icon;
            const label = w.chips[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 gap-2"
              >
                <div className="flex items-center gap-2 text-xs text-slate-200 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${item.iconClass}`} />
                  <span className="truncate">{label}</span>
                </div>
                <ToggleSwitch
                  checked={widgetConfig[item.key] ?? true}
                  onChange={(checked) => handleUpdate({ [item.key]: checked })}
                  ariaLabel={label}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-xs text-slate-300 space-y-1">
        <div className="font-semibold text-sky-400 flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5" />
          {w.howToTitle}
        </div>
        <ol className="list-decimal list-inside text-[11px] text-slate-400 space-y-0.5 pt-0.5">
          <li>{w.howToStep1}</li>
          <li>{w.howToStep2}</li>
          <li>{w.howToStep3}</li>
        </ol>
      </div>
    </div>
  );
};
