import { useMemo, useState } from 'react';
import type { AppState, Mode, Reason, SessionKind, StudyPlan } from '../lib/types';
import { bank, syllabusMap } from '../lib/bank';
import {
  SESSION_SIZE,
  activeCards,
  computeGains,
  confidenceStats,
  daysUntil,
  dueCards,
  expectedNetMarks,
  isConfidentMistake,
  patternSet,
  patternStats,
  practiceSet,
  prioritisedDueCards,
  prioritySections,
  readiness,
  reminderIcs,
  sectionStats,
  setReason,
  streak,
  studyMinutesByDay,
  topicPracticeSet,
  topicStates,
  weeklySectionChange
} from '../lib/model';
import { track } from '../lib/analytics';
import { LESSONS, TRAP_NAME, sessionLine } from '../lib/examiner';
import { QuestionView } from '../components/QuestionView';
import { BAND_LABEL, BAND_TEXT, Item, PATTERN, QIDX, SECTION, Update, pct, recordAnswer } from '../screens';

export interface SessionSpec {
  kind: SessionKind;
  topicId?: string;
  pattern?: string;
  label?: string;
  lessonId?: string;
}

const KIND_LABEL: Record<SessionKind, string> = {
  daily: "Today's session",
  quick: 'Quick 5',
  deep: 'Deep session',
  topic: 'Topic practice',
  pattern: 'Trap drill'
};

/* ---------------- Session (all kinds) ---------------- */

