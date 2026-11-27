export const DEFAULT_MASTER_PROMPT = `You are an expert educator and quiz designer. Generate a study quiz in valid CSV format based on the lecture notes, PowerPoint (PPT/PDF), or topic that I am uploading/attaching alongside this prompt (and any extra notes below).

### OUTPUT FORMAT (STRICT CSV)
Output ONLY a raw CSV code block with these exact 7 headers:
type,question,answer,distractor_1,distractor_2,distractor_3,explanation

- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`
- Wrap any field containing commas, quotes, or newlines in double quotes (""). Escape internal quotes by doubling them ("""").
- For \`multiple_choice\` AND \`identification\`: ALWAYS provide 3 plausible wrong answers in \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` so that identification questions can be converted into multiple-choice questions and vice versa.
- For \`enumeration\`: Separate each required item in \`answer\` using \` | \` (e.g., "Item 1 | Item 2 | Item 3"), and leave \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` empty.
- For \`identification\`: If multiple exact phrasings/acronyms are acceptable, separate them with \` | \` in \`answer\` (e.g., "CPU | Central Processing Unit").
- \`explanation\`: Provide a concise 1-sentence explanation of why the answer is correct.

### QUESTION QUALITY RULES (MANDATORY)
1. **Term vs. Definition Consistency**:
   - When asking by definition (giving the meaning in the question), ALL choices (\`answer\` and \`distractor_1..3\`) MUST be terms.
   - When asking by term (giving the term in the question), ALL choices (\`answer\` and \`distractor_1..3\`) MUST be definitions.
2. **Question Formats**:
   - Mix normal direct questions and fill-in-the-blank questions (using \`_____\`) for both \`multiple_choice\` and \`identification\`.
3. **Plausible Distractors**:
   - All wrong choices (\`distractor_1..3\`) MUST be closely related to the same concept/category as the correct answer so wrong answers are not obvious.
4. **No Illogical Examples**:
   - Do NOT include classroom examples, sample scenarios, or example activities unless they are strictly logical and necessary to test understanding of the concept.
5. **Pedagogical Value**:
   - Always check that each question is logical to ask and genuinely helps the learner master the lesson.
6. **No Lesson Objectives**:
   - Do NOT include lesson objectives, meta-commentary, or learning goals as quiz questions.

### QUIZ PARAMETERS
- Number of questions: {{QUESTION_COUNT}}
- Question types to include: {{QUESTION_TYPES}}
- Source Material (Lecture Notes / PPT / Topic uploaded alongside this prompt):
{{TOPIC_OR_NOTES}}`;

export type TypeMixOption =
  | 'balanced'
  | 'mostly_mc'
  | 'mostly_id'
  | 'include_enum'
  | 'mc_only';

export const TYPE_MIX_LABELS: Record<TypeMixOption, string> = {
  balanced: 'Balanced (Multiple Choice, Identification, Enumeration)',
  mostly_mc: 'Mostly Multiple Choice + Identification',
  mostly_id: 'Mostly Identification + Multiple Choice',
  include_enum: 'All Three Types (Equal Mix)',
  mc_only: 'Multiple Choice Only',
};

export const TYPE_MIX_SHORT_LABELS: Record<TypeMixOption, string> = {
  balanced: 'Balanced Mix',
  mostly_mc: 'Mostly MC',
  mostly_id: 'Mostly ID',
  include_enum: 'All 3 Equal',
  mc_only: 'MC Only',
};

export function buildPrompt(params: {
  template: string;
  count: number;
  typeMix: TypeMixOption;
  topicOrNotes: string;
}): string {
  const { template, count, typeMix, topicOrNotes } = params;
  const resolvedTopic =
    topicOrNotes.trim() ||
    'Use the lecture notes, PowerPoint (PPT/PDF), or topic files I uploaded alongside this prompt.';

  return template
    .replace('{{QUESTION_COUNT}}', String(count))
    .replace('{{QUESTION_TYPES}}', TYPE_MIX_LABELS[typeMix])
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
