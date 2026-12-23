import * as SunCalc from 'suncalc';
import { format } from 'date-fns';
import { getTranslations } from '../i18n';
import type { AppLanguage, MoonInfo } from '../types/weather.types';

/**
 * SunCalc Moon Phase (localized) & Moonrise / Moonset
 */
export function getMoonDetails(
  date: Date,
  lat: number,
  lon: number,
  lang: AppLanguage = 'it'
): MoonInfo {
  const moonDict = getTranslations(lang).moon;
  const moonIllum = SunCalc.getMoonIllumination(date);
  const moonTimes = SunCalc.getMoonTimes(date, lat, lon);

  const phase = moonIllum.phase; // 0 to 1
  let phaseName: string;
  let phaseIcon: string;

  if (phase < 0.03 || phase > 0.97) {
    phaseName = moonDict.newMoon;
    phaseIcon = '🌑';
  } else if (phase < 0.22) {
    phaseName = moonDict.waxingCrescent;
    phaseIcon = '🌒';
  } else if (phase < 0.28) {
    phaseName = moonDict.firstQuarter;
    phaseIcon = '🌓';
  } else if (phase < 0.47) {
    phaseName = moonDict.waxingGibbous;
    phaseIcon = '🌔';
  } else if (phase < 0.53) {
    phaseName = moonDict.fullMoon;
    phaseIcon = '🌕';
  } else if (phase < 0.72) {
    phaseName = moonDict.waningGibbous;
    phaseIcon = '🌖';
  } else if (phase < 0.78) {
    phaseName = moonDict.lastQuarter;
    phaseIcon = '🌗';
  } else {
    phaseName = moonDict.waningCrescent;
    phaseIcon = '🌘';
  }

  const moonrise = moonTimes.rise ? format(moonTimes.rise, 'HH:mm') : '--:--';
  const moonset = moonTimes.set ? format(moonTimes.set, 'HH:mm') : '--:--';

  return {
    phaseName,
    phaseIcon,
    fraction: moonIllum.fraction,
    illuminationPct: Math.round(moonIllum.fraction * 100),
    moonrise,
    moonset,
  };
}
