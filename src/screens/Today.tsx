/* Today: one best next action, the readiness range, and the three core actions one tap away. */
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../app/context';
import { ActionTile, Button, Card, Icon, RangeBar, Section, Row, Sheet, Pill } from '../components/ui';
import {
  DAY, daysStudiedThisWeek, daysUntil, nextBestAction, revisionQueue, type NextAction
} from '../lib/model';
import { checkpointDue, fairItems, overallReadiness } from '../lib/readiness';
import { LESSONS } from '../lib/examiner';
import {
  BAND_LABEL, DaysStrip, NotReady, Tap, begin, checkSpec, checkpointSpec, getLastTopic, joinNames, plural, practiceSpec,
  rangeWords, reviseSpec, straddleLine
} from './shared';
import { EXAM_DATE_TEXT } from './facts';

function greeting(hour: number): string {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function Today() {
  const ctx = useApp();
  const { state, catalog, now } = ctx;
  const [lengthOpen, setLengthOpen] = useState(false);
  const [time, setTime] = useState(state.plan.time || '07:00');

  useEffect(() => { ctx.track('viewed', 'screen', { screen: 'today' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const overall = useMemo(() => overallReadiness(catalog, state.answers, now), [catalog, state.answers, now]);
  const fair = useMemo(() => fairItems(catalog, state.answers, now), [catalog, state.answers, now]);
  const week = useMemo(() => daysStudiedThisWeek(state.sessions, state.answers, state.cards, now), [state.sessions, state.answers, state.cards, now]);
  const queue = useMemo(() => revisionQueue(catalog, state.cards, state.answers, now), [catalog, state.cards, state.answers, now]);

  const lastTs = Math.max(0, ...state.answers.map((a) => a.ts), ...state.sessions.map((s) => s.ts));
  const returning = state.answers.length > 0 && now - lastTs >= 3 * DAY;

  const base = nextBestAction(state, catalog, now);
  const action: NextAction = returning
    ? { kind: 'quick', subject: base.subject, title: 'Quick 5', reason: 'Five questions to ease back in.', minutes: 5 }
    : base;

  const daysToExam = daysUntil(state.profile?.examDate ?? '2027-05-23', now);
  const name = state.profile?.name?.trim();
  const hello = returning ? 'Welcome back. Here is a short way in.' : `${greeting(new Date(now).getHours())}${name ? ', ' + name : ''}`;

  const firstLive = catalog.live[0]?.id;
  const verb = action.kind === 'revise' ? 'Review' : 'Start';

  const go = (a: NextAction, source: 'hero' | 'tile') => {
    ctx.track('opened', 'next_action', { screen: 'today', kind: a.kind, source });
    if (a.learn) { ctx.setTab('learn'); return; }
    const subject = a.subject ?? firstLive;
    if (a.kind === 'check' && subject) return begin(ctx, checkSpec(catalog, subject), 'today_hero');
    if (a.kind === 'checkpoint') return begin(ctx, checkpointSpec(), 'today_hero');
    if (a.kind === 'revise') return begin(ctx, reviseSpec(state, catalog, now), 'today_hero');
    const k = a.kind === 'quick' || a.kind === 'deep' ? a.kind : 'daily';
    return begin(ctx, practiceSpec(k, a.subject), 'today_hero');
  };

  const dueToday = queue.cards.length;
  const subjectsReady = overall.subjects.filter((s) => s.ready).map((s) => catalog.subjects.find((x) => x.id === s.subject)?.name ?? '');

  /* Up next: at most two plain rows. */
  const upNext: { key: string; title: string; sub: string; icon: string; onClick: () => void }[] = [];
  if (fair.length > 0 && !checkpointDue(state, now) && action.kind !== 'checkpoint') {
    const last = state.checkpoints.length ? Math.max(...state.checkpoints.map((c) => c.ts)) : Math.min(...state.answers.map((a) => a.ts));
    const left = Math.max(1, Math.ceil((last + 14 * DAY - now) / DAY));
    upNext.push({ key: 'cp', title: `Checkpoint in ${plural(left, 'day')}`, sub: '15 new questions that show whether your range has really moved.', icon: 'target', onClick: () => ctx.setTab('test') });
  }
  const lesson = LESSONS.find((l) => !state.lessonsDone.includes(l.id));
  if (lesson && state.answers.length > 0) {
    upNext.push({ key: 'lesson', title: `Trap lesson: ${lesson.title}`, sub: lesson.hook, icon: 'bolt', onClick: () => ctx.open({ name: 'lesson', lesson: lesson.id }) });
  }
  const lt = getLastTopic();
  const ltSubject = lt && catalog.live.find((s) => s.id === lt.subject);
  const ltTopic = ltSubject?.map?.topics.find((t) => t.id === lt?.topic);
  if (lt && ltSubject && ltTopic) {
    upNext.push({ key: 'topic', title: `Continue ${ltTopic.name}`, sub: `${ltSubject.name}, where you left off in Learn.`, icon: 'learn', onClick: () => ctx.open({ name: 'topic', subject: lt.subject, topic: lt.topic }) });
  }
  const showReminder = state.sessions.length > 0 && !state.plan.set;

  const turnOn = () => {
    ctx.update((s) => ({ ...s, plan: { ...s.plan, time, set: true } }));
    ctx.track('set', 'reminder', { enabled: true, time });
    try { if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission(); } catch { /* not supported */ }
    ctx.toast('Reminder set for ' + time + '.');
  };

  return (
    <div className="screen">
      <div className="t-hello">
        <h1>{hello}</h1>
        <Tap title="Your exam date" plain body={
          <>
            <p>Prelims is on {EXAM_DATE_TEXT}. {plural(daysToExam, 'day')} to go.</p>
            <p>You can change the date in Settings if UPSC moves the exam.</p>
          </>
        }><Pill tone="marigold">{daysToExam} days to Prelims</Pill></Tap>
      </div>

      <div className="hero" style={{ marginTop: 'var(--s4)' }}>
        <span className="hero-kicker">{state.answers.length === 0 ? 'To begin' : 'Next best step'}</span>
        <h2 className="hero-title">{action.title}</h2>
        <p className="hero-reason">{action.reason}</p>
        <div className="hero-actions">
          <Button size="lg" block icon={action.learn ? 'learn' : undefined} onClick={() => go(action, 'hero')}>
            {action.learn ? 'Open Learn' : `${verb}, ${action.minutes} min`}
          </Button>
          {(action.kind === 'daily' || action.kind === 'quick' || action.kind === 'deep') && !action.learn && (
            <Button variant="ghost" onClick={() => setLengthOpen(true)}>Choose a different length</Button>
          )}
        </div>
      </div>

      <Section title="Your range">
        <div className="strip">
          <button className="strip-main" onClick={() => { ctx.track('viewed', 'readiness', { where: 'today', ready: overall.ready, n: fair.length }); ctx.setTab('progress'); }}
            aria-label={overall.ready ? `Your range, ${BAND_LABEL[overall.band!]}, ${rangeWords(overall.low, overall.high)}. Open Progress.` : `${fair.length} of about 25 answers. Open Progress.`}>
            {overall.ready && overall.band ? (
              <>
                <div className="strip-top">
                  <span className="strip-band">{BAND_LABEL[overall.band]}</span>
                  <span className="strip-range">{rangeWords(overall.low, overall.high)}</span>
                </div>
                <RangeBar estimate={overall.estimate} low={overall.low} high={overall.high} compact />
                <div className="strip-note">{joinNames(subjectsReady)}, {plural(fair.length, 'answer')}</div>
                {straddleLine(overall.straddle) && <div className="strip-note">{straddleLine(overall.straddle)}</div>}
              </>
            ) : (
              <NotReady n={fair.length} label="to show your range" />
            )}
          </button>
          <button className="iconbtn strip-info" aria-label="What is my range?" onClick={() => ctx.open({ name: 'method' })}><Icon name="info" /></button>
        </div>
      </Section>

      <Section>
        <div className="grid3">
          <ActionTile icon="test" title="Take a test" sub="Check, checkpoint or mock" onClick={() => { ctx.track('opened', 'next_action', { screen: 'today', kind: 'test', source: 'tile' }); ctx.setTab('test'); }} />
          <ActionTile icon="revise" title="Revise" badge={dueToday} sub={dueToday ? `${dueToday} due today` : 'Nothing due'} tone="marigold"
            onClick={() => { ctx.track('opened', 'next_action', { screen: 'today', kind: 'revise', source: 'tile' }); ctx.setTab('revise'); }} />
          <ActionTile icon="progress" title="See progress" sub={overall.band ? BAND_LABEL[overall.band] : 'Starts after 25 answers'} tone="info"
            onClick={() => { ctx.track('opened', 'next_action', { screen: 'today', kind: 'progress', source: 'tile' }); ctx.setTab('progress'); }} />
        </div>
      </Section>

      <Section title="This week"><DaysStrip data={week} /></Section>

      {upNext.length > 0 && (
        <Section title="Up next">
          <div className="list">
            {upNext.slice(0, 2).map((u) => <Row key={u.key} icon={u.icon} title={u.title} sub={u.sub} onClick={u.onClick} />)}
          </div>
        </Section>
      )}

      {showReminder && (
        <Section>
          <Card>
            <div className="stack">
              <div><b>Want a daily nudge? Pick a time.</b></div>
              <label className="field">
                <span className="small muted">Reminder time</span>
                <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Reminder time" />
              </label>
              <Button variant="secondary" block onClick={turnOn}>Turn on reminder</Button>
            </div>
          </Card>
        </Section>
      )}

      <Sheet open={lengthOpen} onClose={() => setLengthOpen(false)} title="Choose a length">
        <div className="list">
          {([['quick', 'Quick 5', '5 questions, about 5 minutes'], ['daily', 'Standard 20', '20 questions, about 20 minutes'], ['deep', 'Deep 30', '30 questions, about 35 minutes']] as const).map(([k, t, s]) => (
            <Row key={k} title={t} sub={s} onClick={() => { setLengthOpen(false); begin(ctx, practiceSpec(k, action.subject), 'today_hero'); }} />
          ))}
        </div>
      </Sheet>
    </div>
  );
}
