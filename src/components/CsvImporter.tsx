'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ClipboardPaste,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Play,
  Upload,
  X,
} from 'lucide-react';
import { parseQuizInput } from '@/lib/csvParser';
import { saveDeck } from '@/lib/storage';
import { useDelayedLoading } from '@/lib/useDelayedLoading';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuizDeck } from '@/types/quiz';

interface CsvImporterProps {
  onClose?: () => void;
  onSaved: (deck: QuizDeck) => void;
  inline?: boolean;
  initialFileData?: { text: string; fileName: string } | null;
}

const EXAMPLE_JSON = JSON.stringify(
  {
    title: 'Sample Imported Quiz',
    description:
      'Covers cell organelles, photosynthesis, RGB colors, and science facts across all 5 question types.',
    questions: [
      {
        type: 'multiple_choice',
        question: 'Which organelle is known as the powerhouse of the cell?',
        answer: 'Mitochondria',
        distractor_1: 'Nucleus',
        distractor_2: 'Ribosome',
        distractor_3: 'Golgi Apparatus',
        explanation: "Mitochondria generate most of the cell's supply of ATP energy.",
      },
      {
        type: 'identification',
        question:
          '_____ is the process by which green plants convert sunlight into chemical energy.',
        answer: 'Photosynthesis',
        distractor_1: 'Respiration',
        distractor_2: 'Fermentation',
        distractor_3: 'Transpiration',
        explanation:
          'Photosynthesis uses light energy to synthesize glucose from carbon dioxide and water.',
      },
      {
        type: 'enumeration',
        question: 'List the three primary colors in the RGB additive color model.',
        answer: 'Red | Green | Blue',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'RGB stands for Red, Green, and Blue.',
      },
      {
        type: 'true_false',
        question: 'DNA stands for Deoxyribonucleic Acid.',
        answer: 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'DNA is the molecule that carries genetic instructions in living organisms.',
      },
      {
        type: 'modified_true_false',
        question:
          'The __nucleus__ is the plant cell organelle that converts sunlight into glucose during photosynthesis.',
        answer: 'False | Chloroplast',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'Chloroplasts contain chlorophyll and carry out photosynthesis in plant cells.',
      },
    ],
  },
  null,
  2
);

