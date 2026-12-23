import type { AppFont } from '../types/weather.types';

const OPTIONAL_FONT_URLS: Partial<Record<AppFont, string>> = {
  serif:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
  rounded:
    'https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap',
  editorial:
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
};

export function ensureFontLoaded(font: AppFont): void {
  if (typeof document === 'undefined') return;
  const url = OPTIONAL_FONT_URLS[font];
  if (!url) return;

  const selector = `link[data-alpiof-font="${font}"]`;
  if (document.head.querySelector(selector)) return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.setAttribute('data-alpiof-font', font);
  document.head.appendChild(link);
}

export function preloadAllOptionalFonts(): void {
  (Object.keys(OPTIONAL_FONT_URLS) as AppFont[]).forEach(ensureFontLoaded);
}
