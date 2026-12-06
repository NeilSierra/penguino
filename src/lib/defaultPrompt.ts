import type { QuestionType } from '@/types/quiz';

export type PromptTerm = 'none' | 'prelim' | 'midterm' | 'finals';

export type PromptQuestionMode = 'terms_definitions' | 'situational';

export const PROMPT_TERM_LABELS: Record<PromptTerm, string> = {
  none: 'None',
  prelim: 'Prelim',
  midterm: 'Midterm',
  finals: 'Finals',
};

export const PROMPT_QUESTION_MODE_LABELS: Record<PromptQuestionMode, string> = {
  terms_definitions: 'Terms & Definitions',
  situational: 'Situational',
};

export const DEFAULT_MASTER_PROMPT = `You are an expert educator and quiz designer. Generate a well-structured, high-value study quiz in valid JSON format strictly from the uploaded lecture notes, PowerPoint (PPT/PDF), or topic notes below—all in ONE single response.

### COVERAGE & EXTRACTION PROCESS
Scan the ENTIRE source material page-by-page / slide-by-slide from start to finish so no important concept is missed:
1. **Complete Term, Brand & Tool Coverage (No Missed Entities):** Cover EVERY key term, concept, acronym, symbol, **brand, tool, software, application, platform, or framework** mentioned in the source material. Do not skip tools, apps, or named examples that students are expected to recognize.
2. **Balanced, Non-Bloated Question Count:** Write one clear, well-crafted question per distinct fact, term, or concept. Do NOT pad with forced trivia or repeat the exact same minor fact across multiple question types. Keep light overlap only for major concepts or lists where a second angle genuinely helps studying.
3. **List Expansion Rule:** Whenever the source contains a list of types, stages, steps, or categories with details, generate:
   - An \`enumeration\` question for the list itself (if 2–7 items and \`enumeration\` is enabled in \`{{QUESTION_TYPES}}\`), **AND**
   - Separate questions (using only enabled types in \`{{QUESTION_TYPES}}\`) for individual items that have their own distinct definition, role, or use case.
4. **No Stopping Early or Splitting:** Cover the entire document from the first slide/page to the last without summarizing away whole sections. Output the ENTIRE quiz inside ONE single valid JSON object.
5. **Natural Type Selection:** Match each fact to whichever enabled question type fits it best, using all enabled types naturally.
6. Only exclude slide titles, learning objectives, table of contents, meta-commentary, and arbitrary classroom icebreakers/activities.
7. Stay strictly grounded in the uploaded material; do not invent facts outside the source.

### OUTPUT FORMAT
Output ONLY a single valid JSON object inside a \`\`\`json code block (no extra prose before or after, no trailing commas, and no markdown formatting inside strings except the \`__term__\` syntax required for \`modified_true_false\`). Keep questions, distractors, and explanations crisp and concise so the full quiz fits cleanly in one valid JSON response:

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
- Generate **ONLY** the question types listed in \`{{QUESTION_TYPES}}\`.
- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`, \`true_false\`, \`modified_true_false\`.
- Always follow the \`{{QUESTION_STYLE}}\` mode across **all** enabled question types (for example, if Situational ONLY is active, frame even \`identification\`, \`true_false\`, and \`modified_true_false\` questions around realistic scenarios/use cases).
- **When to use each type** (let the source facts decide how many of each type to create):
  - \`identification\`: Exact-recall facts where the question gives a definition, description, use case, or fill-in-the-blank (\`_____\`) and the answer is a **short term, brand, tool, name, acronym, formula, or 1–5 word phrase**. NEVER ask for a full-sentence definition in \`identification\`.
  - \`multiple_choice\`: **Default to asking for the term, brand, tool, or concept** (give the definition, role, or scenario in the question, and put short terms/names in \`answer\` and \`distractor_1..3\`). Use term-to-definition questions only occasionally when natural. Also great for comparison or scenario questions.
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
  - For \`enumeration\`: Separate required items with \` | \` (concise labels/terms, not full sentences; do NOT include numbering like \`1.\` or bullets inside items), and ALWAYS state the exact count in the question (e.g., *"Enumerate the 3 types of..."*).
- \`explanation\`: Ultra-concise 1-sentence explanation (under 15 words) of why the answer is correct.

### QUESTION QUALITY RULES (MANDATORY)
1. **Ask for the Term by Default (Term vs. Definition Consistency):**
   - Prefer giving the definition, description, or scenario in the question so \`answer\` and \`distractor_1..3\` are **short terms, brands, tools, or names** (avoid making every MC question ask for a long sentence definition).
   - If a \`multiple_choice\` question occasionally puts the term in the question, \`answer\` and \`distractor_1..3\` MUST all be definitions of roughly equal length and detail (never make the correct answer noticeably longer).
2. **Format Variety:** Mix direct questions and fill-in-the-blank questions (\`_____\`) across \`multiple_choice\` and \`identification\`.
3. **Plausible Distractors:** All 3 distractors must belong to the same category/topic as the answer, must not overlap with or duplicate the correct answer, and must be clearly incorrect.
4. **Self-Contained Questions:** Every question must be answerable without seeing the slide layout (never say "as shown in the diagram" or "in the table above").
5. **No Verbatim Duplicates:** Never repeat the exact same question word-for-word; keep overlap light and limited to major concepts or lists.

### QUIZ PARAMETERS
- Number of questions: {{QUESTION_COUNT}}
- Term: {{TERM}}
- Question types to include: {{QUESTION_TYPES}}
- Question style / mode: {{QUESTION_STYLE}}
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
  questionModes?: PromptQuestionMode[];
  topicOrNotes: string;
}): string {
  const {
    template,
    count,
    term = 'none',
    selectedTypes,
    questionModes = ['terms_definitions', 'situational'],
    topicOrNotes,
  } = params;
  const resolvedCount =
    count === 'max'
      ? 'Complete coverage in ONE response — cover every distinct term, concept, brand, tool, and list from the source material cleanly without padding or bloated repetition.'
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

  const hasTerms = questionModes.includes('terms_definitions');
  const hasSituational = questionModes.includes('situational');
  const resolvedStyle =
    hasTerms && hasSituational
      ? 'Mixed (Terms & Definitions + Situational) — include both direct term/definition recall questions and realistic situational/scenario-based application questions.'
      : hasSituational
      ? 'Situational ONLY — frame every question as a realistic scenario, mini-case, or applied situation testing how the term, tool, or concept is used in context. Do NOT write plain "What is X?" definition questions.'
      : 'Terms & Definitions ONLY — focus strictly on direct definitions, terminology, tools/brands, concepts, and factual recall. Do NOT include situational or scenario-based story questions.';

  const resolvedTopic =
    topicOrNotes.trim() ||
    'Use the lecture notes, PowerPoint (PPT/PDF), or topic files uploaded alongside this prompt.';

  return template
    .replace('{{TITLE_FORMAT}}', resolvedTitleFormat)
    .replace('{{QUESTION_COUNT}}', resolvedCount)
    .replace('{{TERM}}', resolvedTerm)
    .replace('{{QUESTION_TYPES}}', typesList)
    .replace('{{QUESTION_STYLE}}', resolvedStyle)
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
