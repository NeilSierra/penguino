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

export const DEFAULT_MASTER_PROMPT = `Create a clear, thorough exam in valid JSON strictly from the study material below, all in one response.

### GOALS
- Cover **every** term, concept, brand, tool, app, and key point in the notes—never skip any.
- If a term has multiple definitions, rules, or important points, feel free to make separate questions for each point so nothing is missed.
- Ask for the **term, brand, or tool** by default (give the definition, role, or scenario in the question, with short terms as the answer and distractors).
- Keep \`true_false\` simple and exam-like (~50% True, ~50% False by negating the statement or changing a key detail).
- Exclude cover/title/ending slides, lesson objectives, author/school/company branding, decorative graphics, and trivial questions asking for the main subject or software name of the entire deck—only test terms, tools, and concepts taught as lesson content.
- Use only the enabled question types in \`{{QUESTION_TYPES}}\` and follow the \`{{QUESTION_STYLE}}\` mode.

### JSON FORMAT
Output ONLY a single \`\`\`json code block (no extra text before or after):

\`\`\`json
{
  "title": "{{TITLE_FORMAT}}",
  "description": "1-sentence summary of the quiz.",
  "questions": [
    {
      "type": "multiple_choice",
      "question": "Question text here",
      "answer": "Correct answer",
      "distractor_1": "Wrong choice 1",
      "distractor_2": "Wrong choice 2",
      "distractor_3": "Wrong choice 3",
      "explanation": "1-sentence explanation."
    }
  ]
}
\`\`\`

### APP SYNTAX RULES
- **\`multiple_choice\` & \`identification\`**: Provide 3 plausible wrong choices in \`distractor_1..3\`. Use \`_____\` for fill-in-the-blank. For \`identification\`, separate accepted aliases with \` | \` (cleanest form first).
- **\`enumeration\`**: Leave \`distractor_1..3\` as \`""\`. State the count in the question (e.g., *"Enumerate the 3..."*) and separate items with \` | \` (no \`1.\` numbering).
- **\`true_false\`**: Leave \`distractor_1..3\` as \`""\`. Set \`answer\` to \`"True"\` or \`"False"\`.
- **\`modified_true_false\`**: Leave \`distractor_1..3\` as \`""\`. Wrap **one** key term in \`__double underscores__\`. Set \`answer\` to \`"True"\` or \`"False | <exact replacement>"\`.

### PARAMETERS
- Questions: {{QUESTION_COUNT}}
- Term: {{TERM}}
- Types: {{QUESTION_TYPES}}
- Mode: {{QUESTION_STYLE}}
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
      ? 'Cover every term, brand, tool, and key point in the notes cleanly in one response.'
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
