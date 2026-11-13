import { useMemo, useState } from 'react';
import type { Answer, AppState, Band, Confidence, Mode, Profile, Question } from './lib/types';
import { bank } from './lib/bank';
import { diagnosticSet, onCardRecall, onWrongAnswer, questionIndex } from './lib/model';
import { track } from './lib/analytics';
import { QuestionView } from './components/QuestionView';

export { bank };
export const QIDX = questionIndex(bank);
export const SECTION = Object.fromEntries(bank.sections.map((s) => [s.id, s.name]));
export const PATTERN = Object.fromEntries(bank.patterns.map((p) => [p.id, p.name]));

export const BAND_LABEL: Record<Band, string> = {
  building: 'Building',
  within_reach: 'Within reach',
  competitive: 'Competitive'
};
export const BAND_TEXT: Record<Band, string> = {
  building: 'Your estimated Polity accuracy is below 50%. Focus on the weakest sections first.',
  within_reach: 'Your estimated Polity accuracy is 50–65%. A typical cut-off needs about 65% accuracy on the questions you attempt.',
  competitive: 'Your estimated Polity accuracy is 65% or more, the level a typical cut-off needs. Keep revising so it holds.'
};

export type Update = (fn: (s: AppState) => AppState) => void;

export function pct(x: number | null): string {
  return x === null ? '–' : `${Math.round(x * 100)}%`;
}

/* ---------------- Onboarding ---------------- */

export function Onboarding({ update }: { update: Update }) {
  const [p, setP] = useState<Profile>({ examDate: '2027-05-23', attempt: '2', hours: '4-6', medium: 'English', working: false });
  return (
    <section className="screen">
      <h1>Know where you stand for Prelims</h1>
      <p className="lead">Four quick questions, then a 12-question Polity check. It takes about 10 minutes.</p>
      <div className="form">
        <label htmlFor="exam">Your Prelims date</label>
        <input id="exam" type="date" value={p.examDate} onChange={(e) => setP({ ...p, examDate: e.target.value })} />

        <span className="label">Which attempt is this?</span>
        <div className="seg" role="group" aria-label="Attempt">
          {(['1', '2', '3+'] as const).map((a) => (
            <button key={a} className={p.attempt === a ? 'on' : ''} onClick={() => setP({ ...p, attempt: a })}>
              {a === '1' ? 'First' : a === '2' ? 'Second' : 'Third or more'}
            </button>
          ))}
        </div>

        <label htmlFor="hours">Study hours a day</label>
        <select id="hours" value={p.hours} onChange={(e) => setP({ ...p, hours: e.target.value })}>
          <option value="0-2">Up to 2 hours</option>
          <option value="2-4">2 to 4 hours</option>
          <option value="4-6">4 to 6 hours</option>
          <option value="6+">More than 6 hours</option>
        </select>

        <span className="label">Are you working alongside your preparation?</span>
        <div className="seg" role="group" aria-label="Working">
          <button className={!p.working ? 'on' : ''} onClick={() => setP({ ...p, working: false })}>No</button>
          <button className={p.working ? 'on' : ''} onClick={() => setP({ ...p, working: true })}>Yes</button>
        </div>

        <span className="label">Medium for the exam</span>
        <div className="seg" role="group" aria-label="Medium">
          {(['English', 'Hindi'] as const).map((m) => (
            <button key={m} className={p.medium === m ? 'on' : ''} onClick={() => setP({ ...p, medium: m })}>{m}</button>
          ))}
        </div>
        {p.medium === 'Hindi' && <p className="hint small">Questions are in English for now. Hindi is coming; your answer helps us prioritise it.</p>}
      </div>
      <button
        className="primary wide"
        onClick={() => update((s) => track({ ...s, profile: p }, 'onboarding_completed', { ...p }))}
      >
        Start the Polity check
      </button>
    </section>
  );
}

/* ---------------- Runner shared by diagnostic and sessions ---------------- */

