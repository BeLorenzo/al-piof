import React from 'react';
import { Globe } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { CURRENT_APP_VERSION } from '../../utils/updateChecker';
import { SUPPORTED_LANGUAGES, useTranslation } from '../../i18n';
import { ToggleSwitch } from './ToggleSwitch';
import type { WindUnit } from '../../types/weather.types';

export const DataSettingsTab: React.FC = () => {
  const { preferences, updatePreferences } = useAppStore();
  const { t, lang } = useTranslation();
  const d = t.settings.data;

  const windUnits: { id: WindUnit; label: string }[] = [
    { id: 'kmh', label: d.windKmh },
    { id: 'ms', label: d.windMs },
    { id: 'knots', label: d.windKnots },
  ];

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Language Selector (7 languages matching LocalSongs) */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-2">
        <div className="flex items-start gap-2">
          <Globe className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-white">{d.languageTitle}</div>
            <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
              {d.languageDesc}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-0.5">
          {SUPPORTED_LANGUAGES.map((item) => {
            const active = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => updatePreferences({ language: item.code })}
                className={`px-2.5 py-1.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/60 text-sky-200 font-semibold'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] font-mono opacity-75 shrink-0">
                  {item.shortCode}
                </span>
                <span className="text-xs truncate">{item.nativeName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ensemble average */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-white">{d.ensembleTitle}</div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
            {d.ensembleDesc}
          </div>
        </div>
        <ToggleSwitch
          checked={preferences.useEnsembleAverageInBlend}
          onChange={(checked) => updatePreferences({ useEnsembleAverageInBlend: checked })}
          ariaLabel={d.ensembleTitle}
        />
      </div>

      {/* Round Temperatures */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-white">{d.roundTempTitle}</div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
            {d.roundTempDesc}
          </div>
        </div>
        <ToggleSwitch
          checked={preferences.roundTemperatures}
          onChange={(checked) => updatePreferences({ roundTemperatures: checked })}
          ariaLabel={d.roundTempTitle}
        />
      </div>

      {/* Wind Unit */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800">
        <div className="text-xs font-bold text-white mb-1">{d.windUnitTitle}</div>
        <div className="grid grid-cols-3 gap-1.5 mt-2">
          {windUnits.map((u) => {
            const isSelected = preferences.windUnit === u.id;
            return (
              <button
                key={u.id}
                onClick={() => updatePreferences({ windUnit: u.id })}
                className={`py-1.5 px-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                  isSelected
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                type="button"
              >
                {u.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Default From Now filter */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-white">{d.filterFromNowTitle}</div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
            {d.filterFromNowDesc}
          </div>
        </div>
        <ToggleSwitch
          checked={preferences.defaultFilterFromNow}
          onChange={(checked) => updatePreferences({ defaultFilterFromNow: checked })}
          ariaLabel={d.filterFromNowTitle}
        />
      </div>

      {/* Compact Hourly Rows */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-white">{d.compactRowsTitle}</div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
            {d.compactRowsDesc}
          </div>
        </div>
        <ToggleSwitch
          checked={preferences.compactHourlyRows}
          onChange={(checked) => updatePreferences({ compactHourlyRows: checked })}
          ariaLabel={d.compactRowsTitle}
        />
      </div>

      {/* App Version & Update Check */}
      <div className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <span>{d.appVersionTitle}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-sky-300 font-mono">
              v{CURRENT_APP_VERSION}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
            {d.appVersionDesc}
          </div>
        </div>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('alpiof:check-update', { detail: { force: true } }))}
          type="button"
          className="px-3 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 hover:bg-sky-500/30 text-xs font-semibold shrink-0 transition-colors active:scale-95"
        >
          {t.common.verify}
        </button>
      </div>
    </div>
  );
};
