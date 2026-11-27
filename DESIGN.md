# Duolingo-Inspired Design System (`DESIGN.md`)

> A playful, tactile, and gamified design language built for high-engagement learning, clear hierarchy, and unmistakable visual warmth.

---

## 1. Design Philosophy & Visual Atmosphere

This design system translates Duolingo's signature **"joyful rigor"** into concrete UI rules. Every surface feels physical, friendly, and approachable—like a well-crafted toy or an illustrated board game rather than sterile enterprise software.

### Core Principles
1. **Tactile Over Flat:** Interactive elements have physical depth. Instead of blurry drop shadows, buttons and cards use **solid 2px borders** paired with a **crisp 4px bottom lip** that physically depresses when clicked.
2. **Loud, Confident Hierarchy:** Display typography is large, rounded, and expressive. Body copy stays clean and legible.
3. **Color as Feedback & Reward:** Pure white (`#FFFFFF`) dominates 60–70% of the canvas so vibrant brand and semantic colors immediately signal action, progress, streaks, or correctness.
4. **Rounded Geometry Everywhere:** Sharp 90° corners and hairline 1px borders are avoided. Every glyph, button, card, and illustration is built from circles, pills, and generously rounded rectangles.
5. **Encouraging, Never Punitive:** Errors use warm coral-red (`#FF4B4B`) with supportive feedback banners rather than harsh modal interruptions.

---

## 2. Color System

### 2.1 Core Brand Colors
| Token | Name | Hex | RGB | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `--color-brand-primary` | **Brand Slate** | `#3F5783` | `63, 87, 131` | Core brand identity, headers, navigation highlights, branded surfaces |
| `--color-brand-primary-dark` | **Brand Slate Shadow** | `#2C3E60` | `44, 62, 96` | 3D bottom lip & pressed/hover border for Brand Slate elements |
| `--color-brand-primary-tint` | **Brand Slate Tint** | `#E8EDF5` | `232, 237, 245` | Soft brand surface fills, active nav backgrounds |
| `--color-brand-accent` | **Action Orange** | `#FF9428` | `255, 148, 40` | Eye-catching primary CTA buttons, key highlights, interactive focal points |
| `--color-brand-accent-dark` | **Action Orange Shadow** | `#D9730D` | `217, 115, 13` | 3D bottom lip & pressed/hover border for Action Orange buttons |
| `--color-brand-accent-tint` | **Action Orange Tint** | `#FFF0DF` | `255, 240, 223` | Warm highlight badges, callout backgrounds |
| `--color-surface-canvas` | **Snow** | `#FFFFFF` | `255, 255, 255` | Primary page & card background |
| `--color-text-primary` | **Eel** | `#4B4B4B` | `75, 75, 75` | Primary headings and body text (softer than `#000000`) |

### 2.2 Neutrals & Surfaces
| Token | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--color-surface-subtle` | **Polar** | `#F7F7F7` | Subtle section backgrounds, disabled button fills, hover states |
| `--color-border-default` | **Swan** | `#E5E5E5` | Default 2px card borders, dividers, progress track background |
| `--color-border-strong` | **Hare** | `#AFAFAF` | Disabled text, secondary icons, muted placeholders |
| `--color-text-secondary` | **Wolf** | `#777777` | Subtitles, helper copy, metadata, captions |
| `--color-text-inverse` | **Snow** | `#FFFFFF` | Text on solid colored buttons and banners |

### 2.3 Semantic & Gamification Accents
Each accent color pairs a **fill** with a **darker 3D lip** and an optional **soft tint** for feedback banners or selected states:

| Role | Name | Fill Hex | 3D Lip / Dark | Soft Tint | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Info / Interactive** | **Macaw** | `#1CB0F6` | `#1899D6` | `#DDF4FF` | Selected answer tiles, links, secondary CTAs, "Freeze" states |
| **Error / Hearts** | **Cardinal** | `#FF4B4B` | `#EA2B2B` | `#FFDFE0` | Wrong answers, hearts/lives, destructive actions |
| **Success** | **Feather Green** | `#58CC02` | `#58A700` | `#D7FFB8` | Correct answers, lesson complete, primary CTA |
| **Gold / XP / Crown** | **Bee** | `#FFC800` | `#E5A400` | `#FFF5CC` | XP rewards, crowns, golden achievements, Super highlights |
| **Streak / Flame** | **Fox** | `#FF9600` | `#E07B00` | `#FFE8CC` | Daily streaks, combo multipliers, urgency cues |
| **Gems / Magic** | **Beetle** | `#CE82FF` | `#A559D9` | `#F3E5FF` | Gems/currency, bonus challenges, legendary tiers |
| **Deep Contrast** | **Humpback / Navy** | `#042C60` | `#021B3D` | `#E6EEF8` | High-contrast marketing banners, dark promo cards |

