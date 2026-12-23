import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, Pipette } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { THEME_PALETTES } from '../../utils/themePalettes';
import { preloadAllOptionalFonts } from '../../utils/fontLoader';
import { useTranslation } from '../../i18n';
import type { AppTheme, AppFont, SurfaceStyle, AccentColor } from '../../types/weather.types';

type CollectionId = 'obsidian' | 'swiss' | 'atmospheric' | 'oled' | 'rose';
type ThemeId = Exclude<AppTheme, 'custom' | 'slate' | 'swiss'>;
type FontId = Exclude<AppFont, 'system'>;
type AccentId = Exclude<AccentColor, 'custom'>;

interface CollectionPreset {
  id: CollectionId;
  theme: ThemeId;
  accentColor: AccentId;
  font: FontId;
  surfaceStyle: SurfaceStyle;
}

const COLLECTIONS: CollectionPreset[] = [
  { id: 'obsidian', theme: 'obsidian', accentColor: 'sky', font: 'technical', surfaceStyle: 'glass' },
  { id: 'swiss', theme: 'warm_paper', accentColor: 'sky', font: 'serif', surfaceStyle: 'flat' },
  { id: 'atmospheric', theme: 'dynamic', accentColor: 'sky', font: 'technical', surfaceStyle: 'glass' },
  { id: 'oled', theme: 'oled', accentColor: 'sky', font: 'technical', surfaceStyle: 'flat' },
  { id: 'rose', theme: 'rose_milk', accentColor: 'rose', font: 'rounded', surfaceStyle: 'glass' },
];

const THEME_IDS: ThemeId[] = [
  'obsidian', 'dynamic', 'light', 'warm_paper', 'rose_milk', 'cyberpink', 'forest', 'ocean', 'oled',
];

const QUICK_CUSTOM_BGS = [
  '#fce7f3', '#ede9fe', '#d1fae5', '#ffedd5', '#fef3c7', '#1e1b4b', '#3b0718', '#111827',
];

const ACCENTS: { id: AccentId; hex: string }[] = [
  { id: 'sky', hex: '#38bdf8' },
  { id: 'pink', hex: '#f43f5e' },
  { id: 'emerald', hex: '#10b981' },
  { id: 'amber', hex: '#f59e0b' },
  { id: 'violet', hex: '#a855f7' },
  { id: 'rose', hex: '#e11d48' },
];

const FONTS: { id: FontId; sample: string; family: string }[] = [
  { id: 'technical', sample: '18.4°C', family: '"Space Grotesk", sans-serif' },
  { id: 'mono', sample: '18.4°C', family: '"JetBrains Mono", monospace' },
  { id: 'serif', sample: '18.4°C', family: '"Playfair Display", serif' },
  { id: 'rounded', sample: '18.4°C', family: '"Quicksand", sans-serif' },
  { id: 'editorial', sample: '18.4°C', family: '"Plus Jakarta Sans", sans-serif' },
];

const SURFACES: SurfaceStyle[] = ['glass', 'flat', 'contrast'];