export function Session({ state, update, spec, onDone }: { state: AppState; update: Update; spec: SessionSpec; onDone: (next?: SessionSpec) => void }) {
  const [startTs] = useState(() => Date.now());
  const [before] = useState(() => ({ answers: state.answers, cards: state.cards }));
  const items = useMemo<Item[]>(() => {
    const now = Date.now();
    if (spec.kind === 'topic' && spec.topicId) return topicPracticeSet(syllabusMap, bank, spec.topicId, 10).map((q) => ({ q, mode: 'practice' as Mode }));
    if (spec.kind === 'pattern' && spec.pattern) return patternSet(bank, state.answers, spec.pattern, 5).map((q) => ({ q, mode: 'practice' as Mode }));
    const size = SESSION_SIZE[spec.kind as 'daily' | 'quick' | 'deep'];
    const due = prioritisedDueCards(bank, state.cards, state.answers, now).slice(0, size.reviews).map((c) => ({ q: QIDX[c.qid], mode: 'review' as Mode }));
    const exclude = new Set(due.map((d) => d.q.id));
    const practice = practiceSet(bank, state.answers, exclude, size.total - due.length, now).map((q) => ({ q, mode: 'practice' as Mode }));
    return [...due, ...practice];
  }, []);
  const [i, setI] = useState(0);
  const [onBreak, setOnBreak] = useState(false);
  const [tookBreak, setTookBreak] = useState(false);
  const [done, setDone] = useState(false);

  const finish = () => {
    update((s) => {
      const mine = s.answers.filter((a) => a.ts >= startTs);
      const r = readiness(bank, s.answers);
      const next: AppState = {
        ...s,
        sessions: [...s.sessions, { ts: Date.now(), kind: spec.kind, items: mine.length, correct: mine.filter((a) => a.correct).length, durationMs: Date.now() - startTs }],
        bandHistory: [...s.bandHistory, { ts: Date.now(), band: r.band, accuracy: r.accuracy }],
        lessonsDone: spec.lessonId && !s.lessonsDone.includes(spec.lessonId) ? [...s.lessonsDone, spec.lessonId] : s.lessonsDone
      };
      return track(next, 'session_completed', { kind: spec.kind, items: mine.length, topic: spec.topicId ?? null, pattern: spec.pattern ?? null });
    });
    setDone(true);
  };

  if (items.length === 0) {
    return (
      <section className="screen">
        <h1>Nothing to practise here yet</h1>
        <p className="lead">You've covered every available question recently. More questions are being added.</p>
        <button className="primary wide" onClick={() => onDone()}>Back</button>
      </section>
    );
  }

  if (done) {
    const mine = state.answers.filter((a) => a.ts >= startTs);
    const g = computeGains(syllabusMap, bank, before, { answers: state.answers, cards: state.cards }, mine);
    const delta = Math.round((g.readinessAfter - g.readinessBefore) * 1000) / 10;
    return (
      <section className="screen gain">
        <p className="eyebrow">{KIND_LABEL[spec.kind]} complete</p>
        <h1 className="gainline">{sessionLine(g, startTs)}</h1>
        <div className="tiles">
          <div className="tile"><span>Correct</span><b>{g.correct} / {g.answered}</b></div>
          <div className="tile"><span>Net marks</span><b>{g.net >= 0 ? '+' : ''}{g.net.toFixed(2)}</b></div>
          <div className="tile"><span>Weak spots cleared</span><b>{g.cardsCleared}</b></div>
          <div className="tile"><span>Traps spotted</span><b>{g.trapsSpotted}</b></div>
        </div>
        <ul className="gainlist">
          {g.topicsNowStrong.length > 0 && <li className="up">Now strong: {g.topicsNowStrong.join(', ')}</li>}
          {g.cardsGraduated > 0 && <li className="up">{g.cardsGraduated} weak spot{g.cardsGraduated === 1 ? '' : 's'} mastered for good</li>}
          {g.newWeakSpots > 0 && <li>{g.newWeakSpots} new weak spot{g.newWeakSpots === 1 ? '' : 's'} captured for revision</li>}
          <li className={delta > 0 ? 'up' : ''}>
            Polity accuracy estimate: {pct(g.readinessBefore)} → {pct(g.readinessAfter)}
            {delta !== 0 && ` (${delta > 0 ? '+' : ''}${delta} points)`}
          </li>
        </ul>
        <button className="primary wide" onClick={() => onDone()}>Done</button>
        {spec.kind !== 'quick' && <button className="ghost wide" onClick={() => onDone({ kind: 'quick' })}>One more Quick 5</button>}
      </section>
    );
  }

  if (onBreak) {
    return (
      <section className="screen breakscreen">
        <h1>Halfway. Take two minutes.</h1>
        <p className="lead">Stand up, stretch, drink some water. Short breaks in long sessions help you stay sharp for the second half.</p>
        <button className="primary wide" onClick={() => { setOnBreak(false); setTookBreak(true); }}>I'm back</button>
      </section>
    );
  }

  const item = items[i];
  const label = item.mode === 'review' ? (isConfidentMistake(state.answers, item.q.id) ? 'Confident mistake' : 'Weak spot review') : KIND_LABEL[spec.kind];
  return (
    <section className="screen">
      <div className="sessionhead">
        <span>{spec.label ?? KIND_LABEL[spec.kind]}</span>
        <span>{i + 1} / {items.length}</span>
      </div>
      <div className="progressbar" aria-label={`Item ${i + 1} of ${items.length}`}>
        <i style={{ width: `${(i / items.length) * 100}%` }} />
      </div>
      <QuestionView
        q={item.q}
        label={label}
        sectionName={SECTION[item.q.section]}
        patternName={PATTERN[item.q.pattern]}
        showFeedback
        onSubmit={(chosen, conf, t) => update((s) => recordAnswer(s, item, chosen, conf, t))}
        onReason={(r: Reason) => update((s) => track({ ...s, cards: setReason(s.cards, item.q.id, r) }, 'wrong_reason_tagged', { qid: item.q.id, reason: r }))}
        onNext={() => {
          if (i + 1 >= items.length) return finish();
          if (spec.kind === 'deep' && !tookBreak && i + 1 === Math.floor(items.length / 2)) setOnBreak(true);
          setI(i + 1);
        }}
        nextLabel={i + 1 < items.length ? 'Next' : 'See what I gained'}
      />
      <button className="textbtn" onClick={() => (state.answers.some((a) => a.ts >= startTs) ? finish() : onDone())}>End session here</button>
    </section>
  );
}

/* ---------------- Home ---------------- */

const STATUS_ORDER = ['strong', 'learning', 'weak', 'none'] as const;

