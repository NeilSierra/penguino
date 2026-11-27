# Gamified CSV Quiz & Reviewer Website — Architecture & Implementation Plan

A complete guide and technical blueprint for building a **Gamified Quiz & Reviewer Web App** using **Next.js (App Router)**, **Tailwind CSS**, and **TypeScript**, with **local-only persistence** (`localStorage` / `IndexedDB`) and zero backend requirements.

---

## 1. Core Concept & User Flow

The app turns AI-generated (or hand-crafted) CSV files into an interactive, gamified study and review experience.

```mermaid
flowchart LR
    A["1. AI Prompt Builder<br/>(Copy & Edit Prompt)"] --> B["2. Generate CSV<br/>(3rd-Party Chatbot)"]
    B --> C["3. Import & Validate CSV<br/>(Drag & Drop / Paste)"]
    C --> D["4. Pre-Quiz Lobby<br/>(Modes, Types, Strictness)"]
    D --> E["5. Interactive Quiz<br/>(Immediate / End / Gamified)"]
    E --> F["6. Results & Review<br/>(XP, Breakdown, Retry Wrong)"]
```

---

## 2. Tech Stack & Project Structure

- **Framework**: Next.js 15+ (App Router, `'use client'` interactive quiz engine)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + `lucide-react` icons + `canvas-confetti` for pass celebrations
- **CSV Parsing**: `papaparse` (`@types/papaparse`) for RFC-4180 compliant parsing (quoted commas, newlines, UTF-8 BOM)
- **Audio**: Native **Web Audio API** synthesizer (zero external audio asset dependencies)
- **Persistence**: `localStorage` (settings, custom AI prompt, XP/stats) + `IndexedDB` or `localStorage` (saved CSV quiz decks & attempt history)

### Recommended Directory Structure

```text
src/
├── app/
│   ├── layout.tsx              # Theme provider, sound mute context, global nav
│   ├── page.tsx                # Dashboard: Saved Quizzes, Import CSV, Open Prompt Builder
│   ├── quiz/[id]/page.tsx      # Pre-Quiz Lobby -> Active Quiz -> Results & Review
│   └── prompt/page.tsx         # Dedicated AI Prompt Builder (or modal accessible anywhere)
├── components/
│   ├── CsvImporter.tsx         # Drag-and-drop file upload + paste raw CSV + validation preview
│   ├── PromptBuilder.tsx       # Editable master prompt, topic/count controls, Copy & Reset
│   ├── QuizLobby.tsx           # Mode selector, type filters, MC<->ID conversion, strict toggle
│   ├── QuizRunner.tsx          # Main quiz loop, progress bar, lives/streak HUD
│   ├── questions/
│   │   ├── MultipleChoiceCard.tsx
│   │   ├── IdentificationCard.tsx
│   │   └── EnumerationCard.tsx
│   ├── QuizResults.tsx         # Pass/Fail summary, XP earned, per-question review, Retry Wrong
│   └── SoundToggle.tsx         # Global mute/unmute button in header
├── lib/
│   ├── csvParser.ts            # PapaParse wrapper, schema validation, row normalization
│   ├── grading.ts              # Strict vs Lenient matching (Levenshtein distance), Enumeration partial credit
│   ├── quizTransformer.ts      # Filters types & converts MC <-> Identification
│   ├── soundEffects.ts         # Web Audio API synthesizer (correct, wrong, streak, pass, fail)
│   ├── storage.ts              # localStorage / IndexedDB helpers for decks, history, & prompt
│   └── defaultPrompt.ts        # Master AI prompt template with all quality rules
└── types/
    └── quiz.ts                 # TypeScript interfaces for QuizDeck, Question, Attempt, Settings
```

---

## 3. Unified CSV Schema & Parsing Rules

Every quiz is stored and imported as a flat CSV with **7 columns** so 3rd-party chatbots can output valid CSV reliably without nested delimiter errors.

### Column Specification

| Column | Required | Values / Format | Notes |
| :--- | :--- | :--- | :--- |
| `type` | Yes | `multiple_choice`, `identification`, `enumeration` | Case-insensitive; aliases like `mc`, `id`, `enum` can be normalized on import. |
| `question` | Yes | Plain text or fill-in-the-blank (`_____`) | Must be logical and self-contained. |
| `answer` | Yes | Correct answer text | For `enumeration`: separate items with `\|` (e.g., `Item A \| Item B \| Item C`). For `identification`: optional `\|` for acceptable aliases (e.g., `CPU \| Central Processing Unit`). |
| `distractor_1` | Conditional | Wrong choice 1 | Required for `multiple_choice` and `identification` (enables Identification → MC conversion). Leave empty for `enumeration`. |
| `distractor_2` | Conditional | Wrong choice 2 | Required for `multiple_choice` and `identification`. |
| `distractor_3` | Conditional | Wrong choice 3 | Required for `multiple_choice` and `identification`. |
| `explanation` | Optional | Short rationale | Shown during feedback / end-of-quiz review. |

