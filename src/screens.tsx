import { useMemo, useState } from 'react';
import type { Answer, AppState, Band, Confidence, Mode, Profile, Question, Reason } from './lib/types';
import { bank, syllabusMap } from './lib/bank';
import {
  activeCards,
  confidenceStats,
  daysUntil,
  diagnosticSet,
  dueCards,
  expectedNetMarks,
  onCardRecall,
  onWrongAnswer,
  patternStats,
  practiceSet,
  questionIndex,
  readiness,
  sectionStats,
  setReason,
  topicPracticeSet
} from './lib/model';
import { track } from './lib/analytics';
import { QuestionView } from './components/QuestionView';

export { bank };
const QIDX = questionIndex(bank);
const SECTION = Object.fromEntries(bank.sections.map((s) => [s.id, s.name]));
const PATTERN = Object.fromEntries(bank.patterns.map((p) => [p.id, p.name]));

export const BAND_LABEL: Record<Band, string> = {
  building: 'Building',
  within_reach: 'Within reach',
  competitive: 'Competitive'
};
const BAND_TEXT: Record<Band, string> = {
  building: 'Your estimated Polity accuracy is below 50%. Focus on the weakest sections first.',
  within_reach: 'Your estimated Polity accuracy is 50–65%. A typical cut-off needs about 65% accuracy on the questions you attempt.',
  competitive: 'Your estimated Polity accuracy is 65% or more, the level a typical cut-off needs. Keep revising so it holds.'
};

type Update = (fn: (s: AppState) => AppState) => void;

