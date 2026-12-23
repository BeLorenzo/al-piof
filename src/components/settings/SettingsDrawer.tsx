import React, { useState } from 'react';
import { X, Palette, Sliders, LayoutGrid, RotateCcw, Scale, Smartphone } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useTranslation } from '../../i18n';
import { AppearanceSettingsTab } from './AppearanceSettingsTab';
import { DataSettingsTab } from './DataSettingsTab';
import { LayoutSettingsTab } from './LayoutSettingsTab';
import { WidgetSettingsTab } from './WidgetSettingsTab';
import type { NormalizedWeatherData } from '../../types/weather.types';

interface SettingsDrawerProps {
  weatherData?: NormalizedWeatherData;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ weatherData }) => {
  const { isSettingsOpen, setIsSettingsOpen, resetPreferences } = useAppStore();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'appearance' | 'data' | 'layout' | 'widget'>('appearance');

  useEscapeKey(isSettingsOpen, () => setIsSettingsOpen(false));

  if (!isSettingsOpen) return null;

  const isLivePreview = activeTab === 'appearance';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.settings.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsSettingsOpen(false);
      }}
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center transition-all duration-300 ${
        isLivePreview ? 'bg-black/20 backdrop-blur-none' : 'bg-black/60 backdrop-blur-sm'
      }`}
    >
      {/* Stable height across tabs so the tab bar never jumps under the thumb */}
      <div
        style={{ backgroundColor: 'var(--bg-card-solid)' }}
        className="w-full max-w-lg h-[72dvh] sm:h-[640px] max-h-[85dvh] border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div
          style={{ backgroundColor: 'var(--bg-card-solid)' }}
          className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 shrink-0"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">{t.settings.title}</h3>
              <p className="text-[10px] text-slate-400">{t.settings.subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            aria-label={t.settings.closeAria}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div
          style={{ backgroundColor: 'var(--bg-sub)' }}
          className="grid grid-cols-4 gap-1 p-2 border-b border-slate-800/80 text-[11px] shrink-0"
        >
          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'appearance'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            type="button"
          >
            <Palette className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.settings.tabs.appearance}</span>
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'data'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            type="button"
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.settings.tabs.data}</span>
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'layout'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            type="button"
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.settings.tabs.layout}</span>
          </button>
          <button
            onClick={() => setActiveTab('widget')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl font-medium transition-all ${
              activeTab === 'widget'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            type="button"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.settings.tabs.widget}</span>
          </button>
        </div>

        {/* Body Content */}
        <div
          style={{ backgroundColor: 'var(--bg-card-solid)' }}
          className="flex-1 overflow-y-auto p-4 space-y-4"
        >
          {activeTab === 'appearance' && <AppearanceSettingsTab />}
          {activeTab === 'data' && <DataSettingsTab />}
          {activeTab === 'layout' && <LayoutSettingsTab />}
          {activeTab === 'widget' && <WidgetSettingsTab weatherData={weatherData} />}
        </div>

        {/* Footer Actions */}
        <div
          style={{ backgroundColor: 'var(--bg-card-solid)' }}
          className="p-3 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0"
        >
          <button
            onClick={resetPreferences}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-slate-900"
            type="button"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.common.resetDefault}</span>
          </button>

          <button
            onClick={() => setIsSettingsOpen(false)}
            className="px-4 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-transform active:scale-95"
            type="button"
          >
            {t.common.saveAndClose}
          </button>
        </div>
      </div>
    </div>
  );
};
