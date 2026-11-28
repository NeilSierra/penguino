import type { QuestionType } from '@/types/quiz';

export const DEFAULT_MASTER_PROMPT = `You are an expert educator and quiz designer. Generate a study quiz in valid JSON format based on the lecture notes, PowerPoint (PPT/PDF), or topic that I am uploading/attaching alongside this prompt (and any extra notes below).

### OUTPUT FORMAT
Provide a downloadable \`.json\` file (if your chat interface supports file downloads) AND output the raw JSON inside a \`\`\`json code block with this exact structure:

\`\`\`json
{
  "title": "Subject - Lesson - Term (include Prelim, Midterm, or Finals if applicable; otherwise Subject - Lesson)",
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

Field rules:
- \`title\`: Formatted as \`Subject - Lesson - Term\` (include \`Prelim\`, \`Midterm\`, or \`Finals\` if applicable; otherwise \`Subject - Lesson\`).
- \`description\`: A concise 1-sentence summary of what the quiz covers.
- \`type\` must be one of: \`multiple_choice\`, \`identification\`, \`enumeration\`
- For \`multiple_choice\` AND \`identification\`: ALWAYS provide 3 plausible wrong answers in \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` so that identification questions can be converted into multiple-choice questions and vice versa.
- For \`enumeration\`: Separate each required item in \`answer\` using \` | \` (e.g., "Item 1 | Item 2 | Item 3"), and leave \`distractor_1\`, \`distractor_2\`, and \`distractor_3\` as empty strings \`""\`.
- For \`identification\`: If multiple exact phrasings/acronyms are acceptable, separate them with \` | \` in \`answer\` (e.g., "DNA | Deoxyribonucleic Acid").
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

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Multiple Choice',
  identification: 'Identification',
  enumeration: 'Enumeration',
};

export function buildPrompt(params: {
  template: string;
  count: number | 'max';
  selectedTypes: QuestionType[];
  topicOrNotes: string;
}): string {
  const { template, count, selectedTypes, topicOrNotes } = params;
  const resolvedCount =
    count === 'max'
      ? 'Maximum possible (cover all key concepts from the source material thoroughly without filler)'
      : String(count);

  const typesList =
    selectedTypes.length > 0
      ? selectedTypes.map((t) => `${QUESTION_TYPE_LABELS[t]} (\`${t}\`)`).join(', ')
      : 'Multiple Choice (`multiple_choice`)';

  const resolvedTopic =
    topicOrNotes.trim() ||
    'Use the lecture notes, PowerPoint (PPT/PDF), or topic files I uploaded alongside this prompt.';

  return template
    .replace('{{QUESTION_COUNT}}', resolvedCount)
    .replace('{{QUESTION_TYPES}}', typesList)
    .replace('{{TOPIC_OR_NOTES}}', resolvedTopic);
}
