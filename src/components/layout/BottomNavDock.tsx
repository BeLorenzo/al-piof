import React from 'react';
import { ListFilter, LineChart, Radar, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { scrollToViewSection } from '../../utils/scrollUtils';
import { useTranslation } from '../../i18n';

export const BottomNavDock: React.FC = () => {
  const { viewMode, setViewMode, isSettingsOpen, setIsSettingsOpen } = useAppStore();
  const { t } = useTranslation();

  const handleNavClick = (mode: 'hourly' | 'chart' | 'radar') => {
    setViewMode(mode);
    scrollToViewSection();
  };

  const navClass = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${
      active
        ? 'bg-sky-500/15 text-sky-400 border-sky-400/35 font-semibold'
        : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
    }`;

  return (
    <nav
      aria-label={t.nav.ariaLabel}
      className="fixed left-1/2 -translate-x-1/2 z-40 px-1.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-xl border border-slate-800/80 shadow-2xl flex items-center gap-0.5 max-w-[calc(100vw-1rem)]"
      style={{ bottom: 'max(1rem, calc(0.5rem + env(safe-area-inset-bottom, 0px)))' }}
    >
      <button onClick={() => handleNavClick('hourly')} className={navClass(viewMode === 'hourly')} type="button">
        <ListFilter className="w-3.5 h-3.5 shrink-0" />
        <span>{t.nav.hourly}</span>
      </button>

      <button onClick={() => handleNavClick('chart')} className={navClass(viewMode === 'chart')} type="button">
        <LineChart className="w-3.5 h-3.5 shrink-0" />
        <span>{t.nav.chart}</span>
      </button>

      <button onClick={() => handleNavClick('radar')} className={navClass(viewMode === 'radar')} type="button">
        <Radar className="w-3.5 h-3.5 shrink-0" />
        <span>{t.nav.radar}</span>
      </button>

      <div className="w-px h-4 bg-slate-800 mx-1 shrink-0" />

      <button
        onClick={() => setIsSettingsOpen(true)}
        className={navClass(isSettingsOpen)}
        type="button"
        title={t.nav.styleTitle}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
        <span>{t.nav.style}</span>
      </button>
    </nav>
  );
};