---

## 3. Typography

Duolingo pairs a bespoke, expressive display typeface (**Feather Bold**) with a clean, geometric rounded sans-serif (**DIN Next Rounded** / **Duolingo Sans**) for UI and body text.

### Font Stacks & Open-Source Substitutes
Since Feather Bold and DIN Next Rounded are proprietary, use these open-source Google Fonts equivalents when building web apps:
- **Display / Brand Headlines:** `'Feather', 'Fredoka', 'Baloo 2', 'Nunito', sans-serif`
- **UI / Body / Labels:** `'DIN Next Rounded', 'Nunito', 'Varela Round', sans-serif`

### Type Scale
| Token | Size | Line Height | Weight | Tracking | Case & Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` | `64px` (`4rem`) | `1.05` | `700`–`800` | `-0.02em` | Hero display only. Lowercase preferred for short punchy phrases (≤10 words). |
| `display-lg` | `48px` (`3rem`) | `1.10` | `700`–`800` | `0` | Section headers. Often set in `#3F5783` (Brand) or `#FF9428` (Accent). |
| `heading-md` | `32px` (`2rem`) | `1.20` | `700` | `0` | Page titles, modal headers, lesson prompts. |
| `heading-sm` | `19px` (`1.1875rem`) | `1.40` | `700` | `0` | Card titles, question prompts, banner headlines. |
| `body-lg` | `17px` (`1.0625rem`) | `1.41` | `500` | `0` | Primary body copy, answer choices. Cap prose width at `45ch`–`60ch`. |
| `body-sm` | `15px` (`0.9375rem`) | `1.40` | `500` | `0` | Secondary descriptions, helper text. |
| `label-cta` | `15px` (`0.9375rem`) | `1.00` | `700`–`800` | `0.05em` (`0.8px`) | **ALL CAPS** for primary/secondary buttons and nav pills. |
| `label-micro` | `13px` (`0.8125rem`) | `1.20` | `700` | `0.04em` | **ALL CAPS** for badges, streak counters, XP pills, language tags. |

### Typography Rules
- **Never mix display and UI faces in the same sentence.** Keep `Feather`/`Fredoka` for short, bold headlines and `DIN Round`/`Nunito` for everything else.
- **Avoid light weights (`< 400`).** Rounded typefaces lose legibility and warmth below weight `500` in UI contexts.

---

## 4. Shape, Borders & Tactile Elevation

Instead of traditional Gaussian drop shadows (`box-shadow: 0 4px 12px rgba(...)`), this system uses **hard-edged 3D bottom lips** and **2px solid borders**.

### Border Radii
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--radius-sm` | `8px` | Small inline badges, tooltips, checkboxes |
| `--radius-md` | `12px` | Buttons, input fields, compact option tiles |
| `--radius-lg` | `16px` | Standard cards, answer tiles, modal dialogs |
| `--radius-xl` | `20px` | Feature promo cards, lesson path containers |
| `--radius-pill` | `9999px` | Progress bars, status chips, avatar frames, circular path nodes |

### Tactile 3D Button & Card Physics
- **Resting state:** `border: 2px solid <border-color>; border-bottom-width: 4px;` (or `box-shadow: 0 4px 0 <lip-color>;`).
- **Hover state:** Slight brightness lift (`filter: brightness(1.04)` or background tint `#F7F7F7` on white buttons).
- **Active / Pressed state:** Collapse the 4px lip and translate downward so the element physically seats into the page:
  ```css
  transform: translateY(2px);
  box-shadow: 0 2px 0 <lip-color>;
  /* Or for full press: */
  transform: translateY(4px);
  box-shadow: 0 0 0 <lip-color>;
  ```

