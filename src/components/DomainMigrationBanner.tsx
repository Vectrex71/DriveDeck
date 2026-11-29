import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export default function DomainMigrationBanner() {
  const { language } = useLanguage();
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('drivedeck_migration_banner_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Only show when accessing via drivedeck.xyz (or with preview param for testing)
  const isOldDomain = typeof window !== 'undefined' && (
    window.location.hostname.toLowerCase() === 'drivedeck.xyz' ||
    window.location.hostname.toLowerCase().endsWith('.drivedeck.xyz') ||
    window.location.search.includes('previewDomainBanner=1')
  );

  if (!isOldDomain || isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem('drivedeck_migration_banner_dismissed', 'true');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  return (
    <div 
      id="domain-migration-banner"
      className="w-full bg-[#080d1a] border-b border-slate-800/80 text-slate-200 text-xs px-3 py-1.5 flex items-center justify-between z-50 shrink-0 select-none shadow-xs"
    >
      <div className="flex-1 flex items-center justify-center gap-2 text-center flex-wrap sm:flex-nowrap">
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
          {language === 'de' ? 'Hinweis' : 'Notice'}
        </span>
        <span className="text-slate-300 font-medium text-[11px] sm:text-xs">
          {language === 'de' ? (
            <>
              Ab <strong className="text-white font-semibold">4. Juni 2027</strong> zieht DriveDeck exklusiv auf{' '}
            </>
          ) : (
            <>
              From <strong className="text-white font-semibold">June 4, 2027</strong>, DriveDeck will move exclusively to{' '}
            </>
          )}
          <a
            href="https://drivedeck.syn-labs.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#38bdf8] hover:text-[#7dd3fc] font-bold underline inline-flex items-center gap-1 transition-colors ml-0.5"
          >
            <span>drivedeck.syn-labs.app</span>
            <ExternalLink className="w-3 h-3 inline-block shrink-0" />
          </a>
        </span>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800/60 transition-colors cursor-pointer shrink-0 ml-2"
        title={language === 'de' ? 'Hinweis schließen' : 'Dismiss notice'}
        aria-label="Close"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
