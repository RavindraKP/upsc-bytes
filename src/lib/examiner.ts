/**
 * "Outsmart the Examiner": the paper-setter as a clever, slightly mischievous opponent.
 * Humour stays about the exam itself and appears only at the edges (session ends, traps, empty states).
 */

export const TRAP_NAME: Record<string, string> = {
  statements: 'The Half-True Statement',
  how_many: 'The Counting Trap',
  pairs: 'The Sneaky Pair',
  statement_pair: 'The Fake Explanation',
  single: 'The Almost-Right Option'
};

function pick<T>(list: T[], seed: number): T {
  return list[Math.abs(Math.floor(seed)) % list.length];
}

export function sessionLine(g: { correct: number; answered: number; cardsCleared: number; trapsSpotted: number; newWeakSpots: number }, seed = Date.now()): string {
  const ratio = g.answered ? g.correct / g.answered : 0;
  if (g.cardsCleared >= 3) return pick([
    `${g.cardsCleared} weak spots cleared. The Examiner is mildly annoyed.`,
    `${g.cardsCleared} old mistakes fixed. The Examiner was counting on those.`
  ], seed);
  if (g.trapsSpotted >= 3) return pick([
    `${g.trapsSpotted} traps spotted. The Examiner is rewriting his notes.`,
    `You saw through ${g.trapsSpotted} traps. Somewhere, a paper-setter sighs.`
  ], seed);
  if (ratio >= 0.8) return pick([
    'A strong session. The Examiner will have to try harder.',
    'Clean work. The Examiner is reaching for a harder question.'
  ], seed);
  if (g.newWeakSpots > 0) return pick([
    `${g.newWeakSpots} new weak spot${g.newWeakSpots === 1 ? '' : 's'} caught today, which is good: better here than on 23 May.`,
    `Every mistake today is one the Examiner can't use on exam day. ${g.newWeakSpots} captured.`
  ], seed);
  return 'Session done. Small steps, every day, are how this exam is won.';
}

export function trapLine(pattern: string, correct: boolean): string | null {
  if (pattern === 'single') return correct ? null : 'The Almost-Right Option got you. The real answer was next door.';
  const name = TRAP_NAME[pattern];
  return correct ? `+1 trap spotted: ${name}.` : `${name} got you this time. It won't next time.`;
}

export const CONFIDENT_MISTAKE_LINE =
  "You were sure about this one. Confident mistakes are the most worth fixing, and they're corrected best right now. It comes back first tomorrow.";

export interface Lesson {
  id: string;
  pattern: string | null; // null = strategy lesson without a drill
  title: string;
  hook: string;
  points: string[];
  exampleQid?: string;
  walkthrough?: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'half-true',
    pattern: 'statements',
    title: TRAP_NAME.statements,
    hook: 'Most statements are almost right. One word makes them wrong.',
    points: [
      'Judge each statement on its own before looking at the options.',
      'Watch the absolute words: only, all, always, never, binding, exclusively.',
      'If you are sure one statement is wrong, cross out every option that contains it.',
      'Often you can reach the answer while still unsure about one statement.'
    ],
    exampleQid: 'pol-018',
    walkthrough: [
      'Statement 1: the President sets up the Finance Commission every five years or earlier. True.',
      'Statement 2: "binding". The Commission only recommends. False, and the absolute word was the trap.',
      'Statement 3: Article 280. True.',
      'Cross out every option containing 2. Only "1 and 3 only" remains.'
    ]
  },
  {
    id: 'counting',
    pattern: 'how_many',
    title: TRAP_NAME.how_many,
    hook: '"How many of the above" removes elimination. You have to know each item.',
    points: [
      'Mark each item true, false or unsure. Count only what you are sure of.',
      'If exactly one item is unsure, your answer is one of two options: a 50% chance.',
      'Under Prelims marking a 50% chance is well worth attempting.',
      'If two or more items are unsure, your chance falls quickly. Consider skipping.'
    ],
    exampleQid: 'pol-019',
    walkthrough: [
      'Education: moved to the Concurrent List by the 42nd Amendment. Yes.',
      'Forests: also moved by the 42nd Amendment. Yes.',
      'Police: State List. No.',
      'Marriage and divorce: Concurrent List. Yes. Count: three.'
    ]
  },
  {
    id: 'sneaky-pair',
    pattern: 'pairs',
    title: TRAP_NAME.pairs,
    hook: 'One pair is usually a near-miss: two similar things swapped.',
    points: [
      'Check each pair against the definition you know, not against the other pairs.',
      'Look for twins: prohibition and certiorari, the 73rd and 74th Amendments, Articles 32 and 226.',
      'A pair that is "almost right" is wrong.'
    ],
    exampleQid: 'pol-008',
    walkthrough: [
      'Habeas corpus produces a detained person. Correct.',
      'Mandamus commands a public duty. Correct.',
      'Quo warranto questions a claim to public office. Correct.',
      'Stopping a pending case is prohibition, not certiorari. The twin was swapped. Three pairs are correct.'
    ]
  },
  {
    id: 'fake-explanation',
    pattern: 'statement_pair',
    title: TRAP_NAME.statement_pair,
    hook: 'Both statements can be true while the second does not explain the first.',
    points: [
      'Step 1: judge Statement I alone. Step 2: judge Statement II alone.',
      'Only if both are true, ask: does II answer "why is I true?"',
      'Read it as "I is true because II". If that sentence sounds wrong, II does not explain I.'
    ],
    exampleQid: 'pol-009',
    walkthrough: [
      'I: High Courts have wider writ power. True.',
      'II: Article 226 allows writs "for any other purpose". True.',
      'Test: "High Courts have wider writ power because Article 226 allows writs for any other purpose." That works, so II explains I.'
    ]
  },
  {
    id: 'almost-right',
    pattern: 'single',
    title: TRAP_NAME.single,
    hook: 'The wrong options are neighbours of the right one: the next Article, the next Amendment, the next year.',
    points: [
      'Recall the answer before you read the options, then look for it.',
      'Expect neighbours: Article 15 vs 17, the 42nd vs 44th Amendment, 1949 vs 1950.',
      'If two options look right, the question usually hinges on the exact number or date.'
    ],
    exampleQid: 'pol-016',
    walkthrough: [
      'Recall first: "armed rebellion" came after the Emergency, to prevent misuse.',
      'The 42nd Amendment was passed during the Emergency, so it is the neighbour trap.',
      'The 44th Amendment (1978) is the answer.'
    ]
  },
  {
    id: 'when-to-attempt',
    pattern: null,
    title: 'When to attempt',
    hook: 'Negative marking rewards smart attempts, not timid ones.',
    points: [
      'A right answer earns 2 marks; a wrong one costs 0.66.',
      'On average, attempting pays off whenever your chance of being right is above 25%.',
      'Eliminate even one option and a guess among the remaining three is worth taking on average.',
      'Your Progress screen shows how often your "Sure" and "Fairly sure" answers are actually right. Trust the numbers, not the feeling.'
    ]
  }
];