---

## 5. Spacing & Layout Grid

- **Base Unit:** `4px` (`0.25rem`), with primary layout steps on an `8px` rhythm (`8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`).
- **Lesson / Focus Canvas:** Centered single-column container (`max-width: 600px`–`680px`) with generous breathing room (`24px`–`32px` padding) and zero visual clutter.
- **Dashboard / App Shell:** Clean 2- or 3-column layout (`240px` left navigation rail, flexible center learning path, `320px`–`360px` right gamification sidebar for Streaks, XP, Leaderboards, and Daily Quests).
- **Whitespace:** Keep at least 30–40% open `#FFFFFF` canvas around interactive clusters so bold colors never feel overwhelming.

---

## 6. Core Components

### 6.1 Primary Tactile Button (Accent CTA)
Designed to immediately draw the eye using the warm orange accent:
- **Background:** `#FF9428` (Action Orange)
- **Text:** `#FFFFFF`, `15px`, `font-weight: 800`, `text-transform: uppercase`, `letter-spacing: 0.8px`
- **Radius:** `12px` (or `16px` for hero CTAs)
- **Padding:** `14px 24px` (minimum `48px` touch height)
- **3D Lip:** `box-shadow: 0 4px 0 #D9730D`
- **Pressed:** `transform: translateY(4px); box-shadow: none;`

### 6.2 Branded & Secondary Tactile Buttons
- **Branded Solid:** `background: #3F5783` (Brand Slate), `box-shadow: 0 4px 0 #2C3E60`, `color: #FFFFFF` — ideal for secondary flows, navigation actions, and branded CTAs.
- **Outline / Neutral:**
  - **Background:** `#FFFFFF`
  - **Border:** `2px solid #E5E5E5`
  - **3D Lip:** `box-shadow: 0 4px 0 #E5E5E5`
  - **Text:** `#3F5783` (Brand Slate) or `#4B4B4B` (Eel), `15px`, `font-weight: 700`, `uppercase`
  - **Hover:** `background: #F7F7F7`

### 6.3 Disabled Button
- **Background:** `#E5E5E5`
- **Text:** `#AFAFAF`
- **3D Lip:** None (`box-shadow: none`, flat)
- **Cursor:** `not-allowed`

### 6.4 Lesson Option / Answer Tile
Used for multiple-choice questions, word banks, and flashcards:
- **Default:** `background: #FFFFFF`, `border: 2px solid #E5E5E5`, `box-shadow: 0 2px 0 #E5E5E5`, `border-radius: 16px`, `padding: 16px 20px`.
- **Selected:** `background: #DDF4FF`, `border-color: #84D8FF`, `box-shadow: 0 2px 0 #84D8FF`, `color: #1899D6`.
- **Correct:** `background: #D7FFB8`, `border-color: #58CC02`, `box-shadow: 0 2px 0 #58CC02`, `color: #58A700`.
- **Incorrect:** `background: #FFDFE0`, `border-color: #FF4B4B`, `box-shadow: 0 2px 0 #FF4B4B`, `color: #EA2B2B`.

### 6.5 Gamified Progress Bar
- **Track:** `height: 16px`, `background: #E5E5E5`, `border-radius: 9999px`, `overflow: hidden`.
- **Fill:** `background: #58CC02`, `border-radius: 9999px`, `transition: width 350ms cubic-bezier(0.34, 1.56, 0.64, 1)`.
- **Gloss Highlight:** A subtle `4px` inner pill strip near the top of the fill (`background: rgba(255, 255, 255, 0.25)`) to give the bar a juicy, dimensional sheen.

### 6.6 Feedback Banner (Bottom Sheet / Footer)
Replaces standard toast notifications during active lessons:
- **Success Banner:** Full-width `#D7FFB8` background, `#58A700` bold headline (`"Great job!"` / `"Nicely done!"`), circular checkmark icon, and `#58CC02` `CONTINUE` button.
- **Error Banner:** Full-width `#FFDFE0` background, `#EA2B2B` bold headline (`"Correct solution:"`) with clear explanation text, and `#FF4B4B` `GOT IT` button.