### Example CSV

```csv
type,question,answer,distractor_1,distractor_2,distractor_3,explanation
multiple_choice,"Which data structure operates on a Last-In, First-Out (LIFO) principle?",Stack,Queue,Linked List,Binary Tree,"A stack pushes and pops elements from the top, following LIFO."
identification,"A _____ is a named storage location in memory whose value can change during program execution.",Variable,Constant,Function,Operator,"Variables store mutable data, unlike constants."
enumeration,"List the three primary colors in the RGB additive color model.",Red | Green | Blue,,,,RGB stands for Red, Green, and Blue.
```

### Import Validation & Edge Cases
- Strip UTF-8 BOM and trim whitespace around headers.
- Reject/warn on rows missing `type`, `question`, or `answer`.
- If an `identification` row is missing distractors, warn the user in the import preview and disable converting that specific row to Multiple Choice (keep it as Identification).
- Support both **`.csv` file drag-and-drop** and **pasting raw CSV text** (handy when copying directly from a chatbot code block).

---

## 4. Pre-Quiz Lobby & Quiz Type Conversion

Before starting a quiz, the user configures their session in the **Pre-Quiz Lobby**:

### 4.1 Checking Modes
1. **Check Immediately**:
   - Feedback (correct/wrong + sound + explanation) appears right after submitting each question.
   - User clicks "Next" (or presses `Enter`) to advance.
2. **Check at the End**:
   - No correctness feedback or answer reveal during the quiz; only a neutral "Recorded" state and sound click.
   - Full grading, score, pass/fail sound, and question-by-question review appear after the final question.
3. **Gamified (with Lives)**:
   - User starts with **3 or 5 lives** (configurable in lobby).
   - Immediate feedback with **Combo/Streak XP multiplier** (`1x`, `1.5x`, `2x`, `3x`).
   - Wrong answer deducts 1 life (heart-break animation + life-lost SFX).
   - Reaching `0` lives triggers a **Game Over modal** with options to **Review Answers So Far** or **Retry Quiz**.

### 4.2 Quiz Type Filters & `MC <-> Identification` Conversion
- **Type Filter Checkboxes**: Toggle `Multiple Choice`, `Identification`, and `Enumeration` on/off (showing live question count).
- **Format Conversion Selector** (applies to `multiple_choice` and `identification` questions):
  - **Keep Original**: Respects each row's `type` in the CSV.
  - **All Multiple Choice**: Converts eligible `identification` questions into Multiple Choice by shuffling `answer` + `distractor_1..3`.
  - **All Identification**: Converts `multiple_choice` questions into Identification by hiding distractors and rendering a text input for `answer`.
  - **Random Mix**: Randomly assigns `multiple_choice` or `identification` per eligible question at quiz start.
- **Note on Enumeration**: Enumeration questions remain Enumeration (unless filtered out), rendered as `N` separate input boxes matching the number of `|`-separated items.

### 4.3 Additional Toggles
- **Strict Checking Toggle** (for Identification & Enumeration)
- **Shuffle Questions** (On/Off)
- **Shuffle Choices** (On/Off, default On)

---

## 5. Grading & Strictness Engine (`grading.ts`)

### Identification Grading
- Splits `answer` on `|` to support valid aliases (e.g., `CPU | Central Processing Unit`). A user input matching *any* alias counts as correct.
- **Strict Mode ON**:
  - Trims leading/trailing whitespace only.
  - **Case-sensitive** and **exact spelling** required (`userInput.trim() === target.trim()`).
- **Strict Mode OFF (Lenient)**:
  - Case-insensitive, strips punctuation and collapses multiple spaces.
  - Allows minor typos using **Levenshtein distance**:
    - Words of length `<= 4`: exact normalized match (0 typos) to prevent short-word false positives.
    - Words of length `5–8`: distance `<= 1`.
    - Words of length `>= 9`: distance `<= 2`.

### Enumeration Grading
- Splits expected `answer` on `|` into `N` target items and renders `N` input fields.
- **Unordered matching**: Each user input is matched greedily against unmatched target items (applying the same Strict ON / Strict OFF rules).
- **Partial Credit**:
  - Score = `matchedCount / N` (e.g., 2/3 items correct = `0.67` points).
  - In **Gamified (Lives)** mode: Getting `0` items right loses a life; getting all `N` right counts as a full pass and extends streak; partial credit awards partial XP without breaking the run (or configurable).

---

## 6. Gamification & Web Audio Sound Effects (`soundEffects.ts`)

Using the browser's built-in `AudioContext`, synthesize crisp, lightweight retro/arcade UI sounds with **no external audio files**:

