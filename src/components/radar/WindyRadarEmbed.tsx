import React, { useState } from 'react';
import { CloudRain, Radio, Thermometer, Wind, Cloud } from 'lucide-react';
import { formatTemplate, useTranslation } from '../../i18n';
import type { Location } from '../../types/weather.types';

export type WindyLayer = 'rain' | 'radar' | 'temp' | 'wind' | 'clouds';

interface WindyRadarEmbedProps {
  location: Location;
  heightClass?: string;
  defaultLayer?: WindyLayer;
}

const LAYER_META: { id: WindyLayer; icon: React.ElementType }[] = [
  { id: 'rain', icon: CloudRain },
  { id: 'radar', icon: Radio },
  { id: 'temp', icon: Thermometer },
  { id: 'wind', icon: Wind },
  { id: 'clouds', icon: Cloud },
];

export const WindyRadarEmbed: React.FC<WindyRadarEmbedProps> = ({
  location,
  heightClass = 'h-[460px]',
  defaultLayer = 'rain',
}) => {
  const { t } = useTranslation();
  const { latitude, longitude } = location;
  const [currentLayer, setCurrentLayer] = useState<WindyLayer>(defaultLayer);

  const safeLat = Number.isFinite(latitude) ? latitude : 45.4642;
  const safeLon = Number.isFinite(longitude) ? longitude : 9.19;
  const product = currentLayer === 'radar' ? 'radar' : 'ecmwf';
  const zoom = currentLayer === 'radar' ? 9 : 8;

  const windyParams = new URLSearchParams({
    lat: safeLat.toString(),
    lon: safeLon.toString(),
    zoom: zoom.toString(),
    level: 'surface',
    overlay: currentLayer,
    product,
    menu: '',
    message: '',
    calendar: 'now',
    type: 'map',
    location: 'coordinates',
    metricRain: 'mm',
    metricTemp: '°C',
    metricWind: 'km/h',
  });
  const windyUrl = `https://embed.windy.com/embed2.html?${windyParams.toString()}`;

  return (
    <div className="w-full space-y-2 p-2.5 bg-slate-900/40">
      {/* Hairline Obsidian layer selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {LAYER_META.map(({ id, icon: Icon }) => {
          const active = currentLayer === id;
          return (
            <button
              key={id}
              onClick={() => setCurrentLayer(id)}
              className={`px-3 py-1 rounded-full text-[11px] shrink-0 flex items-center gap-1.5 border transition-colors ${
                active
                  ? 'bg-sky-500/15 border-sky-400/45 text-sky-300 font-semibold'
                  : 'bg-slate-900/55 border-slate-800/75 text-slate-400 hover:text-slate-200 font-medium'
              }`}
              type="button"
            >
              <Icon className="w-3 h-3 shrink-0" />
              <span>{t.radar.layers[id]}</span>
            </button>
          );
        })}
      </div>

      {/* Map container */}
      <div className={`w-full ${heightClass} relative overflow-hidden rounded-xl border border-slate-800/75 bg-slate-950`}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 flex flex-col items-center">
          <div className="px-2 py-0.5 rounded-full bg-slate-950/90 border border-slate-700/80 text-[10px] font-semibold text-slate-100 shadow-md mb-1 whitespace-nowrap flex items-center gap-1 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>{location.name}</span>
          </div>
          <div className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 border-2 border-white shadow-lg" />
          </div>
        </div>

        <div className="absolute inset-0 top-[60px] right-[60px] bottom-[64px] z-10 cursor-default" />

        <iframe
          title={formatTemplate(t.radar.iframeTitle, { name: location.name })}
          src={windyUrl}
          className="w-full h-full border-0 rounded-xl"
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </div>
  );
};
