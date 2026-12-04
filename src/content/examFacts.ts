/* Facts about the exam that change from year to year. Each has a source and a verified flag.
   CLAUDE.md content rule 4: check every one against a current official source before release. */
export interface ExamFact {
  value: number;
  label: string;
  source: string;
  /** False until someone has checked the value against the official source. */
  verified: boolean;
}

export const EXAM_FACTS: Record<'generalCutoffLastYear', ExamFact> = {
  generalCutoffLastYear: {
    value: 92.66,
    label: 'General cut-off for Prelims 2025 (General Studies Paper I, out of 200)',
    source: 'UPSC, CSE 2025 category-wise cut-off marks, released 9 March 2026 (upsc.gov.in). Checked 4 Dec 2026.',
    verified: true
  }
};

export function cutoffLine(): string {
  return `The general cut-off for Prelims 2025 was ${EXAM_FACTS.generalCutoffLastYear.value} out of 200.`;
}