export function CsvImporter({
  onClose,
  onSaved,
  inline = false,
  initialFileData = null,
}: CsvImporterProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialParsed = useMemo(
    () => (initialFileData ? parseQuizInput(initialFileData.text) : null),
    [initialFileData]
  );

  const [tab, setTab] = useState<'upload' | 'paste'>(initialFileData ? 'paste' : 'upload');
  const [title, setTitle] = useState(
    initialParsed?.title || initialFileData?.fileName.replace(/\.(json|csv)$/i, '') || ''
  );
  const [description, setDescription] = useState(initialParsed?.description || '');
  const [rawInput, setRawInput] = useState(initialFileData?.text || '');
  const [fileName, setFileName] = useState<string | null>(initialFileData?.fileName || null);
  const [isDragging, setIsDragging] = useState(false);
  const saveLoading = useDelayedLoading<'library' | 'play'>(150);

  const parseResult = useMemo(() => {
    if (!rawInput.trim()) {
      return null;
    }
    return parseQuizInput(rawInput);
  }, [rawInput]);

  const typeCounts = useMemo(() => {
    if (!parseResult) return { mc: 0, id: 0, en: 0, tf: 0, mtf: 0 };
    return parseResult.validQuestions.reduce(
      (acc, q) => {
        if (q.type === 'multiple_choice') acc.mc++;
        else if (q.type === 'identification') acc.id++;
        else if (q.type === 'enumeration') acc.en++;
        else if (q.type === 'true_false') acc.tf++;
        else if (q.type === 'modified_true_false') acc.mtf++;
        return acc;
      },
      { mc: 0, id: 0, en: 0, tf: 0, mtf: 0 }
    );
  }, [parseResult]);

  const applyParsedMetadata = (text: string, fallbackName?: string) => {
    const result = parseQuizInput(text);
    if (!title.trim()) {
      const autoTitle = result.title || fallbackName?.replace(/\.(json|csv)$/i, '');
      if (autoTitle) setTitle(autoTitle);
    }
    if (!description.trim() && result.description) {
      setDescription(result.description);
    }
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    setRawInput(text);
    setFileName(file.name);
    applyParsedMetadata(text, file.name);
    setTab('paste');
  };

  const handleSave = (andPlay: boolean) => {
    if (!parseResult || parseResult.validQuestions.length === 0 || saveLoading.isLoading()) return;

    saveLoading.start(andPlay ? 'play' : 'library');

    const deck: QuizDeck = {
      id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title:
        title.trim() ||
        parseResult.title ||
        fileName?.replace(/\.(json|csv)$/i, '') ||
        'Imported Study Deck',
      description: description.trim() || parseResult.description || undefined,
      questions: parseResult.validQuestions,
      createdAt: new Date().toISOString(),
    };

    saveDeck(deck);
    window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
    playCorrect();
    onSaved(deck);

    if (andPlay) {
      router.push(`/quiz/${deck.id}`);
    } else if (onClose) {
      saveLoading.stop();
      onClose();
    } else {
      router.push('/library');
    }
  };

  const canSave = Boolean(parseResult && parseResult.validQuestions.length > 0);

  const cardContent = (
      <div
        data-importer-root="true"
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        className={
          inline
            ? 'tactile-card relative w-full p-4 sm:p-6'
            : 'animate-pop relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border-2 border-[#E5E5E5] bg-white p-4 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6'
        }
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Import Quiz
            </h2>
            <p className="text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              Upload a .json or .csv file, or paste AI output directly.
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
              className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49] sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Deck Title & Description */}
        <div className="mb-4 space-y-3">
          <div>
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
              placeholder="e.g., Biology - Cell Structure - Midterm"
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-2.5 text-base font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            />
          </div>

          <div>
            <label
              htmlFor="deck-description"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
            >
              Description (Optional)
            </label>
            <input
              id="deck-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Covers cell organelles, mitosis, and cellular respiration."
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            />
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('upload');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.03em] transition-colors sm:gap-2 sm:px-4 sm:text-sm sm:tracking-[0.04em] ${
              tab === 'upload'
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
            }`}
          >
            <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Upload File</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('paste');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.03em] transition-colors sm:gap-2 sm:px-4 sm:text-sm sm:tracking-[0.04em] ${
              tab === 'paste'
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
            }`}
          >
            <ClipboardPaste className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Paste Raw</span>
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
            className={`mb-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-8 ${
              isDragging
                ? 'border-[#1CB0F6] bg-[#DDF4FF] dark:bg-[#163447]'
                : 'border-[#AFAFAF] bg-[#F7F7F7] hover:border-[#1CB0F6] hover:bg-[#DDF4FF]/40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:hover:border-[#1CB0F6] dark:hover:bg-[#163447]/60'
            }`}
          >
            <FileSpreadsheet className="mb-3 h-10 w-10 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.2} />
            <p className="font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              Drop your .json or .csv file here, or click to browse
            </p>
            <p className="mt-1 text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Defaults to JSON (title, description, questions) · Also supports 7-column CSV
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>
        )}

        {/* Raw JSON / CSV Paste */}
        {tab === 'paste' && (
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="raw-csv-input"
                className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Raw JSON / CSV Content {fileName ? `(${fileName})` : ''}
              </label>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setRawInput(EXAMPLE_JSON);
                  applyParsedMetadata(EXAMPLE_JSON);
                }}
                className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1CB0F6] hover:underline"
              >
                <FileJson className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                <span>Load Example JSON</span>
              </button>
            </div>
            <textarea
              id="raw-csv-input"
              rows={7}
              value={rawInput}
              onChange={(e) => {
                const next = e.target.value;
                setRawInput(next);
                if (next.trim().startsWith('{')) {
                  applyParsedMetadata(next);
                }
              }}
              placeholder={`{\n  "title": "Subject - Lesson - Term",\n  "description": "Summary of what the quiz covers.",\n  "questions": [\n    { "type": "multiple_choice", "question": "...", "answer": "...", "distractor_1": "...", "distractor_2": "...", "distractor_3": "...", "explanation": "..." }\n  ]\n}`}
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
                {parseResult.format && (
                  <span className="rounded-full bg-[#E5E5E5] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:bg-[#2B3F49] dark:text-[#F1F5F9]">
                    {parseResult.format}
                  </span>
                )}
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
                <span className="rounded-full bg-[#D7FFB8] px-2.5 py-0.5 text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                  {typeCounts.tf} T/F
                </span>
                <span className="rounded-full bg-[#FFDFE0] px-2.5 py-0.5 text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                  {typeCounts.mtf} Mod T/F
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
            disabled={!canSave || saveLoading.isLoading()}
            data-btn-loading={saveLoading.showSpinner('library') ? 'true' : undefined}
            onClick={() => handleSave(false)}
            className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#3F5783] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            {saveLoading.showSpinner('library') ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
            ) : (
              <BookmarkPlus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            )}
            <span>Save to Library</span>
          </button>
          <button
            type="button"
            disabled={!canSave || saveLoading.isLoading()}
            data-btn-loading={saveLoading.showSpinner('play') ? 'true' : undefined}
            onClick={() => handleSave(true)}
            className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-6 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A] sm:w-auto"
          >
            {saveLoading.showSpinner('play') ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
            ) : (
              <Play className="h-4 w-4 shrink-0 fill-white" strokeWidth={2.5} />
            )}
            <span>Save & Play</span>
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