export function Home({ state, start, go }: { state: AppState; start: (s: SessionSpec) => void; go: (v: string) => void }) {
  const now = Date.now();
  const r = readiness(bank, state.answers);
  const due = dueCards(bank, state.cards, now).length;
  const days = state.profile ? daysUntil(state.profile.examDate, now) : 0;
  const st = streak(state.sessions, now);
  const topics = topicStates(syllabusMap, bank, state.answers, state.cards);
  const counts = { strong: 0, learning: 0, weak: 0, none: 0 } as Record<(typeof STATUS_ORDER)[number], number>;
  let withQuestions = 0;
  for (const t of Object.values(topics)) if (t.status !== 'empty') { counts[t.status as keyof typeof counts]++; withQuestions++; }
  const lessonsDone = state.lessonsDone.length;
  return (
    <section className="screen">
      <div className="homehead">
        <div>
          <p className="eyebrow">{days} days to Prelims</p>
          <h1>{st > 0 ? `${st}-day streak` : 'Ready when you are'}</h1>
        </div>
        {state.plan.set && <span className="planchip">Today {state.plan.time}{state.plan.place ? ` · ${state.plan.place}` : ''}</span>}
      </div>

      <div className={`band ${r.band ?? 'none'}`}>
        <span className="bandlabel">Polity readiness</span>
        {r.band ? (<><b>{BAND_LABEL[r.band]}</b><p>{BAND_TEXT[r.band]}</p></>) : (<><b>Not enough answers yet</b><p>Answer {r.needed} more question{r.needed === 1 ? '' : 's'} to see your band.</p></>)}
      </div>

      <button className="lightup" onClick={() => go('map')} aria-label="Open the syllabus map">
        <span className="lightuphead"><b>Your syllabus is lighting up</b><span>{counts.strong} of {withQuestions} topics strong</span></span>
        <span className="segbar">
          {STATUS_ORDER.map((k) => counts[k] > 0 && <i key={k} className={`s-${k}`} style={{ flex: counts[k] }} />)}
        </span>
      </button>

      <button className="primary wide big" onClick={() => start({ kind: 'daily' })}>
        Start today's session
        <small>{due > 0 ? `${Math.min(due, 10)} weak spot${due === 1 ? '' : 's'} + ` : ''}practice · about 15 minutes</small>
      </button>
      <div className="duo">
        <button className="ghost" onClick={() => start({ kind: 'quick' })}><b>Quick 5</b><small>5 questions · on the go</small></button>
        <button className="ghost" onClick={() => start({ kind: 'deep' })}><b>Deep session</b><small>Up to 30 questions · about 45 min</small></button>
      </div>

      <button className="examiner" onClick={() => go('lessons')}>
        <span><b>Outsmart the Examiner</b><small>Learn the 5 traps UPSC uses, and when to attempt</small></span>
        <span className="count">{lessonsDone}/{LESSONS.length}</span>
      </button>

      {!state.plan.set && (
        <button className="nudge" onClick={() => go('plan')}>Set when and where you'll study each day. Students who decide this in advance follow through far more often.</button>
      )}
    </section>
  );
}

/* ---------------- Plan ---------------- */