export const AppearanceSettingsTab: React.FC = () => {
  const { preferences, updatePreferences } = useAppStore();
  const { t } = useTranslation();
  const a = t.settings.appearance;
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    preloadAllOptionalFonts();
  }, []);

  const isCollectionActive = (c: CollectionPreset) =>
    preferences.theme === c.theme &&
    preferences.accentColor === c.accentColor &&
    preferences.font === c.font &&
    preferences.surfaceStyle === c.surfaceStyle;

  return (
    <div className="space-y-4 animate-fade-in text-xs">
      {/* Level 1: Curated 1-tap collections */}
      <div>
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          {a.collectionsHeader}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {COLLECTIONS.map((c) => {
            const p = THEME_PALETTES[c.theme];
            const active = isCollectionActive(c);
            const meta = a.collections[c.id];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() =>
                  updatePreferences({
                    theme: c.theme,
                    accentColor: c.accentColor,
                    font: c.font,
                    surfaceStyle: c.surfaceStyle,
                  })
                }
                style={{ background: p.bgApp, color: p.neutral[100] }}
                className={`p-2.5 rounded-2xl text-left border transition-all ${
                  active
                    ? 'border-sky-400 ring-1 ring-sky-400/50'
                    : 'border-slate-700/60 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: p.neutral[950] }} />
                    <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: p.neutral[100] }} />
                  </span>
                  {active && <Check className="w-3.5 h-3.5" />}
                </div>
                <div className="text-xs font-semibold leading-tight truncate">{meta.label}</div>
                <div className="text-[10px] opacity-75 truncate mt-0.5">{meta.note}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Level 2: Full manual customization accordion */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div>
            <div className="text-xs font-semibold text-slate-200">{a.advancedTitle}</div>
            <div className="text-[10px] text-slate-400">{a.advancedSubtitle}</div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              showAdvanced ? 'rotate-180 text-sky-400' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800/70 space-y-4">
            {/* Background & Theme */}
            <div>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-wider">
                  {a.bgAndTheme}
                </span>
                <label className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-medium cursor-pointer">
                  <Pipette className="w-3 h-3 text-sky-400" />
                  <span>{a.customColor}</span>
                  <input
                    type="color"
                    value={preferences.customBgColor || '#fce7f3'}
                    onChange={(e) => updatePreferences({ theme: 'custom', customBgColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex items-center gap-1.5 mb-2 overflow-x-auto no-scrollbar py-0.5">
                {QUICK_CUSTOM_BGS.map((hex) => {
                  const active = preferences.theme === 'custom' && preferences.customBgColor?.toLowerCase() === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updatePreferences({ theme: 'custom', customBgColor: hex })}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-full shrink-0 border transition-transform ${
                        active ? 'scale-110 ring-2 ring-sky-400 border-white' : 'border-slate-600/60'
                      }`}
                      title={hex}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {THEME_IDS.map((id) => {
                  const p = THEME_PALETTES[id];
                  const isSelected = preferences.theme === id;
                  return (
                    <button
                      key={id}
                      onClick={() => updatePreferences({ theme: id })}
                      style={{ background: p.bgApp, color: p.neutral[100] }}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        isSelected ? 'ring-1 ring-sky-400 border-sky-400' : 'border-slate-700/60 opacity-90'
                      }`}
                      type="button"
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold">
                        <span className="truncate">{a.themes[id]}</span>
                        {isSelected && <Check className="w-3 h-3 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Color */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-wider">
                  {a.accentColor}
                </span>
                <label className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-medium cursor-pointer">
                  <Pipette className="w-3 h-3 text-sky-400" />
                  <span>{a.customColor}</span>
                  <input
                    type="color"
                    value={preferences.customAccentColor || '#f43f5e'}
                    onChange={(e) => updatePreferences({ accentColor: 'custom', customAccentColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ACCENTS.map((item) => {
                  const isSelected = preferences.accentColor === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => updatePreferences({ accentColor: item.id })}
                      className={`p-2 rounded-xl border flex items-center justify-between transition-all ${
                        isSelected ? 'border-sky-400 bg-slate-800/80' : 'border-slate-800 bg-slate-950/50'
                      }`}
                      type="button"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span style={{ backgroundColor: item.hex }} className="w-3 h-3 rounded-full shrink-0" />
                        <span className="text-[10.5px] font-medium text-slate-100 truncate">
                          {a.accents[item.id]}
                        </span>
                      </div>
                      {isSelected && <Check className="w-3 h-3 text-sky-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font */}
            <div>
              <span className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                {a.font}
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {FONTS.map((f) => {
                  const isSelected = preferences.font === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => updatePreferences({ font: f.id })}
                      style={{ fontFamily: f.family }}
                      className={`p-2 rounded-xl text-center border transition-all ${
                        isSelected ? 'border-sky-400 bg-sky-500/15' : 'border-slate-800 bg-slate-950/50'
                      }`}
                      type="button"
                    >
                      <div className="text-sm font-bold text-slate-100 leading-tight">{f.sample}</div>
                      <div className="text-[9.5px] text-slate-400 truncate mt-0.5">
                        {a.fonts[f.id]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Surface style */}
            <div>
              <span className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                {a.surfaceStyle}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SURFACES.map((s) => {
                  const isSelected = preferences.surfaceStyle === s;
                  return (
                    <button
                      key={s}
                      onClick={() => updatePreferences({ surfaceStyle: s })}
                      className={`p-2 rounded-xl text-center border text-[11px] font-medium transition-all ${
                        isSelected
                          ? 'bg-sky-500/15 text-sky-300 border-sky-400/50'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400'
                      }`}
                      type="button"
                    >
                      {a.surfaces[s]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
