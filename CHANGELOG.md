# Changelog

All notable changes to **Penguino** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-26

### Added
- **Dashboard & Adaptive Shell**: 3-column Duolingo-inspired layout with left navigation rail, deck grid, and right gamification sidebar (XP, daily streak, quizzes completed, recent attempts), plus a `v1.0.0` version badge.
- **CSV Importer**: Drag-and-drop `.csv` upload and raw CSV paste with RFC-4180 parsing (`papaparse`), BOM stripping, type alias normalization, and row-level validation warnings.
- **AI Prompt Builder**: Customizable master prompt template with topic/notes, question count, and type mix controls, `localStorage` persistence, Copy, and Reset.
- **Pre-Quiz Lobby**: 3 checking modes (*Check Immediately*, *Check at the End*, *Gamified with 3/5 Lives*), question type filters, `MC <-> Identification` format conversion, strictness toggle, and question/choice shuffling.
- **Grading & Gamification Engine**: Strict vs. lenient (Levenshtein distance) matching, `|` alias support, unordered enumeration partial credit, combo/XP multipliers (`1x`–`3x`), `canvas-confetti`, Web Audio API synthesized sound effects with global mute toggle, and reactive Penguino mascot states.
- **Results & Review**: Pass/fail summary, XP earned, per-question breakdown, and **Retry Wrong Answers** mode.
- **Starter Deck**: Pre-seeded *CS & Web Fundamentals* sample deck for immediate play.
