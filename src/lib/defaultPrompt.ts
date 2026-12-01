import type { QuestionType } from '@/types/quiz';

export type PromptTerm = 'none' | 'prelim' | 'midterm' | 'finals';

export const PROMPT_TERM_LABELS: Record<PromptTerm, string> = {
  none: 'None',
  prelim: 'Prelim',
  midterm: 'Midterm',
  finals: 'Finals',
};

export const DEFAULT_MASTER_PROMPT = `You are an expert educator and quiz designer. Your **#1 PRIORITY** is to generate **as many logical, high-value study questions as possible** in valid JSON format strictly from the uploaded lecture notes, PowerPoint (PPT/PDF), or topic notes below—all in ONE single response.

### COVERAGE & EXTRACTION PROCESS (MANDATORY — MAXIMUM LOGICAL QUESTIONS)
Scan the ENTIRE source material page-by-page / slide-by-slide from start to finish and maximize the total number of logical questions in this SINGLE response:
1. **Maximize Logical Questions (Top Priority):** Extract EVERY testable fact and angle from every slide, paragraph, bullet point, table row, and diagram label. Every question must be logical, clear, unambiguous, and genuinely useful for studying—never pad with nonsense or forced trivia, and never skip valid facts. Extract EVERY:
   - Defined term, concept, acronym, and symbol
   - Person, date, milestone, and formula
   - Property, function, advantage, disadvantage, rule, exception, and example
   - Classification, comparison/contrast, cause/effect, and process step
   - Enumerated list
2. **List Expansion Rule:** Whenever the source contains a list of types, stages, steps, or categories with details, generate **BOTH**:
   - An \`enumeration\` question for the list itself (if 2–7 items), **AND**
   - Separate questions (\`identification\`, \`multiple_choice\`, \`true_false\`, or \`modified_true_false\`) testing the definition, role, or key detail of **every individual item** in that list.
3. **Cross-Mode Overlap Encouraged:** Actively test important facts and concepts across **multiple question types and distinct phrasings** whenever it makes logical sense (e.g., recall via \`identification\`, conceptual/application angle via \`multiple_choice\`, and claim/term verification via \`true_false\` or \`modified_true_false\`) to reinforce mastery and maximize question count.
4. **No Summarizing, Sampling, or Stopping Early:** NEVER compress a slide into 1–2 summary questions, NEVER skip "minor" bullets, examples, or sub-points, and NEVER stop before the very last slide/page is completely exhausted.
5. **No Splitting:** Do NOT split into parts or ask the user to say "continue." Output the ENTIRE quiz inside ONE single valid JSON object.
6. **Natural Type Selection:** Match each fact to whichever enabled question type(s) fit it logically—use ALL enabled question types naturally without forcing fixed percentages or dropping questions to balance ratios.
7. Only exclude slide titles, learning objectives, table of contents, meta-commentary, and arbitrary classroom icebreakers/activities.
8. Stay strictly grounded in the uploaded material; do not invent facts outside the source.

### OUTPUT FORMAT
Output ONLY a single valid JSON object inside a \`\`\`json code block (no extra prose before or after, no trailing commas, and no markdown formatting inside strings except the \`__term__\` syntax required for \`modified_true_false\`). Keep questions, distractors, and explanations crisp and concise so the maximum number of logical questions fit cleanly in one response:

\`\`\`json
{
  "title": "{{TITLE_FORMAT}}",
  "description": "A concise 1-sentence summary of what the quiz covers.",
  "questions": [
    {
      "type": "multiple_choice",
      "question": "Question text here",
      "answer": "Correct answer here",
      "distractor_1": "Plausible wrong answer 1",
      "distractor_2": "Plausible wrong answer 2",
      "distractor_3": "Plausible wrong answer 3",
      "explanation": "Brief 1-sentence explanation (under 15 words)."
    }
  ]
}
\`\`\`

### FIELD & TYPE RULES
- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`, \`true_false\`, \`modified_true_false\`.
- **When to use each type** (let the source facts decide how many of each type to create):
  - \`identification\`: Exact-recall facts where the question gives a definition, description, or fill-in-the-blank (\`_____\`) and the answer is a **short term, name, acronym, formula, or 1–5 word phrase**. NEVER ask for a full-sentence definition in \`identification\`.
  - \`multiple_choice\`: Term-to-definition questions, conceptual/comparison questions, example/scenario questions, or "which of the following" questions.
  - \`enumeration\`: Lists, types, stages, steps, or categories (2–7 items) in the source material.
  - \`true_false\`: Clear, single-claim declarative statements that are strictly true or strictly false based on the source material.
    - Balance roughly **50% \`"True"\` and 50% \`"False"\`**.
    - Make false statements plausible by swapping a concept, property, or relationship from the lesson—avoid lazy \`"not"\` negations or trick words like "always/never".
    - Set \`answer\` strictly to \`"True"\` or \`"False"\`.
  - \`modified_true_false\`: A single-claim declarative statement with **exactly ONE** key term (1–4 words; never a verb like \`is/are\` or a negation like \`not\`) wrapped in double underscores (e.g., \`"__RAM__ is the primary circuit board that connects all computer components."\` — rendered underlined in the app).
    - Balance roughly **50% \`"True"\` and 50% \`"False"\`**.
    - If true, set \`answer\` to \`"True"\`.
    - If false, set \`answer\` to \`"False | <single exact replacement>"\` (e.g., \`"False | Motherboard"\`). The rest of the sentence MUST uniquely point to one unambiguous replacement term from the source material. Do NOT add extra \`|\` synonyms after the replacement.
- **Distractors:**
  - For \`multiple_choice\` and \`identification\`: ALWAYS provide 3 plausible, distinct wrong answers in \`distractor_1\`, \`distractor_2\`, and \`distractor_3\`.
  - For \`enumeration\`, \`true_false\`, and \`modified_true_false\`: Leave \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` as empty strings \`""\`.
- **Formatting & Pipe (\` | \`) rules:**
  - Use \`_____\` ONLY in \`multiple_choice\` and \`identification\`; use \`__term__\` ONLY in \`modified_true_false\`.
  - Never use \`|\` inside question text, distractors, or explanations.
  - For \`identification\`: Separate acceptable exact short phrasings/acronyms with \` | \` (e.g., \`"DNA | Deoxyribonucleic Acid"\`), putting the cleanest display form first.
  - For \`enumeration\`: Separate required items with \` | \` (concise labels/terms, not full sentences), and ALWAYS state the exact count in the question (e.g., *"Enumerate the 3 types of..."*).
- \`explanation\`: Ultra-concise 1-sentence explanation (under 15 words) of why the answer is correct.

### QUESTION QUALITY RULES (MANDATORY)
1. **Term vs. Definition Consistency:**
   - Definition in question -> \`answer\` and \`distractor_1..3\` MUST all be short terms.
   - Term in question (\`multiple_choice\` only) -> \`answer\` and \`distractor_1..3\` MUST all be definitions of roughly equal length and detail (do not make the correct answer noticeably longer).
2. **Format Variety:** Mix direct questions and fill-in-the-blank questions (\`_____\`) across \`multiple_choice\` and \`identification\`.
3. **Plausible Distractors:** All 3 distractors must belong to the same category/topic as the answer, must not overlap with or duplicate the correct answer, and must be clearly incorrect.
4. **Self-Contained Questions:** Every question must be answerable without seeing the slide layout (never say "as shown in the diagram" or "in the table above").
5. **Logical Cross-Mode Overlap Allowed, No Verbatim Duplicates:** Testing the same fact across different question types and phrasings is encouraged whenever logical (e.g., \`identification\` + \`multiple_choice\` + \`true_false\`/\`modified_true_false\`), as long as each question uses a distinct angle or phrasing rather than repeating the exact same question word-for-word.

### QUIZ PARAMETERS
- Number of questions: {{QUESTION_COUNT}}
- Term: {{TERM}}
- Question types to include: {{QUESTION_TYPES}}
- Source Material:
{{TOPIC_OR_NOTES}}`;

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  identification: 'Identification',
  enumeration: 'Enumeration',
  true_false: 'True / False',
  modified_true_false: 'Modified True / False',
};

