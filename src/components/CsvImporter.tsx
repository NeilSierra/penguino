'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { parseCsvToQuestions } from '@/lib/csvParser';
import { saveDeck } from '@/lib/storage';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuizDeck } from '@/types/quiz';

interface CsvImporterProps {
  onClose?: () => void;
  onSaved: (deck: QuizDeck) => void;
  inline?: boolean;
}

const EXAMPLE_CSV = `type,question,answer,distractor_1,distractor_2,distractor_3,explanation
multiple_choice,"Which data structure operates on a Last-In, First-Out (LIFO) principle?",Stack,Queue,Linked List,Binary Tree,"A stack pushes and pops elements from the top, following LIFO."
identification,"A _____ is a named storage location in memory whose value can change during program execution.",Variable,Constant,Function,Operator,"Variables store mutable data, unlike constants."
enumeration,"List the three primary colors in the RGB additive color model.",Red | Green | Blue,,,,"RGB stands for Red, Green, and Blue."`;

export function CsvImporter({ onClose, onSaved, inline = false }: CsvImporterProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<'upload' | 'paste'>('upload');
  const [title, setTitle] = useState('');
  const [rawCsv, setRawCsv] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const parseResult = useMemo(() => {
    if (!rawCsv.trim()) {
      return null;
    }
    return parseCsvToQuestions(rawCsv);
  }, [rawCsv]);

  const typeCounts = useMemo(() => {
    if (!parseResult) return { mc: 0, id: 0, en: 0 };
    return parseResult.validQuestions.reduce(
      (acc, q) => {
        if (q.type === 'multiple_choice') acc.mc++;
        else if (q.type === 'identification') acc.id++;
        else acc.en++;
        return acc;
      },
      { mc: 0, id: 0, en: 0 }
    );
  }, [parseResult]);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setRawCsv(text);
    setFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.csv$/i, ''));
    }
    setTab('paste');
  };

  const handleSave = (andPlay: boolean) => {
    if (!parseResult || parseResult.validQuestions.length === 0) return;

    const deck: QuizDeck = {
      id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim() || fileName?.replace(/\.csv$/i, '') || 'Imported Study Deck',
      questions: parseResult.validQuestions,
      createdAt: new Date().toISOString(),
    };

    saveDeck(deck);
    playCorrect();
    onSaved(deck);

    if (andPlay) {
      router.push(`/quiz/${deck.id}`);
    } else if (onClose) {
      onClose();
    } else {
      router.push('/library');
    }
  };

  const canSave = Boolean(parseResult && parseResult.validQuestions.length > 0);

  const cardContent = (
      <div
        className={
          inline
            ? 'tactile-card w-full p-5 sm:p-6'
            : 'animate-pop relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]'
        }
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Import CSV Quiz
            </h2>
            <p className="text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              Upload a 7-column CSV file or paste chatbot output directly.
            </p>
          </div>
          {!inline && onClose && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onClose();
              }}
              aria-label="Close importer"
              className="tactile-btn flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]"
            >
              <X className="h-5 w-5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Deck Title */}
        <div className="mb-4">
          <label
            htmlFor="deck-title"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
          >
            Deck Title
          </label>
          <input
            id="deck-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Operating Systems Midterm"
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-2.5 text-base font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
          />
        </div>

        {/* Mode Tabs */}
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('upload');
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold uppercase tracking-[0.04em] transition-colors ${
              tab === 'upload'
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
            }`}
          >
            <Upload className="h-4 w-4" strokeWidth={2.5} />
            <span>Upload .CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('paste');
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold uppercase tracking-[0.04em] transition-colors ${
              tab === 'paste'
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
            }`}
          >
            <ClipboardPaste className="h-4 w-4" strokeWidth={2.5} />
            <span>Paste Raw CSV</span>
          </button>
        </div>

        {/* Upload Dropzone */}
        {tab === 'upload' && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`mb-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              isDragging
                ? 'border-[#1CB0F6] bg-[#DDF4FF] dark:bg-[#163447]'
                : 'border-[#AFAFAF] bg-[#F7F7F7] hover:border-[#1CB0F6] hover:bg-[#DDF4FF]/40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:hover:border-[#1CB0F6] dark:hover:bg-[#163447]/60'
            }`}
          >
            <FileSpreadsheet className="mb-3 h-10 w-10 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.2} />
            <p className="font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              Drop your .csv file here, or click to browse
            </p>
            <p className="mt-1 text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Supports UTF-8 CSV with headers: type, question, answer, distractor_1..3, explanation
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>
        )}

        {/* Raw CSV Paste */}
        {tab === 'paste' && (
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="raw-csv-input"
                className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Raw CSV Content {fileName ? `(${fileName})` : ''}
              </label>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setRawCsv(EXAMPLE_CSV);
                  if (!title.trim()) setTitle('Sample Imported Quiz');
                }}
                className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#1CB0F6] hover:underline"
              >
                Load Example CSV
              </button>
            </div>
            <textarea
              id="raw-csv-input"
              rows={7}
              value={rawCsv}
              onChange={(e) => setRawCsv(e.target.value)}
              placeholder={`type,question,answer,distractor_1,distractor_2,distractor_3,explanation\nmultiple_choice,"...",...`}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 font-mono text-xs text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            />
          </div>
        )}

        {/* Validation Preview */}
        {parseResult && (
          <div className="mb-5 space-y-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {canSave ? (
                  <CheckCircle2 className="h-5 w-5 text-[#58CC02]" strokeWidth={2.5} />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-[#FF4B4B]" strokeWidth={2.5} />
                )}
                <span className="font-display text-base font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                  {parseResult.validQuestions.length} Valid Question
                  {parseResult.validQuestions.length === 1 ? '' : 's'} Found
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs font-extrabold uppercase">
                <span className="rounded-full bg-[#DDF4FF] px-2.5 py-0.5 text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                  {typeCounts.mc} MC
                </span>
                <span className="rounded-full bg-[#FFF5CC] px-2.5 py-0.5 text-[#E5A400] dark:bg-[#2A2218]">
                  {typeCounts.id} ID
                </span>
                <span className="rounded-full bg-[#F3E5FF] px-2.5 py-0.5 text-[#A559D9] dark:bg-[#281A36] dark:text-[#CE82FF]">
                  {typeCounts.en} Enum
                </span>
              </div>
            </div>

            {parseResult.errors.length > 0 && (
              <div className="flex items-start gap-3 rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] p-3 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                <img
                  src="/images/penguin-confused.png"
                  alt="Confused Penguino"
                  className="h-10 w-10 shrink-0 object-contain"
                />
                <ul className="list-disc space-y-1 pl-4">
                  {parseResult.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {parseResult.errors.length > 5 && (
                    <li>...and {parseResult.errors.length - 5} more error(s).</li>
                  )}
                </ul>
              </div>
            )}

            {parseResult.warnings.length > 0 && (
              <div className="rounded-xl border-2 border-[#FFC800] bg-[#FFF5CC] p-3 text-xs font-semibold text-[#946800] dark:bg-[#2A2218] dark:text-[#FFC800]">
                <ul className="list-disc space-y-1 pl-4">
                  {parseResult.warnings.slice(0, 3).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Footer CTAs */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={!canSave}
            onClick={() => handleSave(false)}
            className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#3F5783] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            Save to Library
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() => handleSave(true)}
            className="tactile-btn rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-6 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
          >
            Save & Play Quiz
          </button>
        </div>
      </div>
  );

  if (inline) {
    return cardContent;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]">
      {cardContent}
    </div>
  );
}
