import type { QuestionType } from '@/types/quiz';

export type PromptTerm = 'none' | 'prelim' | 'midterm' | 'finals';

export const PROMPT_TERM_LABELS: Record<PromptTerm, string> = {
  none: 'None',
  prelim: 'Prelim',
  midterm: 'Midterm',
  finals: 'Finals',
};

export const DEFAULT_MASTER_PROMPT = `You are an expert educator and quiz designer. Generate a comprehensive study quiz in valid JSON format strictly from the uploaded lecture notes, PowerPoint (PPT/PDF), or topic notes below.

### COVERAGE & EXTRACTION PROCESS (MANDATORY)
Before writing questions, scan the ENTIRE source material page-by-page / slide-by-slide from start to finish:
1. Extract EVERY defined term, concept, acronym, person, date, formula, classification, process, rule, cause/effect, and enumerated list in the source material.
2. Actively route extracted facts, properties, and relationships into ALL enabled question types below—do NOT dump almost everything into \`multiple_choice\` and \`identification\`.
3. Only exclude slide titles, learning objectives, table of contents, meta-commentary, and arbitrary classroom icebreakers/activities.
4. Stay strictly grounded in the uploaded material; do not invent facts outside the source.
5. If the quiz is too large to fit in one response, DO NOT drop terms—output Part 1 as valid JSON and tell me to say "continue" for the remaining slides/sections.

### OUTPUT FORMAT
Output ONLY a single valid JSON object inside a \`\`\`json code block (no extra prose before or after—except a 1-line "Say continue for Part 2" note if splitting—no trailing commas, and no markdown formatting inside strings except the \`__term__\` syntax required for \`modified_true_false\`):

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
      "explanation": "Concise 1-sentence explanation of why the answer is correct."
    }
  ]
}
\`\`\`

### FIELD & TYPE RULES
- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`, \`true_false\`, \`modified_true_false\`.
- **Target Distribution (IMPORTANT):** Actively distribute extracted concepts across ALL enabled types using roughly these proportions (adjusting \`enumeration\` based on how many lists exist in the source):
{{TARGET_DISTRIBUTION}}
- **When to use each type:**
  - \`identification\`: Exact-recall facts where the question gives a definition, description, or fill-in-the-blank (\`_____\`) and the answer is a **short term, name, acronym, formula, or 1–5 word phrase**. NEVER ask for a full-sentence definition in \`identification\`.
  - \`multiple_choice\`: Term-to-definition questions, conceptual/comparison questions, or "which of the following" questions.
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
- \`explanation\`: 1 concise sentence explaining why the answer is correct.

### QUESTION QUALITY RULES (MANDATORY)
1. **Term vs. Definition Consistency:**
   - Definition in question -> \`answer\` and \`distractor_1..3\` MUST all be short terms.
   - Term in question (\`multiple_choice\` only) -> \`answer\` and \`distractor_1..3\` MUST all be definitions of roughly equal length and detail (do not make the correct answer noticeably longer).
2. **Format Variety:** Mix direct questions and fill-in-the-blank questions (\`_____\`) across \`multiple_choice\` and \`identification\`.
3. **Plausible Distractors:** All 3 distractors must belong to the same category/topic as the answer, must not overlap with or duplicate the correct answer, and must be clearly incorrect.
4. **Self-Contained Questions:** Every question must be answerable without seeing the slide layout (never say "as shown in the diagram" or "in the table above").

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

function buildTargetDistribution(selectedTypes: QuestionType[]): string {
  const types: QuestionType[] =
    selectedTypes.length > 0 ? selectedTypes : ['multiple_choice'];

  if (
    types.length === 5 &&
    types.includes('multiple_choice') &&
    types.includes('identification') &&
    types.includes('true_false') &&
    types.includes('modified_true_false') &&
    types.includes('enumeration')
  ) {
    return [
      '  - `multiple_choice`: ~25%',
      '  - `identification`: ~25%',
      '  - `true_false`: ~20%',
      '  - `modified_true_false`: ~20%',
      '  - `enumeration`: ~10% (all eligible lists of 2–7 items)',
    ].join('\n');
  }

  const hasEnum = types.includes('enumeration');
  const nonEnum = types.filter((t) => t !== 'enumeration');

  if (nonEnum.length === 0) {
    return '  - `enumeration`: 100% (all eligible lists of 2–7 items)';
  }

  const remainingPct = hasEnum ? 90 : 100;
  const perType = Math.round(remainingPct / nonEnum.length);
  const lines = nonEnum.map((t) => `  - \`${t}\`: ~${perType}%`);
  if (hasEnum) {
    lines.push('  - `enumeration`: ~10% (all eligible lists of 2–7 items)');
  }
  return lines.join('\n');
}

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
      ? 'Maximum possible (extract every term, concept, and list from all slides/pages)'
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
    .replace('{{TARGET_DISTRIBUTION}}', buildTargetDistribution(selectedTypes))
    .replace('{{QUESTION_COUNT}}', resolvedCount)
    .replace('{{TERM}}', resolvedTerm)
    .replace('{{QUESTION_TYPES}}', typesList)
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
