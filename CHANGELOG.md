# Changelog

All notable changes to **Penguino** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-11-26

### Added
- **Dark Mode Theme**: Added `ThemeContext` and a tactile `ThemeToggle` (Light/Dark) in the navigation rail and mobile header, with `localStorage` persistence, system preference fallback, and dark surface/border tokens across all pages, modals, and question cards.

### Changed
- **Prompt Builder Type Mix Buttons**: Replaced the Question Type Mix dropdown with tactile button pills (`Balanced Mix`, `Mostly MC`, `Mostly ID`, `All 3 Equal`, `MC Only`).
- **Uploaded Materials Notice**: Updated the master AI prompt and Prompt Builder UI to clearly state that lecture notes, PowerPoint slides (PPT/PDF), or topics are uploaded alongside the prompt.

### Removed
- **XP Feature**: Removed XP points and multipliers from types, `localStorage` stats, navigation bars, quiz HUD, and results breakdown (replaced with **Correct** count in results and **Streak** + **Quizzes** in the sidebar).

## [1.0.0] - 2026-11-26

### Added
- **Dashboard & Adaptive Shell**: 3-column Duolingo-inspired layout with left navigation rail, deck grid, and right gamification sidebar (XP, daily streak, quizzes completed, recent attempts), plus a `v1.0.0` version badge.
- **CSV Importer**: Drag-and-drop `.csv` upload and raw CSV paste with RFC-4180 parsing (`papaparse`), BOM stripping, type alias normalization, and row-level validation warnings.
- **AI Prompt Builder**: Customizable master prompt template with topic/notes, question count, and type mix controls, `localStorage` persistence, Copy, and Reset.
- **Pre-Quiz Lobby**: 3 checking modes (*Check Immediately*, *Check at the End*, *Gamified with 3/5 Lives*), question type filters, `MC <-> Identification` format conversion, strictness toggle, and question/choice shuffling.
- **Grading & Gamification Engine**: Strict vs. lenient (Levenshtein distance) matching, `|` alias support, unordered enumeration partial credit, combo/XP multipliers (`1x`–`3x`), `canvas-confetti`, Web Audio API synthesized sound effects with global mute toggle, and reactive Penguino mascot states.
- **Results & Review**: Pass/fail summary, XP earned, per-question breakdown, and **Retry Wrong Answers** mode.
- **Starter Deck**: Pre-seeded *CS & Web Fundamentals* sample deck for immediate play.
