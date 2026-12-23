import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, Star, Navigation, Loader2 } from 'lucide-react';
import { searchLocations } from '../../api/geocodingApi';
import { useAppStore } from '../../store/useAppStore';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { formatTemplate, useTranslation } from '../../i18n';
import type { Location } from '../../types/weather.types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return <SearchModalContent onClose={onClose} />;
};

const SearchModalContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const { setSelectedLocation, favorites, toggleFavorite } = useAppStore();
  const { getCurrentLocation, isLoading: isGpsLoading } = useGeolocation();
  const { t, lang } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  useEscapeKey(true, onClose);

  useEffect(() => {
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const data = await searchLocations(trimmed, controller.signal, lang);
        if (!cancelled) {
          setResults(data);
        }
      } catch (err: unknown) {
        if (!cancelled && !(err instanceof DOMException && err.name === 'AbortError')) {
          setSearchError(t.search.searchError);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, lang, t.search.searchError]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    if (nextQuery.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      setSearchError(null);
    }
  };

  const handleSelect = (loc: Location) => {
    setSelectedLocation({ ...loc, isCurrentLocation: false });
    onClose();
  };

  const handleGps = async () => {
    const loc = await getCurrentLocation();
    if (loc) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.search.ariaLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden mt-6 flex flex-col max-h-[85vh]">
        <div className="flex items-center gap-2 p-3 border-b border-slate-800 bg-slate-900/90">
          <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="flex-1 bg-transparent text-base text-slate-100 placeholder-slate-500 outline-none"
          />
          {query && (
            <button
              onClick={() => handleQueryChange('')}
              aria-label={t.search.clearSearch}
              className="p-1 text-slate-400 hover:text-slate-200"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs text-sky-400 hover:text-sky-300 font-medium px-2 py-1"
            type="button"
          >
            {t.common.close}
          </button>
        </div>

        <div className="p-2 border-b border-slate-800/60 bg-slate-900/50">
          <button
            onClick={handleGps}
            disabled={isGpsLoading}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-slate-800/80 text-sky-300 transition-colors disabled:opacity-50"
            type="button"
          >
            {isGpsLoading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0 text-sky-400" />
            ) : (
              <Navigation className="w-4 h-4 shrink-0 text-sky-400" />
            )}
            <div className="text-xs font-semibold">{t.search.useCurrentGps}</div>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40 p-2">
          {isSearching && (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
              <span className="text-xs">{t.search.searching}</span>
            </div>
          )}

          {searchError && (
            <div className="p-3 text-center text-xs text-red-400">{searchError}</div>
          )}

          {!isSearching && query.trim().length >= 2 && results.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              {formatTemplate(t.search.noResults, { query })}
            </div>
          )}

          {results.map((loc) => {
            const isFav = favorites.some((f) => f.id === loc.id);
            const metaParts: string[] = [];
            if (loc.elevation) metaParts.push(`${loc.elevation} ${t.search.elevationUnit}`);
            if (loc.population) {
              metaParts.push(`${loc.population.toLocaleString(lang)} ${t.search.inhabitantsShort}`);
            }
            if (loc.admin2) {
              metaParts.push(
                t.search.provPrefix ? `${t.search.provPrefix} ${loc.admin2}` : loc.admin2
              );
            } else if (loc.admin1) {
              metaParts.push(loc.admin1);
            }

            return (
              <div
                key={loc.id}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 transition-colors group"
              >
                <button
                  onClick={() => handleSelect(loc)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                  type="button"
                >
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0 group-hover:scale-110 transition-transform" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {loc.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {metaParts.join(' • ')}
                    </div>
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(loc);
                  }}
                  aria-label={formatTemplate(
                    isFav ? t.search.removeFavAria : t.search.addFavAria,
                    { name: loc.name }
                  )}
                  className="p-2 text-slate-400 hover:text-amber-400"
                  type="button"
                >
                  <Star
                    className={`w-4 h-4 ${
                      isFav ? 'text-amber-400 fill-amber-400' : ''
                    }`}
                  />
                </button>
              </div>
            );
          })}

          {!query && favorites.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 pb-1">
                {t.search.savedLocations}
              </div>
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/60 transition-colors"
                >
                  <button
                    onClick={() => handleSelect(fav)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                    type="button"
                  >
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-200 truncate">
                        {fav.name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {fav.admin1 || fav.country || ''}
                        {fav.elevation ? ` • ${fav.elevation} m` : ''}
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
