'use client';

import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { RELEASE_NOTES } from '@/lib/changelog';
import { playClick } from '@/lib/soundEffects';

interface PatchNotesModalProps {
  onClose: () => void;
}

export function PatchNotesModal({ onClose }: PatchNotesModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]">
      <div className="animate-pop relative flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-[20px] border-2 border-[#E5E5E5] bg-white shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] px-5 py-4 dark:border-[#2B3F49] sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/penguin-happy.png"
              alt="Penguino"
              className="h-10 w-10 shrink-0 object-contain"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-2xl">
                Patch Notes
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                What&apos;s new in Penguino
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Close patch notes"
            className="tactile-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49] dark:hover:bg-[#243740] sm:h-10 sm:w-10"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Releases */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {RELEASE_NOTES.map((release, idx) => (
            <article
              key={release.version}
              className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF4FF] px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                    <Sparkles className="h-3 w-3" strokeWidth={2.5} />
                    {release.version}
                  </span>
                  {idx === 0 && (
                    <span className="rounded-full bg-[#D7FFB8] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                      Latest
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-[#777777] dark:text-[#9BB0BC]">
                  {release.date}
                </span>
              </div>

              <p className="mb-3 break-words text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                {release.summary}
              </p>

              <div className="space-y-3 text-xs font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                {release.added && release.added.length > 0 && (
                  <div>
                    <span className="mb-1 inline-block rounded bg-[#D7FFB8] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                      Added
                    </span>
                    <ul className="list-disc space-y-1 pl-4">
                      {release.added.map((item, i) => (
                        <li key={i} className="break-words">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {release.changed && release.changed.length > 0 && (
                  <div>
                    <span className="mb-1 inline-block rounded bg-[#DDF4FF] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                      Changed
                    </span>
                    <ul className="list-disc space-y-1 pl-4">
                      {release.changed.map((item, i) => (
                        <li key={i} className="break-words">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {release.fixed && release.fixed.length > 0 && (
                  <div>
                    <span className="mb-1 inline-block rounded bg-[#FFF5CC] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#E5A400] dark:bg-[#2A2218] dark:text-[#FFC800]">
                      Fixed
                    </span>
                    <ul className="list-disc space-y-1 pl-4">
                      {release.fixed.map((item, i) => (
                        <li key={i} className="break-words">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {release.removed && release.removed.length > 0 && (
                  <div>
                    <span className="mb-1 inline-block rounded bg-[#FFDFE0] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                      Removed
                    </span>
                    <ul className="list-disc space-y-1 pl-4">
                      {release.removed.map((item, i) => (
                        <li key={i} className="break-words">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-[#E5E5E5] px-5 py-4 dark:border-[#2B3F49] sm:px-6">
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="tactile-btn w-full rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_4px_0_#22314D]"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