function pct(x: number | null): string {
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

interface Item {
  q: Question;
  mode: Mode;
}

function recordAnswer(s: AppState, item: Item, chosen: number | null, confidence: Confidence | null, timeMs: number): AppState {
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

/* ---------------- Daily session ---------------- */

export function Session({ state, update, onDone, focus }: { state: AppState; update: Update; onDone: () => void; focus?: { topicId: string; label: string } }) {
  const items = useMemo<Item[]>(() => {
    if (focus) return topicPracticeSet(syllabusMap, bank, focus.topicId, 10).map((q) => ({ q, mode: 'practice' as Mode }));
    const now = Date.now();
    const due = dueCards(bank, state.cards, now).slice(0, 10).map((c) => ({ q: QIDX[c.qid], mode: 'review' as Mode }));
    const exclude = new Set(due.map((d) => d.q.id));
    const practice = practiceSet(bank, state.answers, exclude, 10, now).map((q) => ({ q, mode: 'practice' as Mode }));
    return [...due, ...practice];
  }, []);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [startTs] = useState(() => Date.now());

  if (items.length === 0) {
    return (
      <section className="screen">
        <h1>Nothing due right now</h1>
        <p className="lead">You've practised every available question recently. More subjects and questions are on the way.</p>
        <button className="primary wide" onClick={onDone}>Back to home</button>
      </section>
    );
  }

  if (done) {
    const mine = state.answers.filter((a) => a.ts >= startTs);
    const c = mine.filter((a) => a.correct).length;
    return (
      <section className="screen">
        <h1>Session complete</h1>
        <div className="tiles">
          <div className="tile"><span>Correct</span><b>{c} / {mine.length}</b></div>
          <div className="tile"><span>Weak spots due</span><b>{dueCards(bank, state.cards, Date.now()).length}</b></div>
        </div>
        <button className="primary wide" onClick={onDone}>See my readiness</button>
      </section>
    );
  }

  const item = items[i];
  return (
    <section className="screen">
      {focus && <p className="hint">Practising: {focus.label} and linked topics</p>}
      <div className="progressbar" aria-label={`Item ${i + 1} of ${items.length}`}>
        <i style={{ width: `${(i / items.length) * 100}%` }} />
      </div>
      <QuestionView
        q={item.q}
        label={item.mode === 'review' ? 'Weak spot review' : 'Practice'}
        sectionName={SECTION[item.q.section]}
        patternName={PATTERN[item.q.pattern]}
        showFeedback
        onSubmit={(chosen, conf, t) => update((s) => recordAnswer(s, item, chosen, conf, t))}
        onReason={(r: Reason) => update((s) => track({ ...s, cards: setReason(s.cards, item.q.id, r) }, 'wrong_reason_tagged', { qid: item.q.id, reason: r }))}
        onNext={() => {
          if (i + 1 < items.length) setI(i + 1);
          else {
            update((s) => track(s, 'session_completed', { items: items.length, reviews: items.filter((x) => x.mode === 'review').length, focus_topic: focus?.topicId ?? null }));
            setDone(true);
          }
        }}
        nextLabel={i + 1 < items.length ? 'Next' : 'Finish session'}
      />
    </section>
  );
}

/* ---------------- Home ---------------- */

export function Home({ state, onStart, go }: { state: AppState; onStart: () => void; go: (t: 'map' | 'weak' | 'progress') => void }) {
  const now = Date.now();
  const r = readiness(bank, state.answers);
  const due = dueCards(bank, state.cards, now).length;
  const active = activeCards(bank, state.cards).length;
  const days = state.profile ? daysUntil(state.profile.examDate, now) : 0;
  return (
    <section className="screen">
      <p className="eyebrow">{days} days to Prelims</p>
      <div className={`band ${r.band ?? 'none'}`}>
        <span className="bandlabel">Polity readiness</span>
        {r.band ? (
          <>
            <b>{BAND_LABEL[r.band]}</b>
            <p>{BAND_TEXT[r.band]}</p>
          </>
        ) : (
          <>
            <b>Not enough answers yet</b>
            <p>Answer {r.needed} more question{r.needed === 1 ? '' : 's'} to see your band.</p>
          </>
        )}
      </div>
      <button className="primary wide big" onClick={onStart}>
        Start today's session
        <small>{due > 0 ? `${due} weak spot${due === 1 ? '' : 's'} due + ` : ''}10 practice questions · about 15 minutes</small>
      </button>
      <div className="tiles">
        <button className="tile link" onClick={() => go('weak')}><span>Weak spots</span><b>{active}</b></button>
        <button className="tile link" onClick={() => go('progress')}><span>Questions answered</span><b>{state.answers.filter((a) => a.chosen !== null).length}</b></button>
      </div>
      <button className="ghost wide" onClick={() => go('map')}>Open my Polity syllabus map</button>
      <p className="note">Polity is the first subject. Economy, Environment and Modern History are coming next.</p>
    </section>
  );
}

/* ---------------- Weak spots ---------------- */

const REASON_LABEL: Record<Reason, string> = {
  didnt_know: "Didn't know",
  confused: 'Confused two things',
  misread: 'Misread',
  guessed: 'Guessed'
};

export function WeakSpots({ state, onReview }: { state: AppState; onReview: () => void }) {
  const now = Date.now();
  const cards = activeCards(bank, state.cards);
  const due = dueCards(bank, state.cards, now).length;
  const graduated = Object.values(state.cards).filter((c) => c.graduated).length;
  const groups = bank.sections
    .map((s) => ({ s, list: cards.filter((c) => QIDX[c.qid].section === s.id) }))
    .filter((g) => g.list.length > 0);
  return (
    <section className="screen">
      <h1>My weak spots</h1>
      <p className="lead">
        Facts you got wrong come back after 1, 3, 7 and 21 days. Recall one correctly at its 21-day review and it graduates.
        {graduated > 0 && ` ${graduated} graduated so far.`}
      </p>
      {due > 0 && <button className="primary wide" onClick={onReview}>Review {due} due now</button>}
      {groups.length === 0 && <p className="empty">No weak spots yet. Wrong answers will appear here as short fact cards.</p>}
      {groups.map(({ s, list }) => (
        <div key={s.id} className="group">
          <h2>{s.name}</h2>
          <ul className="cards">
            {list.map((c) => {
              const days = Math.ceil((c.due - now) / 86400000);
              return (
                <li key={c.qid}>
                  <p>{QIDX[c.qid].card}</p>
                  <span className="meta">
                    {days <= 0 ? 'Due now' : `Due in ${days} day${days === 1 ? '' : 's'}`} · Missed {c.misses}×
                    {c.reason && ` · ${REASON_LABEL[c.reason]}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---------------- Progress ---------------- */

export function Progress({ state, onReset }: { state: AppState; onReset: () => void }) {
  const r = readiness(bank, state.answers);
  const secs = sectionStats(bank, state.answers);
  const pats = patternStats(bank, state.answers);
  const conf = confidenceStats(state.answers);
  const [confirm, setConfirm] = useState(false);
  const net = expectedNetMarks(r.accuracy);
  return (
    <section className="screen">
      <h1>My progress</h1>
      <div className="tiles">
        <div className="tile"><span>Estimated accuracy</span><b>{pct(r.accuracy)}</b></div>
        <div className="tile"><span>Net marks per attempted question</span><b>{net.toFixed(2)}</b></div>
      </div>
      <p className="hint small">A typical cut-off needs about 1.07 net marks per attempted question (roughly 65% accuracy).</p>

      <h2>By section</h2>
      <table className="stats">
        <thead><tr><th>Section</th><th>Answered</th><th>Accuracy</th></tr></thead>
        <tbody>
          {bank.sections.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{secs[s.id].attempted}</td>
              <td><Bar v={secs[s.id].raw} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>By question pattern</h2>
      <table className="stats">
        <thead><tr><th>Pattern</th><th>Answered</th><th>Accuracy</th></tr></thead>
        <tbody>
          {bank.patterns.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{pats[p.id].attempted}</td>
              <td><Bar v={pats[p.id].raw} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>How reliable is your confidence?</h2>
      <ul className="conflist">
        {(['sure', 'fairly', 'guess'] as const).map((k) => (
          <li key={k}>
            <b>{k === 'sure' ? 'Sure' : k === 'fairly' ? 'Fairly sure' : 'Guess'}</b>
            {conf[k].attempted === 0
              ? <span>No answers yet</span>
              : <span>Right {pct(conf[k].raw)} of the time ({conf[k].attempted} answers)</span>}
          </li>
        ))}
      </ul>
      <p className="hint small">Under Prelims marking, attempting a question pays off on average when your chance of being right is above 25%.</p>

      <div className="danger">
        {!confirm ? (
          <button className="ghost" onClick={() => setConfirm(true)}>Reset all my data</button>
        ) : (
          <div className="confirm">
            <p>This deletes your answers, weak spots and progress on this device. Continue?</p>
            <button className="ghost" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="primary" onClick={onReset}>Yes, reset</button>
          </div>
        )}
      </div>
    </section>
  );
}

function Bar({ v }: { v: number | null }) {
  if (v === null) return <span className="muted">–</span>;
  const cls = v >= 0.65 ? 'good' : v >= 0.5 ? 'mid' : 'low';
  return (
    <span className="barwrap">
      <span className="bar"><i className={cls} style={{ width: `${Math.round(v * 100)}%` }} /></span>
      <span className="barnum">{pct(v)}</span>
    </span>
  );
}
