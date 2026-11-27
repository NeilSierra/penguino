export interface ReleaseNote {
  version: string;
  date: string;
  summary: string;
  added?: string[];
  changed?: string[];
  fixed?: string[];
  removed?: string[];
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: 'v1.0.1',
    date: '2026-11-26',
    summary: 'Dark Mode, Prompt Builder upgrades, Best Streak tracking, and responsiveness polish.',
    added: [
      'Dark Mode theme with ThemeToggle in the navigation rail and mobile header.',
      'Multi-select Question Type Mix buttons and Max Possible / Custom question count in the AI Prompt Builder.',
      'Quick-launch chatbot buttons (Gemini, Claude, ChatGPT, DeepSeek) below the Master Prompt.',
      'Patch Notes Viewer modal accessible from the version badge.',
    ],
    changed: [
      'Streak now tracks your longest consecutive correct answers in a row (Best Streak) instead of daily study days.',
      'Expanded the main workspace to fill available width with a centered max-w-4xl container.',
      'Updated the master prompt to note that lecture notes, PowerPoint slides (PPT/PDF), or topics are uploaded alongside it.',
    ],
    fixed: [
      'Fixed dark mode hover states across all buttons and modals so they no longer flash white.',
      'Fixed text overflow and mobile responsiveness across deck cards, Quiz Lobby, Quiz Runner, Multiple Choice tiles, and Results.',
    ],
    removed: [
      'Removed the XP points feature and replaced it with Correct count in results and Best Streak in the sidebar.',
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-11-26',
    summary: 'Initial release of Penguino — Gamified CSV Quiz & Reviewer.',
    added: [
      '3-column Duolingo-inspired dashboard with pre-seeded CS & Web Fundamentals starter deck.',
      'CSV Importer supporting drag-and-drop .csv upload, raw CSV paste, BOM stripping, and row-level validation.',
      'Pre-Quiz Lobby with Check Immediately, Check at the End, and Gamified (3/5 Lives) modes plus MC ↔ Identification conversion.',
      'Strict vs. lenient (Levenshtein distance) grading, | alias support, and unordered enumeration partial credit.',
      'Web Audio API synthesized sound effects, global mute toggle, confetti celebrations, and Retry Wrong Answers.',
    ],
  },
];
