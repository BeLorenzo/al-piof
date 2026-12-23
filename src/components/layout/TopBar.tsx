import React, { useState, useEffect } from 'react';
import {
  Star,
  Navigation,
  Loader2,
  ChevronDown,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useAppStore } from '../../store/useAppStore';
import { useGeolocation } from '../../hooks/useGeolocation';
import { formatTemplate, useTranslation } from '../../i18n';
import type { WeatherModel, Location } from '../../types/weather.types';

interface TopBarProps {
  onOpenSearch: () => void;
  updatedAt?: string;
  isFetching: boolean;
  onRefresh: () => void;
}

const MODELS: { id: WeatherModel; label: string }[] = [
  { id: 'best_match', label: 'Blend' },
  { id: 'meteoswiss_icon_ch2', label: 'MeteoSwiss' },
  { id: 'ecmwf_ifs025', label: 'ECMWF' },
  { id: 'icon_d2', label: 'ICON-D2' },
];

export const TopBar: React.FC<TopBarProps> = ({
  onOpenSearch,
  updatedAt,
  isFetching,
  onRefresh,
}) => {
  const {
    selectedLocation,
    favorites,
    selectedModel,
    setSelectedLocation,
    setSelectedModel,
    toggleFavorite,
    isFavorite,
  } = useAppStore();

  const { t } = useTranslation();
  const { getCurrentLocation, isLoading: isGpsLoading } = useGeolocation();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isFav = isFavorite(selectedLocation.id);
  const isGpsActive = Boolean(selectedLocation.isCurrentLocation);

  let formattedTime = '--:--';
  if (updatedAt) {
    try {
      formattedTime = format(parseISO(updatedAt), 'HH:mm');
    } catch {
      formattedTime = updatedAt;
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60">
      {!isOnline && (
        <div className="bg-amber-950/80 border-b border-amber-800/70 px-4 py-1 text-[11px] text-amber-200 flex items-center justify-center gap-1.5">
          <WifiOff className="w-3 h-3 text-amber-400 shrink-0" />
          <span>{t.common.offlineCached}</span>
        </div>
      )}

      {/* Single clean editorial header row (elevation moved to Hero eyebrow for wider city names) */}
      <div className="px-4 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2">
        <button
          onClick={onOpenSearch}
          type="button"
          aria-label={t.topBar.searchLocationAria}
          className="flex items-center gap-1 min-w-0 flex-1 text-left group"
        >
          <span className="text-base font-semibold text-slate-100 tracking-tight truncate group-hover:text-sky-300 transition-colors">
            {selectedLocation.name}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0 group-hover:text-slate-300 transition-colors" />
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => toggleFavorite(selectedLocation)}
            title={isFav ? t.topBar.removeFavorite : t.topBar.addFavorite}
            aria-label={isFav ? t.topBar.removeFavorite : t.topBar.addFavorite}
            className="p-1.5 rounded-full hover:bg-slate-900 text-slate-500 hover:text-slate-200 transition-colors"
            type="button"
          >
            <Star
              className={`w-3.5 h-3.5 ${
                isFav ? 'text-amber-400 fill-amber-400' : ''
              }`}
            />
          </button>

          <button
            onClick={() => getCurrentLocation()}
            disabled={isGpsLoading}
            title={isGpsActive ? t.topBar.gpsActive : t.topBar.useGps}
            aria-label={isGpsActive ? t.topBar.gpsActive : t.topBar.useGps}
            type="button"
            className={`p-1.5 rounded-full transition-colors disabled:opacity-50 ${
              isGpsActive
                ? 'bg-sky-500/15 text-sky-400'
                : 'text-slate-500 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            {isGpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
          </button>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as WeatherModel)}
            aria-label={t.topBar.modelAria}
            className="text-[11px] font-medium bg-slate-900/45 border border-slate-800/60 hover:border-slate-700/80 text-slate-300 rounded-full px-2 py-1 ml-0.5 outline-none focus:border-sky-500/60 cursor-pointer transition-colors"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id} className="bg-slate-900 text-slate-200">
                {m.label}
              </option>
            ))}
          </select>

          <button
            onClick={onRefresh}
            disabled={isFetching}
            type="button"
            title={t.topBar.refreshForecast}
            aria-label={formatTemplate(t.topBar.updatedAtAria, { time: formattedTime })}
            className="flex items-center gap-1 px-1.5 py-1 rounded-full text-[11px] text-slate-500 hover:text-slate-200 hover:bg-slate-900 disabled:opacity-60 transition-colors num-tabular"
          >
            <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin text-sky-400' : ''}`} />
            <span className="hidden min-[360px]:inline">{formattedTime}</span>
          </button>
        </div>
      </div>

      {/* Ultra-slim favorites strip */}
      {favorites.length > 0 && (
        <div className="px-4 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {favorites.map((fav: Location) => {
            const active = fav.id === selectedLocation.id;
            return (
              <button
                key={fav.id}
                onClick={() => setSelectedLocation({ ...fav, isCurrentLocation: false })}
                type="button"
                className={`shrink-0 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                  active
                    ? 'bg-slate-900 border-sky-400/45 text-slate-100 font-medium'
                    : 'bg-transparent border-slate-800/70 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {fav.name}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