export interface Item {
  q: Question;
  mode: Mode;
}

export function recordAnswer(s: AppState, item: Item, chosen: number | null, confidence: Confidence | null, timeMs: number): AppState {
  const now = Date.now();
  const correct = chosen === item.q.answer;
  const ans: Answer = { qid: item.q.id, chosen, correct, confidence, mode: item.mode, ts: now, timeMs };
  let cards = s.cards;
  if (item.mode === 'review') cards = onCardRecall(cards, item.q.id, correct, now);
  else if (chosen !== null && !correct) cards = onWrongAnswer(cards, item.q.id, now);
  const next = { ...s, answers: [...s.answers, ans], cards };
  return track(next, 'question_answered', {
    qid: item.q.id,
    section: item.q.section,
    pattern: item.q.pattern,
    mode: item.mode,
    correct,
    skipped: chosen === null,
    confidence,
    time_ms: timeMs
  });
}

/* ---------------- Diagnostic ---------------- */

export function Diagnostic({ state, update, onDone }: { state: AppState; update: Update; onDone: () => void }) {
  const items = useMemo(() => diagnosticSet(bank, 12).map((q) => ({ q, mode: 'diagnostic' as Mode })), []);
  const [i, setI] = useState(0);
  const [finished, setFinished] = useState(false);
  const startTs = useMemo(() => Date.now(), []);

  if (finished) {
    const mine = state.answers.filter((a) => a.mode === 'diagnostic' && a.ts >= startTs);
    return <DiagnosticSummary answers={mine} onDone={onDone} />;
  }
  const item = items[i];
  return (
    <section className="screen">
      <div className="progressbar" aria-label={`Question ${i + 1} of ${items.length}`}>
        <i style={{ width: `${(i / items.length) * 100}%` }} />
      </div>
      <p className="hint">Question {i + 1} of {items.length}. Explanations come at the end.</p>
      <QuestionView
        q={item.q}
        sectionName={SECTION[item.q.section]}
        patternName={PATTERN[item.q.pattern]}
        showFeedback={false}
        onSubmit={(chosen, conf, t) => update((s) => recordAnswer(s, item, chosen, conf, t))}
        onNext={() => {
          if (i + 1 < items.length) setI(i + 1);
          else {
            update((s) => track({ ...s, diagnosticDone: true }, 'diagnostic_completed'));
            setFinished(true);
          }
        }}
      />
    </section>
  );
}

function DiagnosticSummary({ answers, onDone }: { answers: Answer[]; onDone: () => void }) {
  const correct = answers.filter((a) => a.correct).length;
  const wrong = answers.filter((a) => a.chosen !== null && !a.correct).length;
  const net = correct * 2 - wrong * 0.66;
  return (
    <section className="screen">
      <h1>Your Polity check</h1>
      <div className="tiles">
        <div className="tile"><span>Correct</span><b>{correct} / {answers.length}</b></div>
        <div className="tile"><span>Net marks</span><b>{net.toFixed(2)}</b></div>
      </div>
      <p className="lead">
        Every question you got wrong is now a weak-spot card. Your readiness band appears once you've answered {20} questions,
        so your first daily session will unlock it.
      </p>
      <h2>Review your answers</h2>
      <ul className="review">
        {answers.map((a) => {
          const q = QIDX[a.qid];
          return (
            <li key={a.qid + a.ts} className={a.correct ? 'ok' : a.chosen === null ? 'skip' : 'bad'}>
              <p className="rq">{q.stem.split('\n')[0]}</p>
              <p className="ra">
                {a.chosen === null ? 'Skipped' : a.correct ? 'Correct' : `Your answer: ${q.options[a.chosen].text}`}
                {!a.correct && <> · Correct: {q.options[q.answer].text}</>}
              </p>
              {!a.correct && <p className="rf">{q.card}</p>}
            </li>
          );
        })}
      </ul>
      <button className="primary wide" onClick={onDone}>Go to my home screen</button>
    </section>
  );
}

