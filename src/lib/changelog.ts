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
    version: 'v1.6.0',
    date: '2026-12-07',
    summary:
      'Quiz & Folder Sharing via QR Code/Link, Single-Page Quiz Lobby, All MC/All ID Format Buttons, Structured Quiz Maker Inputs, AI Prompt Modes, and Review & Audio Fixes.',
    added: [
      'Added Quiz & Folder Sharing via QR code and short link (/share/[code]) with Import to Library, Import & Play, and Share Link/Code paste import on Web and Mobile.',
      'Added top-level All MC and All ID buttons to Format Conversion in the Pre-Quiz Lobby.',
      'Added Terms & Definitions and Situational question mode toggles to AI Prompt Builder.',
      'Added structured per-type inputs (numbered item rows for Enumeration, True/False + Replacement Term for Modified T/F), full type labels/hints, and field labels on Mobile Quiz Builder.',
    ],
    changed: [
      'Rearranged the Pre-Quiz Lobby into a single-page flow (1. Question Types & Format, 2. Checking Mode, 3. Quiz Options & Limits) with Start Quiz always accessible.',
      'Refined the master AI prompt to cover all terms, brands, tools, and apps without bloated repetition, and to default Multiple Choice questions to asking for the term.',
    ],
    fixed: [
      'Fixed Mix slider edge reaching (0% MC / 0% ID) with clickable labels, snap presets, and smooth mobile touch dragging.',
      'Fixed Enumeration answers not displaying properly in Mobile Flashcard Review and added scrollable list layout on Web.',
      'Fixed Mobile Settings Sound Volume slider touch-drag handling and thumb alignment.',
    ],
  },
  {
    version: 'v1.5.0',
    date: '2026-12-04',
    summary:
      'Quiz Maker, Web Question Editor, MC/ID Mix Slider, Modified T/F Hint, Forgot/Change Password, Volume Slider, Duolingo-style Audio, and Surface Hierarchy Design System.',
    added: [
      'Added Quiz Maker and converted Import into the Create page (Quiz Maker, Import, and AI Prompt tabs) on Web and Mobile.',
      'Added full question customization (add, edit, remove across all 5 types) to Web EditDeckModal, with numbered jump pills and Prev/Next navigation on Web and Mobile.',
      'Added MC / Identification percentage Mix Slider in Format Conversion, moved into Step 2 (Types) alongside Use Modified True/False as True/False.',
      'Added two-stage Hint support for Modified True / False (eliminates wrong T/F choice, then reveals replacement letters when False).',
      'Added Forgot Password, /reset-password screens, and signed-in Change Password in AccountModal on Web and Mobile.',
      'Added periodic Love & Feedback prompt modals for signed-in users with "Don\'t Ask Again" persistence.',
      'Added a 0–100% Sound Volume slider in Settings and a 3-tier Surface & SectionHeader Design System across all pages.',
    ],
    changed: [
      'Updated Home hero buttons to Import and Create, and renamed Best Streak to Streak on Web Home.',
      'Changed default Question Skips from 3 Skips to No Skips.',
      'Converted Quiz Runner feedback into a flush bottom-anchored sheet and upgraded Question Breakdown to a uniform 5-column grid.',
      'Upgraded Web and Mobile sound effects to bouncy Duolingo-style marimba/bell chimes and added consistent action button icons.',
      'Updated Help with an explicit notice that Penguino cannot directly convert PDFs/slides/notes and users should upload them to an outside AI chatbot.',
    ],
    removed: [
      'Removed the Starter Deck / Starter badge from DeckCard on Web and Mobile.',
    ],
  },
  {
    version: 'v1.4.1',
    date: '2026-12-03',
    summary:
      'Fixed Quiz Runner Hint behavior across True / False, Multiple Choice (pipe aliases), and Enumeration.',
    fixed: [
      'Enabled Hint for True / False on Mobile to eliminate and disable the incorrect option.',
      'Fixed Multiple Choice Hint on Mobile (and hardened Web) so answers with pipe (|) aliases never eliminate the correct choice.',
      'Aligned Mobile Enumeration and Identification Hints to reveal letters progressively across all items.',
    ],
  },
  {
    version: 'v1.4.0',
    date: '2026-12-02',
    summary:
      'Web & Mobile UI alignment, unified Deck Cards, fixed Pre-Quiz Lobby & Quiz Runner bottom bars, louder immersive audio, GitHub Releases APK distribution, and Flashcard & Library polish.',
    added: [
      'Added True / False and Modified True / False sample questions to the Starter Deck and Example JSON.',
      'Added icons across the Send Feedback modal (header, category pills, email/message labels, and send button) on Web and Mobile.',
      'Added "Date Updated" and "Date Created" under Library Sort Options (with Date Updated as the new default).',
    ],
    changed: [
      'Aligned Web and Mobile Deck Cards to group the Starter badge, title, and description together with a unified Settings, Review, and Play action bar.',
      'Pinned the Pre-Quiz Lobby Back, Next, and Start Quiz buttons and Quiz Runner Hint, Skip, and Check buttons to the bottom of the screen on both Web and Mobile (and shortened "Check Answer" to "Check").',
      'Grouped Step 3 of the Pre-Quiz Lobby under Format Conversion, Quiz Options, and Skips & Question Limit labels, and moved "Use Modified True/False as True/False" below Shuffle Multiple Choice.',
      'Consolidated the mobile header Account, Theme, and Sound buttons into a single Settings dropdown menu on both Web and Mobile.',
      'Shortened "Save & Play Quiz" to "Save & Play" in the Importer on Web and Mobile.',
      'Stacked the Library folder header above the Quiz All / Add Quiz buttons so folder names are no longer truncated.',
      'Upgraded Web and Mobile sound effects for louder, richer, and more immersive feedback.',
      'Switched APK downloads and Mobile update checks from Expo EAS to permanent GitHub Releases.',
    ],
    fixed: [
      'Configured expo-splash-screen with a dark navy (#131F24) background and Penguino logo to replace the default Android launch placeholder.',
      'Fixed dark-mode Quiz Runner feedback contrast on Mobile and Web so answer feedback and explanations are crisp and readable.',
      'Fixed the "Use Modified True/False as True/False" switch border, color, and icon on Mobile, and removed browser number-input spinner arrows in Web custom modals.',
      'Fixed Flashcard Review on Web and Mobile to label True / False and Modified True / False properly, underline __term__ targets, and format False corrections cleanly.',
      'Rounded partial-credit earned points (e.g. enumeration) to up to 2 decimal places in Quiz Results and Home recent attempts.',
      'Fixed Multiple Choice feedback highlighting the selected option red when the answer field contained pipe (|) aliases.',
    ],
  },
  {
    version: 'v1.3.3',
    date: '2026-12-02',
    summary:
      'Cloud Auto-Save default update, True/False Hint support, mobile Library rows fix, and Pre-Quiz Lobby icons.',
    changed: [
      'Changed Cloud Auto-Save default mode from New Quiz Added to All Changes.',
      'Added consistent icons to "Use Modified True/False as True/False" and "Questions to Quiz" in the Pre-Quiz Lobby.',
    ],
    fixed: [
      'Fixed Hint support for True / False questions by eliminating the incorrect option.',
      'Fixed the mobile Library rows layout so quiz titles stay visible and action buttons no longer overflow the card.',
    ],
  },
  {
    version: 'v1.3.2',
    date: '2026-12-02',
    summary:
      'Configurable Cloud Auto-Save, Question Limit, Modified True/False -> True/False conversion, 1/2 keybinds, and mobile parity.',
    added: [
      'Added configurable Cloud Auto-Save in Settings (Off, New Quiz Added [default], All Changes) on both web and mobile.',
      'Added Questions to Quiz limit (All or Custom amount) and "Use Modified True/False as True/False" toggle in the Pre-Quiz Lobby.',
      'Added 4 Quick Start cards on tablets/larger screens and keyboard shortcuts (1–4, Enter, H, S) on mobile web.',
    ],
    changed: [
      'Changed True / False and Modified True / False option badges and keyboard shortcuts from T/F to 1 and 2.',
    ],
  },
  {
    version: 'v1.3.1',
    date: '2026-12-01',
    summary:
      'Maximum-coverage single-call AI Master Prompt with natural type selection.',
    changed: [
      'Upgraded the Master Prompt on web and mobile to maximize logical questions in a single response with List Expansion, Cross-Mode Overlap, and natural question-type selection (no forced percentage caps or part splitting).',
    ],
  },
  {
    version: 'v1.3.0',
    date: '2026-12-01',
    summary:
      'Modified True or False, 3-step Pre-Quiz Lobby, configurable Lives & Skips, Folder Quiz All, Library pagination & sorting, and UI polish.',
    added: [
      'Added Modified True or False (modified_true_false) with underlined target terms (__word__) and replacement input when False.',
      'Added a Skip button in Quiz Runner that moves the current question to the end of the queue (configurable: No, 3 Skips, Unlimited, or Custom).',
      'Added configurable Starting Lives (3 Hearts or Custom modal) in Gamified mode.',
      'Added 10-row Library pagination, Name (A–Z / Z–A) sorting, Folder "Quiz All", and Multi-Select "Quiz Selected".',
    ],
    changed: [
      'Split the Pre-Quiz Lobby into a clean 3-step wizard (Mode & Lives, Question Types, Format & Options) with a darker Next button.',
      'Updated Quick Start on Home to display 3 quizzes and renamed "Best Streak" to "Streak" on mobile.',
      'Improved Library spacing, redesigned the Select All toolbar, and made multi-select Move to Folder and Delete icon-only.',
      'Upgraded the Master Prompt with dynamic Target Distribution ratios, 50/50 True/False balance, and unambiguous Modified True/False rules.',
    ],
    fixed: [
      'Fixed the mobile App Updates download button label to "Download" so it no longer overflows.',
    ],
  },
  {
    version: 'v1.2.1',
    date: '2026-12-01',
    summary:
      'True or False question counts in the importer and Library filter.',
    fixed: [
      'Added the True or False (T/F) question count badge to the Quiz Importer preview on both web and mobile (and stopped counting T/F questions under Enum on web).',
      'Added the T/F question type filter pill in the Library on both web and mobile.',
    ],
  },
  {
    version: 'v1.2.0',
    date: '2026-12-01',
    summary:
      'True or False questions, Prompt Builder Terms dropdown, and an improved read-only auto-refreshing Master Prompt.',
    added: [
      'Added True or False (true_false) question support across JSON/CSV import, Quiz Lobby filters, Quiz Runner (with T/F shortcuts on web), and the mobile Deck Editor.',
      'Added a Term dropdown (None, Prelim, Midterm, Finals) to the AI Prompt Builder on both web and mobile.',
    ],
    changed: [
      'Upgraded the Master Prompt with slide-by-slide exhaustive extraction, raw JSON code-block output, strict 1–5 word identification rules, and True/False rules.',
      'Made the Master Prompt read-only and auto-refreshing whenever you update any Prompt Builder parameter.',
      'Kept both Enumeration and True or False questions non-convertible across Format Conversion modes.',
    ],
  },
  {
    version: 'v1.1.9',
    date: '2026-12-01',
    summary:
      'Explicit Save and Load cloud controls on both web and mobile.',
    changed: [
      'Replaced the Sync Now button in Account settings with dedicated Save (upload local data to cloud) and Load (restore cloud data to this device) buttons on both web and mobile.',
    ],
  },
  {
    version: 'v1.1.8',
    date: '2026-11-30',
    summary:
      'Mobile bottom gesture gutter, scrollable Patch Notes, and cleaner Settings.',
    fixed: [
      'Added safe-area bottom spacing to the mobile navigation bar so system gesture bars no longer overlap tabs.',
      'Fixed the mobile Patch Notes popup so you can scroll through all release notes smoothly.',
    ],
    removed: [
      'Removed the non-working UI Size setting from the mobile app.',
    ],
  },
  {
    version: 'v1.1.7',
    date: '2026-11-30',
    summary:
      'Cleaner guest-to-account sync and automatic mobile app update detection.',
    added: [
      'The mobile app now automatically checks for new updates when online and shows an Update banner when a newer version is ready.',
    ],
    fixed: [
      'Fixed guest-to-account sign-in sync on both web and mobile so the default starter quiz is no longer added to your synced account.',
    ],
  },
  {
    version: 'v1.1.6',
    date: '2026-11-29',
    summary:
      'Updated Penguino Android app (penguino.apk) with full web UI parity, Penguino icon, and cloud sync.',
    added: [
      'Updated the Android app with Edit Deck, Library filters & layout toggle, Custom Question Count, color-coded AI chatbot buttons, mascot reactions, Check for Updates, and full answer breakdowns.',
      'Enabled Supabase cloud sync and the Penguino logo app icon in the new penguino.apk build.',
    ],
    changed: [
      'Aligned the website mobile header version badge and Home hero action buttons with the mobile app UI.',
    ],
  },
  {
    version: 'v1.1.5',
    date: '2026-11-29',
    summary:
      'Android APK download now saves cleanly as penguino.apk.',
    changed: [
      'Connected the Download APK button on the Home page to download the Penguino Android app directly as penguino.apk.',
    ],
  },
  {
    version: 'v1.1.4',
    date: '2026-11-29',
    summary:
      'Android APK download on Home and custom link preview thumbnail.',
    added: [
      'Linked the Download APK button on the Home page so you can download the Penguino Android app (penguino.apk) directly.',
      'Added a custom Penguino preview thumbnail when sharing the website link on social media and messaging apps.',
    ],
  },
  {
    version: 'v1.1.3',
    date: '2026-11-29',
    summary:
      'Faster page loads, smoother layout stability, and quicker cloud saving.',
    changed: [
      'Pages now load faster by waiting to load pop-ups (Account, Patch Notes, and the File Importer) until you actually open them.',
      'Cloud saving is noticeably faster when saving quizzes, folders, and quiz scores.',
      'Prevented small visual shifts when the Penguino logo loads in the header.',
    ],
  },
  {
    version: 'v1.1.2',
    date: '2026-11-29',
    summary:
      'Editable usernames, a General Knowledge starter quiz, Home page Love & Feedback cards, and smoother keyboard controls.',
    added: [
      'You can now set and edit your own display username in your Account settings while still seeing your full email.',
    ],
    changed: [
      'Switched the starter quiz to a General Knowledge deck so new learners can jump right in.',
      'Moved the Show Some Love and Feedback cards from Settings to the Home page so they are easier to find.',
      'The Love button now requires signing in before you can tap it.',
      'Made the top header buttons on mobile the exact same size for a cleaner look.',
    ],
    fixed: [
      'Fixed pressing Enter when checking an answer so it shows your result first instead of skipping straight to the next question.',
    ],
  },
  {
    version: 'v1.1.1',
    date: '2026-11-28',
    summary:
      'Supabase accounts & cloud sync, live Likes & Feedback, Account modal upgrades, and Library multi-select polish.',
    added: [
      'Supabase integration for accounts (Sign In, Create Account, Sign Out) and automatic cloud sync for decks, folders, quiz attempts, streaks, and custom prompts.',
      'Live "Show Some Love" like counter and Feedback modal backed by Supabase.',
      'Password visibility toggles (eye icon), 8-character minimum password validation, Confirm Password field, and input/button icons in the Account modal.',
    ],
    changed: [
      'Display only the account username instead of the full email address across the Account modal, sidebar, and Settings.',
      'Converted Library multi-select "Select All" into a tactile button and "Move to Folder" into a button with a fixed dropdown menu.',
    ],
    fixed: [
      'Fixed the Library multi-select bulk action bar layout for 320px mobile and tablet screens.',
    ],
  },
  {
    version: 'v1.1.0',
    date: '2026-11-28',
    summary:
      'JSON default format, global drag-and-drop import, Flashcard Review mode, progressive Hints, System theme, and tactile micro-animations.',
    added: [
      'JSON quiz format as the default AI Prompt and Importer format (supporting title, description, and questions) while keeping full CSV support.',
      'Global drag-and-drop file importing across all pages with automatic JSON and CSV detection.',
      'Flashcard Review mode for any quiz deck with card flipping, shuffling, and keyboard navigation.',
      'In-quiz Hint button that progressively disables wrong choices in Multiple Choice, reveals letters in Identification, and assists in Enumeration.',
      'Fixed floating bottom feedback bar when answering quiz questions.',
      'System theme option (Light / Dark / System) following your OS preference.',
      'Tactile button micro-animations and delayed inline loading spinners when navigation or actions take longer than 150ms.',
      'Custom theme-aware scrollbars across light and dark modes.',
    ],
    changed: [
      'Updated the AI Master Prompt to generate downloadable .json files alongside raw JSON output.',
      'Moved the Download the App section from Settings to the Home page.',
      'Placed the Master Prompt Reset and Copy Prompt buttons on their own dedicated row.',
    ],
    fixed: [
      'Fixed exiting Flashcard Review mode to return to the previous page instead of always going to the Pre-Quiz Lobby.',
      'Fixed button layout in the Keep Practicing! results section.',
    ],
  },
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