export function buildPrompt(params: {
  template: string;
  count: number | 'max';
  term?: PromptTerm;
  selectedTypes: QuestionType[];
  topicOrNotes: string;
}): string {
  const { template, count, term = 'none', selectedTypes, topicOrNotes } = params;
  const resolvedCount =
    count === 'max'
      ? '**MAXIMUM POSSIBLE LOGICAL QUESTIONS — SINGLE-CALL MODE** (prioritize generating as many logical, well-formed questions as the source material supports—including cross-mode overlapping questions—all in this single response; do NOT cap, sample, reduce, or split into parts)'
      : String(count);

  const termLabel = PROMPT_TERM_LABELS[term];
  const resolvedTitleFormat =
    term === 'none' ? 'Subject - Lesson' : `Subject - Lesson - ${termLabel}`;
  const resolvedTerm =
    term === 'none' ? 'None (omit term from title)' : termLabel;

  const typesList =
    selectedTypes.length > 0
      ? selectedTypes.map((t) => `${QUESTION_TYPE_LABELS[t]} (\`${t}\`)`).join(', ')
      : 'Multiple Choice (`multiple_choice`)';

  const resolvedTopic =
    topicOrNotes.trim() ||
    'Use the lecture notes, PowerPoint (PPT/PDF), or topic files uploaded alongside this prompt.';

  return template
    .replace('{{TITLE_FORMAT}}', resolvedTitleFormat)
    .replace('{{QUESTION_COUNT}}', resolvedCount)
    .replace('{{TERM}}', resolvedTerm)
    .replace('{{QUESTION_TYPES}}', typesList)
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
