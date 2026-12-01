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
1. Extract EVERY defined term, concept, acronym, person, date, formula, classification, process, and enumerated list in the source material.
2. Generate at least one question for EVERY extracted item—do NOT summarize, sample, or skip minor terms.
3. Only exclude slide titles, learning objectives, table of contents, meta-commentary, and arbitrary classroom icebreakers/activities.
4. Stay strictly grounded in the uploaded material; do not invent facts outside the source.
5. If the quiz is too large to fit in one response, DO NOT drop terms—output Part 1 as valid JSON and tell me to say "continue" for the remaining slides/sections.

### OUTPUT FORMAT
Output ONLY a single valid JSON object inside a \`\`\`json code block (no extra prose before or after, no trailing commas, no markdown formatting inside strings):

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
- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`, \`true_false\`.
- **When to use each type:**
  - \`identification\`: Use for exact-recall facts where the question gives a definition, description, or fill-in-the-blank (\`_____\`) and the answer is a **short term, name, acronym, formula, or 1–5 word phrase**. NEVER ask for a full-sentence definition in \`identification\`.
  - \`multiple_choice\`: Use for term-to-definition questions, conceptual/comparison questions, or "which of the following" questions.
  - \`enumeration\`: Use for any list, types, stages, steps, or categories (2 to 7 items) in the source material.
  - \`true_false\`: Use for clear, unambiguous declarative statements that are strictly true or strictly false based on the source material. Set \`answer\` strictly to \`"True"\` or \`"False"\`.
- **Distractors:**
  - For BOTH \`multiple_choice\` and \`identification\`: ALWAYS provide 3 plausible, distinct wrong answers in \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` (so \`identification\` can be converted to \`multiple_choice\`).
  - For \`enumeration\` and \`true_false\`: Leave \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` as empty strings \`""\`.
- **Pipe (\` | \`) rules:**
  - Never use \`|\` inside normal question text, distractors, or explanations.
  - For \`identification\`: If multiple exact short phrasings/acronyms are acceptable, separate them with \` | \` (e.g., \`"DNA | Deoxyribonucleic Acid"\`), putting the cleanest/shortest display form first.
  - For \`enumeration\`: Separate each required item with \` | \` (e.g., \`"Item 1 | Item 2 | Item 3"\`). Keep each item concise (term/short phrase, not full sentences), and ALWAYS state the exact count in the question (e.g., *"Enumerate the 3 types of..."*).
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
    .replace('{{QUESTION_COUNT}}', resolvedCount)
    .replace('{{TERM}}', resolvedTerm)
    .replace('{{QUESTION_TYPES}}', typesList)
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