export function Plan({ state, update, go }: { state: AppState; update: Update; go: (v: string) => void }) {
  const now = Date.now();
  const [p, setP] = useState<StudyPlan>(state.plan);
  const [saved, setSaved] = useState(false);
  const [icsMsg, setIcsMsg] = useState('');
  const days = state.profile ? daysUntil(state.profile.examDate, now) : 0;
  const focus = prioritySections(bank, state.answers, 3);
  const topics = topicStates(syllabusMap, bank, state.answers, state.cards);
  const weekAgo = now - 7 * 86400000;
  const thisWeek = state.sessions.filter((s) => s.ts > weekAgo).length;

  const save = () => {
    update((s) => track({ ...s, plan: { ...p, set: true } }, 'plan_set', { minutes: p.minutes, has_place: !!p.place }));
    setSaved(true);
  };
  const addToCalendar = () => {
    try {
      const blob = new Blob([reminderIcs({ ...p, set: true }, state.profile?.examDate ?? '2027-05-23')], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'prelims-daily-session.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setIcsMsg('Reminder file created. Open it to add a daily event to your calendar.');
      update((s) => track(s, 'calendar_reminder_added'));
    } catch {
      setIcsMsg('Your browser blocked the download here. It works in the installed app.');
    }
  };

  return (
    <section className="screen">
      <p className="eyebrow">{days} days to Prelims</p>
      <h1>My plan</h1>

      <div className="form">
        <span className="label">I will study in the app every day at</span>
        <input type="time" value={p.time} onChange={(e) => { setP({ ...p, time: e.target.value }); setSaved(false); }} aria-label="Study time" />
        <label htmlFor="place">in this place</label>
        <input id="place" placeholder="Library, metro, my desk" value={p.place} onChange={(e) => { setP({ ...p, place: e.target.value }); setSaved(false); }} />
        <span className="label">for</span>
        <div className="seg" role="group" aria-label="Minutes a day">
          {([5, 15, 45] as const).map((m) => (
            <button key={m} className={p.minutes === m ? 'on' : ''} onClick={() => { setP({ ...p, minutes: m }); setSaved(false); }}>{m} min</button>
          ))}
        </div>
        <button className="primary" onClick={save}>{saved || state.plan.set ? 'Plan saved' : 'Save my plan'}</button>
        {(saved || state.plan.set) && <button className="ghost" onClick={addToCalendar}>Add a daily reminder to my calendar</button>}
        {icsMsg && <p className="hint small">{icsMsg}</p>}
        <p className="hint small">Deciding exactly when and where you'll study makes you much more likely to do it.</p>
      </div>

      <h2>This week's priorities</h2>
      <p className="hint">Ranked by how much each section can add to your score: its weight in the paper × the gap in your accuracy.</p>
      <ol className="priorities">
        {focus.map((f) => {
          const toRead = syllabusMap.topics.filter((t) => t.section === f.id && (topics[t.id].status === 'weak' || topics[t.id].status === 'none')).slice(0, 3);
          return (
            <li key={f.id}>
              <b>{f.name}</b>
              <span className="hint small">Estimated accuracy {pct(f.accuracy)}</span>
              {toRead.length > 0 && <span className="small">Read in your own books: {toRead.map((t) => t.name).join(', ')}</span>}
            </li>
          );
        })}
      </ol>

      <div className="tiles">
        <div className="tile"><span>Sessions this week</span><b>{thisWeek} / 7</b></div>
        <button className="tile link" onClick={() => go('lessons')}><span>Examiner lessons</span><b>{state.lessonsDone.length} / {LESSONS.length}</b></button>
      </div>
    </section>
  );
}

/* ---------------- Outsmart the Examiner ---------------- */

export function Lessons({ state, update, start }: { state: AppState; update: Update; start: (s: SessionSpec) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const pats = patternStats(bank, state.answers);
  const lesson = LESSONS.find((l) => l.id === open);

  if (lesson) {
    const ex = lesson.exampleQid ? QIDX[lesson.exampleQid] : null;
    const done = state.lessonsDone.includes(lesson.id);
    return (
      <section className="screen">
        <button className="textbtn left" onClick={() => setOpen(null)}>← All traps</button>
        <p className="eyebrow">Outsmart the Examiner</p>
        <h1>{lesson.title}</h1>
        <p className="lead strong">{lesson.hook}</p>
        <ul className="lessonpoints">{lesson.points.map((x, k) => <li key={k}>{x}</li>)}</ul>
        {ex && lesson.walkthrough && (
          <div className="worked">
            <span className="factlabel">Worked example</span>
            {ex.stem.split('\n').map((l, k) => <p key={k} className={/^\d+\./.test(l) ? 'stmt' : ''}>{l}</p>)}
            <ol className="walk">{lesson.walkthrough.map((w, k) => <li key={k}>{w}</li>)}</ol>
          </div>
        )}
        {lesson.pattern ? (
          <button className="primary wide" onClick={() => start({ kind: 'pattern', pattern: lesson.pattern!, label: `Drill: ${lesson.title}`, lessonId: lesson.id })}>
            Drill this trap (up to 5 questions)
          </button>
        ) : (
          <button className="primary wide" disabled={done} onClick={() => update((s) => track({ ...s, lessonsDone: [...s.lessonsDone, lesson.id] }, 'lesson_done', { lesson: lesson.id }))}>
            {done ? 'Done' : 'Got it'}
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="screen">
      <p className="eyebrow">Outsmart the Examiner</p>
      <h1>The Examiner's five favourite traps</h1>
      <p className="lead">Every Prelims question is built on a pattern. Learn the pattern and the trap loses its power.</p>
      <ul className="lessonlist">
        {LESSONS.map((l) => {
          const st = l.pattern ? pats[l.pattern] : null;
          return (
            <li key={l.id}>
              <button onClick={() => { setOpen(l.id); update((s) => track(s, 'lesson_opened', { lesson: l.id })); }}>
                <span className={`tick ${state.lessonsDone.includes(l.id) ? 'on' : ''}`} aria-hidden="true">{state.lessonsDone.includes(l.id) ? '✓' : ''}</span>
                <span className="lt"><b>{l.title}</b><small>{l.hook}</small></span>
                {st && st.attempted > 0 && <span className="acc">{pct(st.raw)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- Revise (weak spots) ---------------- */

const REASON_LABEL: Record<Reason, string> = { didnt_know: "Didn't know", confused: 'Confused two things', misread: 'Misread', guessed: 'Guessed' };

export function Revise({ state, start }: { state: AppState; start: (s: SessionSpec) => void }) {
  const now = Date.now();
  const cards = activeCards(bank, state.cards);
  const due = dueCards(bank, state.cards, now).length;
  const graduated = Object.values(state.cards).filter((c) => c.graduated).length;
  const groups = bank.sections.map((s) => ({ s, list: cards.filter((c) => QIDX[c.qid].section === s.id) })).filter((g) => g.list.length > 0);
  return (
    <section className="screen">
      <h1>My weak spots</h1>
      <div className="tiles three">
        <div className="tile"><span>Due now</span><b>{due}</b></div>
        <div className="tile"><span>Active</span><b>{cards.length}</b></div>
        <div className="tile"><span>Mastered</span><b>{graduated}</b></div>
      </div>
      <p className="hint">Missed facts come back after 1, 3, 7 and 21 days. Recall one correctly at 21 days and it's mastered. Confident mistakes come first.</p>
      {due > 0 && <button className="primary wide" onClick={() => start({ kind: 'daily' })}>Review {Math.min(due, 10)} due now</button>}
      {groups.length === 0 && <p className="empty">No weak spots yet. Every wrong answer becomes a short fact card here, so nothing slips through.</p>}
      {groups.map(({ s, list }) => (
        <div key={s.id} className="group">
          <h2>{s.name}</h2>
          <ul className="cards">
            {list.map((c) => {
              const d = Math.ceil((c.due - now) / 86400000);
              const confident = isConfidentMistake(state.answers, c.qid);
              return (
                <li key={c.qid} className={confident ? 'confident' : ''}>
                  {confident && <span className="pill warn">Confident mistake</span>}
                  <p>{QIDX[c.qid].card}</p>
                  <span className="meta">{d <= 0 ? 'Due now' : `Due in ${d} day${d === 1 ? '' : 's'}`} · Missed {c.misses}×{c.reason && ` · ${REASON_LABEL[c.reason]}`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---------------- Progress and trends ---------------- */

function LineChart({ values, target }: { values: number[]; target: number }) {
  const w = 320, h = 120, pad = 8;
  if (values.length < 2) return <p className="hint small">Your trend appears after two sessions.</p>;
  const lo = Math.min(0.3, ...values), hi = Math.max(0.8, ...values);
  const x = (k: number) => pad + (k * (w - 2 * pad)) / (values.length - 1);
  const y = (v: number) => h - pad - ((v - lo) / (hi - lo)) * (h - 2 * pad);
  const d = values.map((v, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart" role="img" aria-label={`Accuracy estimate over ${values.length} sessions, now ${pct(values[values.length - 1])}`}>
      <line x1={pad} x2={w - pad} y1={y(target)} y2={y(target)} className="target" />
      <text x={w - pad} y={y(target) - 4} textAnchor="end" className="tlabel">cut-off level 65%</text>
      <path d={d} className="line" />
      <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r="4" className="dotend" />
      <text x={x(values.length - 1) - 6} y={y(values[values.length - 1]) + 16} textAnchor="end" className="vlabel">{pct(values[values.length - 1])}</text>
    </svg>
  );
}

function Bars({ data }: { data: { day: string; minutes: number }[] }) {
  const w = 320, h = 90, gap = 4;
  const max = Math.max(10, ...data.map((d) => d.minutes));
  const bw = (w - gap * (data.length - 1)) / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h + 16}`} className="chart" role="img" aria-label="Minutes of practice per day, last 14 days">
      {data.map((d, k) => {
        const bh = (d.minutes / max) * h;
        return (
          <g key={d.day}>
            <rect x={k * (bw + gap)} y={h - bh} width={bw} height={Math.max(bh, d.minutes ? 2 : 0)} rx="2" className={k === data.length - 1 ? 'bar today' : 'bar'}>
              <title>{`${d.day}: ${d.minutes} min`}</title>
            </rect>
          </g>
        );
      })}
      <text x="0" y={h + 14} className="tlabel">14 days ago</text>
      <text x={w} y={h + 14} textAnchor="end" className="tlabel">today</text>
    </svg>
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

export function Progress({ state, onReset }: { state: AppState; onReset: () => void }) {
  const now = Date.now();
  const r = readiness(bank, state.answers);
  const secs = sectionStats(bank, state.answers);
  const weekly = weeklySectionChange(bank, state.answers, now);
  const pats = patternStats(bank, state.answers);
  const conf = confidenceStats(state.answers);
  const minutes = studyMinutesByDay(state.answers, now, 14);
  const weekMinutes = minutes.slice(-7).reduce((s, d) => s + d.minutes, 0);
  const st = streak(state.sessions, now);
  const active = activeCards(bank, state.cards).length;
  const due = dueCards(bank, state.cards, now).length;
  const mastered = Object.values(state.cards).filter((c) => c.graduated).length;
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="screen">
      <h1>My progress</h1>
      <div className="tiles">
        <div className="tile"><span>Accuracy estimate</span><b>{pct(r.accuracy)}</b></div>
        <div className="tile"><span>Net marks per attempt</span><b>{expectedNetMarks(r.accuracy).toFixed(2)}</b></div>
        <div className="tile"><span>Streak</span><b>{st} day{st === 1 ? '' : 's'}</b></div>
        <div className="tile"><span>Practice this week</span><b>{weekMinutes} min</b></div>
      </div>

      <h2>Readiness trend</h2>
      <div className="chartcard"><LineChart values={state.bandHistory.map((b) => b.accuracy)} target={0.65} /></div>

      <h2>Practice minutes</h2>
      <div className="chartcard"><Bars data={minutes} /></div>

      <h2>Memory health</h2>
      <div className="tiles three">
        <div className="tile"><span>Due now</span><b>{due}</b></div>
        <div className="tile"><span>Being revised</span><b>{active}</b></div>
        <div className="tile"><span>Mastered</span><b>{mastered}</b></div>
      </div>

      <h2>By section</h2>
      <table className="stats">
        <thead><tr><th>Section</th><th>Overall</th><th>This week</th></tr></thead>
        <tbody>
          {bank.sections.map((s) => {
            const w = weekly[s.id];
            const arrow = w.thisWeek !== null && w.lastWeek !== null ? (w.thisWeek > w.lastWeek ? '▲' : w.thisWeek < w.lastWeek ? '▼' : '') : '';
            return (
              <tr key={s.id}>
                <td>{s.name}<small className="muted"> · {secs[s.id].attempted}</small></td>
                <td><Bar v={secs[s.id].raw} /></td>
                <td className="wk">{pct(w.thisWeek)} {arrow && <span className={arrow === '▲' ? 'upar' : 'downar'}>{arrow}</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>By trap</h2>
      <table className="stats">
        <thead><tr><th>Trap</th><th>Answered</th><th>Accuracy</th></tr></thead>
        <tbody>
          {bank.patterns.map((p) => (
            <tr key={p.id}><td>{TRAP_NAME[p.id] ?? p.name}</td><td>{pats[p.id].attempted}</td><td><Bar v={pats[p.id].raw} /></td></tr>
          ))}
        </tbody>
      </table>

      <h2>How reliable is your confidence?</h2>
      <ul className="conflist">
        {(['sure', 'fairly', 'guess'] as const).map((k) => (
          <li key={k}>
            <b>{k === 'sure' ? 'Sure' : k === 'fairly' ? 'Fairly sure' : 'Guess'}</b>
            {conf[k].attempted === 0 ? <span>No answers yet</span> : <span>Right {pct(conf[k].raw)} of the time ({conf[k].attempted})</span>}
          </li>
        ))}
      </ul>
      <p className="hint small">Attempting pays off on average when your chance of being right is above 25%. If your "Guess" answers are right more than 25% of the time, you may be skipping too many.</p>

      <div className="danger">
        {!confirm ? (
          <button className="ghost" onClick={() => setConfirm(true)}>Reset all my data</button>
        ) : (
          <div className="confirm">
            <p>This deletes your answers, weak spots, plan and progress on this device. Continue?</p>
            <button className="ghost" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="primary" onClick={onReset}>Yes, reset</button>
          </div>
        )}
      </div>
    </section>
  );
}