| Event | Visual Feedback | Synthesized SFX (Web Audio API) |
| :--- | :--- | :--- |
| **Correct Answer** | Green card glow + `+XP` float | Ascending major triad chime (e.g., C5 -> E5 -> G5) |
| **Streak / Combo (3+)** | Fire badge + multiplier pop | Brighter harmonic arpeggio with higher pitch |
| **Wrong Answer** | Red card shake animation | Short low sawtooth/triangle buzz (e.g., 180Hz -> 130Hz) |
| **Life Lost (Gamified)** | Heart icon cracks & fades | Descending 2-note drop |
| **Quiz Passed (>= 70%)** | Confetti burst + Trophy | Celebratory 4-note fanfare |
| **Quiz Failed / Game Over** | Red/amber summary card | Gentle descending minor cadence |
| **UI Click / Submit** | Subtle button press | Soft 600Hz sine blip (15ms) |

- Include a persistent **Mute / Unmute** toggle in the top navbar (`localStorage` backed).

---

## 7. Copyable & Editable AI Prompt Builder

Accessible from the main dashboard and top navigation as a dedicated **Prompt Builder** tab/modal:

- **Controls**:
  - **Topic / Study Notes** (optional textarea to paste lecture notes or specify a topic)
  - **Question Count** (e.g., `10`, `20`, `30`)
  - **Type Mix** (e.g., Balanced, Mostly MC, Mostly Identification, Include Enumeration)
  - **Live Editable Prompt Textarea**: Updates dynamically or can be freely edited by the user; changes persist in `localStorage`.
  - **Buttons**: `Copy Prompt` (with "Copied!" confirmation) and `Reset to Default`.

### Default Master AI Prompt Template

```text
You are an expert educator and quiz designer. Generate a study quiz in valid CSV format based on the topic/notes below.

### OUTPUT FORMAT (STRICT CSV)
Output ONLY a raw CSV code block with these exact 7 headers:
type,question,answer,distractor_1,distractor_2,distractor_3,explanation

- `type` must be one of: `multiple_choice`, `identification`, `enumeration`
- Wrap any field containing commas, quotes, or newlines in double quotes (""). Escape internal quotes by doubling them ("""").
- For `multiple_choice` AND `identification`: ALWAYS provide 3 plausible wrong answers in `distractor_1`, `distractor_2`, and `distractor_3` so that identification questions can be converted into multiple-choice questions and vice versa.
- For `enumeration`: Separate each required item in `answer` using ` | ` (e.g., "Item 1 | Item 2 | Item 3"), and leave `distractor_1`, `distractor_2`, and `distractor_3` empty.
- For `identification`: If multiple exact phrasings/acronyms are acceptable, separate them with ` | ` in `answer` (e.g., "CPU | Central Processing Unit").
- `explanation`: Provide a concise 1-sentence explanation of why the answer is correct.

### QUESTION QUALITY RULES (MANDATORY)
1. **Term vs. Definition Consistency**:
   - When asking by definition (giving the meaning in the question), ALL choices (`answer` and `distractor_1..3`) MUST be terms.
   - When asking by term (giving the term in the question), ALL choices (`answer` and `distractor_1..3`) MUST be definitions.
2. **Question Formats**:
   - Mix normal direct questions and fill-in-the-blank questions (using `_____`) for both `multiple_choice` and `identification`.
3. **Plausible Distractors**:
   - All wrong choices (`distractor_1..3`) MUST be closely related to the same concept/category as the correct answer so wrong answers are not obvious.
4. **No Illogical Examples**:
   - Do NOT include classroom examples, sample scenarios, or example activities unless they are strictly logical and necessary to test understanding of the concept.
5. **Pedagogical Value**:
   - Always check that each question is logical to ask and genuinely helps the learner master the lesson.
6. **No Lesson Objectives**:
   - Do NOT include lesson objectives, meta-commentary, or learning goals as quiz questions.

### QUIZ PARAMETERS
- Number of questions: {{QUESTION_COUNT}}
- Question types to include: {{QUESTION_TYPES}}
- Topic / Source Material:
{{TOPIC_OR_NOTES}}
```

---

## 8. Implementation Milestones

1. **Milestone 1 — Foundation & Data Layer**:
   - Initialize Next.js + Tailwind + TypeScript project.
   - Define `src/types/quiz.ts`, `src/lib/storage.ts`, and `src/lib/csvParser.ts` (PapaParse + validation).
2. **Milestone 2 — Prompt Builder & CSV Importer**:
   - Build `PromptBuilder.tsx` with `defaultPrompt.ts`, live customization, Copy, and Reset.
   - Build `CsvImporter.tsx` with drag-and-drop, raw paste, and row validation preview.
3. **Milestone 3 — Quiz Engine & Grading**:
   - Implement `quizTransformer.ts` (filtering + `MC <-> Identification` conversion).
   - Implement `grading.ts` (Strict/Lenient matching, Levenshtein distance, Enumeration partial credit).
   - Build `QuizLobby.tsx`, `QuizRunner.tsx`, and the three question card components.
4. **Milestone 4 — Gamification, Audio & Review**:
   - Implement `soundEffects.ts` (Web Audio API) and `SoundToggle.tsx`.
   - Add Lives HUD, streak/XP multipliers, Game Over modal, confetti, and `QuizResults.tsx` with "Retry Wrong Answers".
