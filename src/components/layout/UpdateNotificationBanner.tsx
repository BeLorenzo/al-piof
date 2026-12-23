import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, X, Sparkles } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { checkForAppUpdates, CURRENT_APP_VERSION, isNewer, UpdateInfo } from '../../utils/updateChecker';
import { openExternalUrl } from '../../utils/widgetBridge';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useTranslation } from '../../i18n';

export const UpdateNotificationBanner: React.FC = () => {
  const { t } = useTranslation();
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    let mounted = true;
    const runCheck = (force = false) => {
      checkForAppUpdates(force).then((res) => {
        if (mounted && res && res.hasUpdate && isNewer(res.latestVersion, CURRENT_APP_VERSION)) {
          setUpdate(res);
          setIsDismissed(false);
        } else if (mounted) {
          setUpdate(null);
        }
      });
    };

    runCheck(false);

    const handleForceCheck = () => runCheck(true);
    window.addEventListener('alpiof:check-update', handleForceCheck);

    return () => {
      mounted = false;
      window.removeEventListener('alpiof:check-update', handleForceCheck);
    };
  }, []);

  const isVisible =
    Capacitor.isNativePlatform() &&
    Boolean(update && update.hasUpdate && isNewer(update.latestVersion, CURRENT_APP_VERSION)) &&
    !isDismissed;

  useEscapeKey(isVisible, () => setIsDismissed(true));

  if (!isVisible || !update) {
    return null;
  }

  const handleDownload = () => {
    localStorage.removeItem('alpiof_update_check');
    const targetUrl = update.apkDownloadUrl || update.releaseUrl;
    openExternalUrl(targetUrl);
  };

  const notesList = update.releaseNotes
    ? update.releaseNotes
        .split('\n')
        .map((l) => l.replace(/^[-*•#\d.]\s*/, '').trim())
        .filter((l) => l.length > 3)
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.update.ariaLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsDismissed(true);
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-sm rounded-3xl bg-slate-900/95 border border-sky-500/40 p-6 shadow-2xl text-center overflow-hidden">
        <div className="absolute -top-20 -left-20 w-44 h-44 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={() => setIsDismissed(true)}
          type="button"
          aria-label={t.common.close}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title={t.common.close}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500/30 to-indigo-500/30 border border-sky-400/40 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-500/20">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>

        <div className="inline-block px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-semibold mb-2">
          {t.update.badge}
        </div>

        <h3 className="text-xl font-bold text-slate-50 mb-3">
          Al piöf v{update.latestVersion}
        </h3>

        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3.5 mb-5 text-left max-h-40 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t.update.whatsNew}
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {(notesList.length > 0 ? notesList : [t.update.fallbackNotes]).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className="text-sky-400 font-bold shrink-0 mt-0.5">•</span>
                <span className="text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={handleDownload}
            type="button"
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowDownToLine className="w-4 h-4 stroke-[2.5]" />
            <span>{t.update.downloadApk}</span>
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            type="button"
            className="w-full py-2.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            {t.update.continueWithout}
          </button>
        </div>
      </div>
    </div>
  );
};
