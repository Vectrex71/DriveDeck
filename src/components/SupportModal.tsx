/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Heart, Coffee, ExternalLink, X } from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export const GITHUB_REPO_URL = 'https://github.com/Vectrex71/DriveDeck';
export const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/hj_wuethrich';
export const SYNLABS_CV_URL = 'https://hj-wuethrich.cv';
export const SYNLABS_LOGO_SRC = '/assets/aistudio/SynLabsLogo_abed967b.png';

export function GitHubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const { language } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDe = language === 'de';

  return (
    <div
      id="support-drivedeck-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs transition-opacity animate-in fade-in duration-150 text-left select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
    >
      <div
        className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/90 flex items-center justify-between bg-slate-50/80">
          <h3
            id="support-modal-title"
            className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider"
          >
            {isDe ? 'DriveDeck unterstützen' : 'Support DriveDeck'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label={isDe ? 'Schließen' : 'Close'}
            id="close-support-modal-x"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 font-sans">
          {/* Open-Hearted Message Card */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/75 p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <Heart className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              <h4 className="text-sm sm:text-[15px] font-extrabold text-slate-900 tracking-tight">
                {isDe
                  ? '100 % Kostenlos, Local-First & mit Herz entwickelt'
                  : '100% Free, Local-First & Open-Hearted'}
              </h4>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {isDe
                ? 'DriveDeck hat keine Bezahlschranken, keine Abonnements, keine Tracking-Server und keine versteckten Limits. Jede Funktion – vom Block-Editor über Kanban-Boards bis hin zur direkten Google-Drive-Synchronisation – ist kostenlos für private und geschäftliche Projekte nutzbar.'
                : 'DriveDeck has no paywalls, no subscriptions, no tracking servers, and no hidden limits. Every feature — from the block editor and Kanban boards to direct Google Drive sync — is free to use for personal and commercial projects.'}
            </p>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {isDe
                ? 'Wenn dir DriveDeck im Alltag Zeit spart oder Freude bereitet, hilft ein völlig freiwilliger Kaffee oder ein kleines Trinkgeld dabei, die Weiterentwicklung und kommende Updates voranzutreiben.'
                : 'If DriveDeck saves you time or sparks joy in your workflow, a completely voluntary coffee or tip helps fuel ongoing development and future roadmap updates.'}
            </p>
          </div>

          {/* Buy Me a Coffee Action Card */}
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            id="support-buymeacoffee-link"
            className="flex items-center justify-between gap-4 p-4 rounded-lg border border-sky-200 bg-sky-50/40 hover:bg-sky-50 hover:border-sky-300 transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200/90 flex items-center justify-center shrink-0 shadow-3xs group-hover:scale-105 transition-transform">
                <Coffee className="w-5 h-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-900 leading-snug">
                  Buy Me a Coffee
                </div>
                <div className="font-mono text-xs text-sky-600 group-hover:text-sky-700 truncate">
                  buymeacoffee.com/hj_wuethrich
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-sky-600 group-hover:text-sky-700 group-hover:translate-x-0.5 transition-all shrink-0" />
          </a>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500">
            {isDe
              ? 'Danke, dass du mit DriveDeck arbeitest.'
              : 'Thank you for organizing with DriveDeck.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            id="close-support-modal-btn"
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-3xs"
          >
            {isDe ? 'Zurück zu DriveDeck' : 'Back to DriveDeck'}
          </button>
        </div>
      </div>
    </div>
  );
}
