export const VIEW_SECTION_ID = 'view-mode-section';

export function scrollToViewSection(): void {
  requestAnimationFrame(() => {
    const anchor = document.getElementById(VIEW_SECTION_ID);
    if (!anchor) return;
    const header = document.querySelector('header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const targetTop =
      anchor.getBoundingClientRect().top + window.scrollY - headerHeight - 4;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  });
}