### 6.7 Status & Gamification Pills
- **Streak:** Flame icon in `#FF9600` + bold tabular count.
- **Gems:** Faceted gem icon in `#1CB0F6` or `#CE82FF` + bold count.
- **Hearts:** Heart icon in `#FF4B4B` + remaining count.

---

## 7. Illustration, Iconography & Mascot Guidelines

- **Geometric Construction:** Build illustrations and custom icons from **rounded rectangles, circles, and rounded triangles** with consistent corner rounding.
- **Flat Vector + Clean Blocking:** Use bold, saturated flat fills from the palette (`#58CC02`, `#1CB0F6`, `#FFC800`, `#CE82FF`, `#FF9600`) without muddy gradients or photorealistic textures.
- **Iconography:** Use thick-stroke (`2px`–`2.5px` rounded caps/joins) or filled rounded icons. Never use ultra-thin `1px` wireframe icons.
- **Mascot Integration:** Characters (like Duo) are active emotional participants—celebrating wins, cheering on streaks, or reacting playfully to idle states—never static decorative stickers.

---

## 8. Motion & Micro-Interactions

Motion should feel **snappy, springy, and rewarding**:
- **Button Press:** `100ms ease-out` depression on `:active`.
- **Progress & XP Gains:** Spring easing (`cubic-bezier(0.34, 1.56, 0.64, 1)`) so bars overshoot slightly and settle with energy.
- **Milestone Celebration:** Brief scale-pop (`scale(0.9) -> scale(1.08) -> scale(1)`) + burst particles in `#FFC800`, `#58CC02`, and `#1CB0F6`.
- **Error Shake:** Quick horizontal `4px` damped shake (`250ms`) on wrong answer submission.
- **Accessibility:** Respect `prefers-reduced-motion: reduce` by replacing spring/shake animations with instant opacity or color transitions.

---

## 9. Voice & Microcopy

- **Short & Conversational:** Write like a supportive coach, not a textbook.
- **Action-Oriented CTAs:** `"GET STARTED"`, `"CONTINUE"`, `"CHECK"`, `"PRACTICE AGAIN"`.
- **Celebrate Small Wins:** Treat every completed step or 3-day streak as worth celebrating.
- **Kind Humor:** Playful nudges are welcome, but never belittle learners for making mistakes.

---

## 10. CSS Design Tokens (Copy-Paste Starter)

```css
:root {
  /* Brand */
  --brand-primary: #3f5783;
  --brand-primary-dark: #2c3e60;
  --brand-primary-tint: #e8edf5;

  --brand-accent: #ff9428;
  --brand-accent-dark: #d9730d;
  --brand-accent-tint: #fff0df;

  /* Semantic Success (Feather Green) */
  --duo-green: #58cc02;
  --duo-green-dark: #58a700;
  --duo-green-light: #89e219;
  --duo-green-tint: #d7ffb8;

  /* Neutrals */
  --duo-snow: #ffffff;
  --duo-polar: #f7f7f7;
  --duo-swan: #e5e5e5;
  --duo-hare: #afafaf;
  --duo-wolf: #777777;
  --duo-eel: #4b4b4b;

  /* Semantic & Gamification */
  --duo-blue: #1cb0f6;
  --duo-blue-dark: #1899d6;
  --duo-blue-tint: #ddf4ff;

  --duo-red: #ff4b4b;
  --duo-red-dark: #ea2b2b;
  --duo-red-tint: #ffdfe0;

  --duo-yellow: #ffc800;
  --duo-yellow-dark: #e5a400;

  --duo-orange: #ff9600;
  --duo-orange-dark: #e07b00;

  --duo-purple: #ce82ff;
  --duo-purple-dark: #a559d9;

  --duo-navy: #042c60;

  /* Typography */
  --font-display: 'Feather', 'Fredoka', 'Baloo 2', 'Nunito', sans-serif;
  --font-body: 'DIN Next Rounded', 'Nunito', 'Varela Round', sans-serif;

  /* Radii */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-pill: 9999px;

  /* Borders & Tactile Shadows */
  --border-width: 2px;
  --shadow-tactile-sm: 0 2px 0;
  --shadow-tactile-md: 0 4px 0;

  /* Motion */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-press: 100ms;
  --duration-progress: 350ms;
}
```
