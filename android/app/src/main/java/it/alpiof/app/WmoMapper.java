package it.alpiof.app;

import org.json.JSONArray;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public final class WmoMapper {

    private static final Set<String> SUPPORTED_LANGS = new HashSet<>(Arrays.asList(
        "it", "en", "fr", "es", "de", "ru", "ja"
    ));

    private WmoMapper() {}

    public static String sanitizeLang(String raw) {
        if (raw != null && !raw.trim().isEmpty()) {
            String base = raw.trim().toLowerCase(Locale.ROOT).split("[-_]")[0];
            if (SUPPORTED_LANGS.contains(base)) return base;
        }
        String sys = Locale.getDefault().getLanguage().toLowerCase(Locale.ROOT);
        return SUPPORTED_LANGS.contains(sys) ? sys : "en";
    }

    public static Locale getJavaLocale(String lang) {
        switch (sanitizeLang(lang)) {
            case "it": return Locale.ITALY;
            case "fr": return Locale.FRANCE;
            case "es": return new Locale("es", "ES");
            case "de": return Locale.GERMANY;
            case "ru": return new Locale("ru", "RU");
            case "ja": return Locale.JAPAN;
            default: return Locale.US;
        }
    }

    public static String getMaxLabel(String lang) {
        switch (sanitizeLang(lang)) {
            case "en": return "High";
            case "es": return "Máx";
            case "ru": return "Макс";
            case "ja": return "最高";
            default: return "Max";
        }
    }

    public static String getMinLabel(String lang) {
        switch (sanitizeLang(lang)) {
            case "en": return "Low";
            case "es": return "Mín";
            case "ru": return "Мин";
            case "ja": return "最低";
            default: return "Min";
        }
    }

    public static String getFeelsLikeLabel(String lang) {
        switch (sanitizeLang(lang)) {
            case "en": return "Feels";
            case "fr": return "Ress.";
            case "es": return "Sens.";
            case "de": return "Gefühlt";
            case "ru": return "Ощущ.";
            case "ja": return "体感";
            default: return "Perc.";
        }
    }

    public static String getDayFallbackLabel(String lang, int dayNum) {
        switch (sanitizeLang(lang)) {
            case "en": return "Day " + dayNum;
            case "fr": return "Jour " + dayNum;
            case "es": return "Día " + dayNum;
            case "de": return "Tag " + dayNum;
            case "ru": return "День " + dayNum;
            case "ja": return dayNum + "日目";
            default: return "Giorno " + dayNum;
        }
    }

    public static boolean isPrecipCode(int code) {
        return (code >= 51 && code <= 67)
            || (code >= 71 && code <= 77)
            || (code >= 80 && code <= 86)
            || code >= 95;
    }

    public static int cloudCoverToCode(double cloudCover) {
        if (cloudCover >= 80) return 3;
        if (cloudCover >= 45) return 2;
        if (cloudCover >= 15) return 1;
        return 0;
    }

    public static int reconcileHourlyOrCurrentCode(int rawCode, double hourlyEquivalentMm, double cloudCover) {
        if (isPrecipCode(rawCode) && hourlyEquivalentMm < 0.2) {
            return cloudCoverToCode(cloudCover);
        }
        return rawCode;
    }

    public static double calculatePhysiologicalApparentTemp(
        double temp,
        double relativeHumidity,
        double windSpeedKmh,
        double cloudCover,
        boolean isDay
    ) {
        if (temp <= 10.0 && windSpeedKmh > 5.0) {
            double v = Math.pow(windSpeedKmh, 0.16);
            double wc = 13.12 + 0.6215 * temp - 11.37 * v + 0.3965 * temp * v;
            return Math.round(wc * 10.0) / 10.0;
        }
        if (temp >= 26.0 && relativeHumidity >= 40.0) {
            double e = 6.112 * Math.pow(10.0, (7.5 * temp) / (237.7 + temp)) * (relativeHumidity / 100.0);
            double humidex = temp + (5.0 / 9.0) * (e - 10.0);
            return Math.round(Math.max(temp, humidex) * 10.0) / 10.0;
        }
        double solarBonus = 0.0;
        if (isDay) {
            double clearFactor = Math.max(0.0, (100.0 - cloudCover) / 100.0);
            solarBonus = 0.8 * clearFactor;
        }
        double windCooling = Math.min(1.4, (windSpeedKmh / 20.0) * 1.0);
        return Math.round((temp + solarBonus - windCooling) * 10.0) / 10.0;
    }

    public static boolean isIsoDaytime(
        String timeIso,
        JSONArray sunrises,
        JSONArray sunsets,
        JSONArray dailyTimes,
        int fallbackHour
    ) {
        if (timeIso != null && timeIso.length() >= 13 && sunrises != null && sunsets != null && dailyTimes != null) {
            String datePrefix = timeIso.substring(0, 10);
            String slotMid = timeIso.substring(0, 13) + ":30";
            for (int d = 0; d < dailyTimes.length(); d++) {
                if (datePrefix.equals(dailyTimes.optString(d, ""))) {
                    String sr = sunrises.optString(d, "");
                    String ss = sunsets.optString(d, "");
                    if (sr.length() >= 16 && ss.length() >= 16) {
                        return slotMid.compareTo(sr.substring(0, 16)) >= 0
                            && slotMid.compareTo(ss.substring(0, 16)) <= 0;
                    }
                    break;
                }
            }
        }
        return fallbackHour >= 7 && fallbackHour <= 19;
    }

    public static int getIconResForWmoCode(int code, boolean isDay) {
        if (code == 0) return isDay ? R.drawable.ic_wmo_sun : R.drawable.ic_wmo_moon;
        if (code == 1 || code == 2) return isDay ? R.drawable.ic_wmo_partly_day : R.drawable.ic_wmo_partly_night;
        if (code == 3) return R.drawable.ic_wmo_cloud;
        if (code == 45 || code == 48) return R.drawable.ic_wmo_fog;
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return R.drawable.ic_wmo_rain;
        if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return R.drawable.ic_wmo_snow;
        if (code >= 95) return R.drawable.ic_wmo_storm;
        return isDay ? R.drawable.ic_wmo_partly_day : R.drawable.ic_wmo_moon;
    }

    public static int getIconResFromEmoji(String emoji) {
        if (emoji == null) return R.drawable.ic_wmo_partly_day;
        if (emoji.contains("⛈")) return R.drawable.ic_wmo_storm;
        if (emoji.contains("🌧")) return R.drawable.ic_wmo_rain;
        if (emoji.contains("❄")) return R.drawable.ic_wmo_snow;
        if (emoji.contains("🌫")) return R.drawable.ic_wmo_fog;
        if (emoji.contains("⛅")) return R.drawable.ic_wmo_partly_day;
        if (emoji.contains("☁")) return R.drawable.ic_wmo_cloud;
        if (emoji.contains("🌙")) return R.drawable.ic_wmo_moon;
        if (emoji.contains("☀")) return R.drawable.ic_wmo_sun;
        return R.drawable.ic_wmo_partly_day;
    }

    public static String getEmojiForWmoCode(int code, boolean isDay) {
        if (code == 0) return isDay ? "☀️" : "🌙";
        if (code == 1 || code == 2) return isDay ? "⛅" : "☁️";
        if (code == 3) return "☁️";
        if (code == 45 || code == 48) return "🌫️";
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
        if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "❄️";
        if (code >= 95) return "⛈️";
        return isDay ? "☀️" : "🌙";
    }

    public static String getLabelForWmoCode(int code, boolean isDay) {
        return getLabelForWmoCode(code, isDay, "it");
    }

    public static String getLabelForWmoCode(int code, boolean isDay, String lang) {
        String l = sanitizeLang(lang);
        switch (l) {
            case "en": return labelEn(code, isDay);
            case "fr": return labelFr(code, isDay);
            case "es": return labelEs(code, isDay);
            case "de": return labelDe(code, isDay);
            case "ru": return labelRu(code, isDay);
            case "ja": return labelJa(code, isDay);
            default: return labelIt(code, isDay);
        }
    }

    private static String labelIt(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Cielo sereno" : "Notte serena";
            case 1: return "Prevalentemente sereno";
            case 2: return "Parzialmente nuvoloso";
            case 3: return "Coperto";
            case 45: return "Nebbia";
            case 48: return "Nebbia con brina";
            case 51: return "Pioviggine leggera";
            case 53: return "Pioviggine moderata";
            case 55: return "Pioviggine densa";
            case 56: case 57: return "Pioviggine gelata";
            case 61: return "Pioggia debole";
            case 63: return "Pioggia moderata";
            case 65: return "Pioggia forte";
            case 66: case 67: return "Pioggia gelata";
            case 71: return "Neve debole";
            case 73: return "Neve moderata";
            case 75: return "Neve forte";
            case 77: return "Granuli di neve";
            case 80: return "Rovesci deboli";
            case 81: return "Rovesci moderati";
            case 82: return "Rovesci violenti";
            case 85: return "Rovesci di neve deboli";
            case 86: return "Rovesci di neve forti";
            case 95: return "Temporale";
            case 96: case 99: return "Temporale con grandine";
            default: return "Variabile";
        }
    }

    private static String labelEn(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Clear sky" : "Clear night";
            case 1: return "Mainly clear";
            case 2: return "Partly cloudy";
            case 3: return "Overcast";
            case 45: return "Fog";
            case 48: return "Rime fog";
            case 51: case 53: case 55: return "Drizzle";
            case 56: case 57: return "Freezing drizzle";
            case 61: return "Light rain";
            case 63: return "Moderate rain";
            case 65: return "Heavy rain";
            case 66: case 67: return "Freezing rain";
            case 71: return "Light snow";
            case 73: return "Moderate snow";
            case 75: return "Heavy snow";
            case 77: return "Snow grains";
            case 80: return "Light showers";
            case 81: return "Moderate showers";
            case 82: return "Heavy showers";
            case 85: case 86: return "Snow showers";
            case 95: return "Thunderstorm";
            case 96: case 99: return "Hail storm";
            default: return "Variable";
        }
    }

    private static String labelFr(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Ciel dégagé" : "Nuit dégagée";
            case 1: return "Peu nuageux";
            case 2: return "Partiellement nuageux";
            case 3: return "Couvert";
            case 45: return "Brouillard";
            case 48: return "Brouillard givrant";
            case 51: case 53: case 55: return "Bruine";
            case 56: case 57: return "Bruine verglaçante";
            case 61: return "Pluie faible";
            case 63: return "Pluie modérée";
            case 65: return "Pluie forte";
            case 66: case 67: return "Pluie verglaçante";
            case 71: return "Neige faible";
            case 73: return "Neige modérée";
            case 75: return "Neige forte";
            case 77: return "Grains de neige";
            case 80: case 81: return "Averses";
            case 82: return "Fortes averses";
            case 85: case 86: return "Averses de neige";
            case 95: return "Orage";
            case 96: case 99: return "Orage avec grêle";
            default: return "Variable";
        }
    }

    private static String labelEs(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Cielo despejado" : "Noche despejada";
            case 1: return "Mayormente despejado";
            case 2: return "Parcialmente nublado";
            case 3: return "Cubierto";
            case 45: return "Niebla";
            case 48: return "Niebla helada";
            case 51: case 53: case 55: return "Llovizna";
            case 56: case 57: return "Llovizna helada";
            case 61: return "Lluvia débil";
            case 63: return "Lluvia moderada";
            case 65: return "Lluvia fuerte";
            case 66: case 67: return "Lluvia helada";
            case 71: return "Nieve débil";
            case 73: return "Nieve moderada";
            case 75: return "Nieve fuerte";
            case 77: return "Aguanieve";
            case 80: case 81: return "Chubascos";
            case 82: return "Chubascos fuertes";
            case 85: case 86: return "Chubascos de nieve";
            case 95: return "Tormenta";
            case 96: case 99: return "Tormenta con granizo";
            default: return "Variable";
        }
    }

    private static String labelDe(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Klarer Himmel" : "Klare Nacht";
            case 1: return "Überwiegend klar";
            case 2: return "Teilweise bewölkt";
            case 3: return "Bedeckt";
            case 45: return "Nebel";
            case 48: return "Reifnebel";
            case 51: case 53: case 55: return "Nieselregen";
            case 56: case 57: return "Eisregen";
            case 61: return "Leichter Regen";
            case 63: return "Mäßiger Regen";
            case 65: return "Starkregen";
            case 66: case 67: return "Gefrierender Regen";
            case 71: return "Leichter Schnee";
            case 73: return "Schnee";
            case 75: return "Starkschnee";
            case 77: return "Schneegriesel";
            case 80: case 81: return "Schauer";
            case 82: return "Heftige Schauer";
            case 85: case 86: return "Schneeschauer";
            case 95: return "Gewitter";
            case 96: case 99: return "Hagelgewitter";
            default: return "Wechselhaft";
        }
    }

    private static String labelRu(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "Ясно" : "Ясная ночь";
            case 1: return "В основном ясно";
            case 2: return "Переменная облачность";
            case 3: return "Пасмурно";
            case 45: return "Туман";
            case 48: return "Изморозь";
            case 51: case 53: case 55: return "Морось";
            case 56: case 57: return "Ледяная морось";
            case 61: return "Небольшой дождь";
            case 63: return "Дождь";
            case 65: return "Сильный дождь";
            case 66: case 67: return "Ледяной дождь";
            case 71: return "Небольшой снег";
            case 73: return "Снег";
            case 75: return "Сильный снег";
            case 77: return "Снежная крупа";
            case 80: case 81: return "Ливень";
            case 82: return "Сильный ливень";
            case 85: case 86: return "Снегопад";
            case 95: return "Гроза";
            case 96: case 99: return "Гроза с градом";
            default: return "Переменно";
        }
    }

    private static String labelJa(int code, boolean isDay) {
        switch (code) {
            case 0: return isDay ? "快晴" : "晴れた夜";
            case 1: return "概ね晴れ";
            case 2: return "一部曇り";
            case 3: return "曇り";
            case 45: return "霧";
            case 48: return "着氷性の霧";
            case 51: case 53: case 55: return "霧雨";
            case 56: case 57: return "着氷性の霧雨";
            case 61: return "小雨";
            case 63: return "雨";
            case 65: return "強い雨";
            case 66: case 67: return "着氷性の雨";
            case 71: return "小雪";
            case 73: return "雪";
            case 75: return "大雪";
            case 77: return "霧雪";
            case 80: case 81: return "にわか雨";
            case 82: return "激しい雨";
            case 85: case 86: return "にわか雪";
            case 95: return "雷雨";
            case 96: case 99: return "雹を伴う雷雨";
            default: return "変わりやすい";
        }
    }
}
