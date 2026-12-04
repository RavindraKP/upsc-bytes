/* Subject detail: one subject's strength by section and topic, with an obvious next step. */
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Card, Empty, Icon, Meter, Pill } from '../components/ui';
import { DAY, prioritySections, revisionQueue, sectionStats, topicStates } from '../lib/model';
import { changeOver, fairItems, subjectReadiness } from '../lib/readiness';
import {
  BAND_LABEL, BackBar, NOT_READY_N, NotReady, RangeBlock, Tap, begin, checkSpec, plural, rangeWords, reviseSpec, sectionSpec,
  setLearnSubject
} from './shared';
import type { TopicStatus } from '../lib/types';

const STATUS_WORD: Record<TopicStatus, string> = { strong: 'Strong', learning: 'Learning', weak: 'Weak', none: 'Not started', empty: 'Coming soon' };
const STATUS_TONE: Record<TopicStatus, 'good' | 'info' | 'bad' | undefined> = { strong: 'good', learning: 'info', weak: 'bad', none: undefined, empty: undefined };

export function SubjectDetail({ subject: id }: { subject: string }) {
  const ctx = useApp();
  const { state, catalog, now } = ctx;
  const subject = catalog.subjects.find((s) => s.id === id);
  const [openSec, setOpenSec] = useState<Record<string, boolean>>({});
  const [soonOpen, setSoonOpen] = useState(false);

  useEffect(() => { ctx.track('viewed', 'screen', { screen: 'subject', subject: id }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  const r = useMemo(() => subjectReadiness(catalog, state.answers, id, now), [catalog, state.answers, id, now]);
  const fair = useMemo(() => fairItems(catalog, state.answers, now).filter((i) => i.subject === id), [catalog, state.answers, id, now]);
  const stats = useMemo(() => (subject ? sectionStats(subject, state.answers) : {}), [subject, state.answers]);
  const topics = useMemo(() => (subject ? topicStates(subject, state.answers, state.cards) : {}), [subject, state.answers, state.cards]);
  const change = useMemo(() => changeOver(catalog, state.answers, now, 28, id), [catalog, state.answers, now, id]);
  const dueN = revisionQueue(catalog, state.cards, state.answers, now, id).total;

  if (!subject || !subject.bank) {
    return (
      <div className="screen overlay-page">
        <BackBar onBack={ctx.close} />
        <Empty title="This subject is coming soon" text="Questions for it are on the way." action={<Button onClick={ctx.close}>Back</Button>} />
      </div>
    );
  }

  const weakest = prioritySections(catalog, state.answers, 1, [id])[0];
  const answered = state.answers.filter((a) => catalog.byId[a.qid]?.subject === id).length;
  const right = fair.filter((i) => i.correct).length;
  const mapTopics = subject.map?.topics ?? [];
  const soon = mapTopics.filter((t) => (topics[t.id]?.status ?? 'empty') === 'empty');

  let changeWords: string | null = null;
  let before: ReturnType<typeof subjectReadiness> | null = null;
  if (change) {
    changeWords = change.real
      ? change.delta >= 0 ? 'Your range has moved up. This is bigger than normal variation.' : 'Your range has moved down. This is bigger than normal variation. Check the sections listed above.'
      : 'Your range changed a little. Moves this small are normal from week to week, so do not read much into them.';
    const then = now - 28 * DAY;
    before = subjectReadiness(catalog, state.answers.filter((a) => a.ts <= then), id, then);
  }

  const openTopic = (t: string) => { ctx.track('viewed', 'topic', { subject: id, topic: t, status: topics[t]?.status }); ctx.open({ name: 'topic', subject: id, topic: t }); };

  const primary = answered === 0
    ? <Button size="lg" block onClick={() => { ctx.track('opened', 'next_action', { screen: 'subject', kind: 'check' }); begin(ctx, checkSpec(catalog, id), 'subject_detail'); }}>Take a {subject.short} check</Button>
    : weakest
      ? <Button size="lg" block onClick={() => { ctx.track('opened', 'next_action', { screen: 'subject', kind: 'section' }); begin(ctx, sectionSpec(catalog, state.answers, id, weakest.id, weakest.name, 10), 'subject_detail'); }}>Practise {weakest.name}, 10 questions</Button>
      : null;

  return (
    <div className="screen overlay-page">
      <BackBar onBack={ctx.close} />
      <h1 className="page-title">{subject.name}</h1>
      {answered === 0 && <p className="page-sub">No answers in {subject.name} yet. A short check shows where you stand.</p>}

      <Card>
        <div className="stack">
          {r.ready && r.band ? (
            <>
              <RangeBlock r={r} n={fair.length} showMarks={false} />
              <p className="rblock-meta">
                <Tap title="Your raw accuracy" body={<p>This is the plain count of your first attempts in {subject.name} that were right: {right} of {fair.length}. Your range also adjusts for question difficulty and how recent your answers are.</p>}>
                  {right} of {fair.length} right
                </Tap>
              </p>
            </>
          ) : (
            <NotReady n={fair.length} label={`in ${subject.name} to show your range`} />
          )}
          {primary}
          {answered > 0 && (
            <div className="stack" style={{ gap: 'var(--s2)' }}>
              <Button variant="secondary" block onClick={() => begin(ctx, checkSpec(catalog, id), 'subject_detail')}>Check this subject</Button>
              <Button variant="secondary" block disabled={dueN === 0} onClick={() => begin(ctx, reviseSpec(state, catalog, now, { subject: id }), 'subject_detail')}>
                Revise this subject ({dueN} due)
              </Button>
            </div>
          )}
          <Button variant="secondary" block onClick={() => { setLearnSubject(id); ctx.close(); ctx.setTab('learn'); }}>Learn this subject</Button>
        </div>
      </Card>

      {change && before && changeWords && (
        <section className="sect">
          <div className="sect-head"><h2>Last four weeks</h2></div>
          <Card>
            <div className="stack">
              <p>Four weeks ago: <b>{rangeWords(before.low, before.high)}</b>. Now: <b>{rangeWords(r.low, r.high)}</b>.</p>
              <p className="muted">{changeWords}</p>
            </div>
          </Card>
        </section>
      )}

      <section className="sect">
        <div className="sect-head"><h2>Sections</h2></div>
        {subject.bank.sections.map((sec) => {
          const st = stats[sec.id];
          const enough = st && st.attempted >= 5;
          const secTopics = mapTopics.filter((t) => t.section === sec.id && (topics[t.id]?.status ?? 'empty') !== 'empty');
          const isOpen = !!openSec[sec.id];
          return (
            <div key={sec.id} className={`acc ${isOpen ? 'open' : ''}`}>
              <button className="acc-head" aria-expanded={isOpen} onClick={() => setOpenSec((o) => ({ ...o, [sec.id]: !o[sec.id] }))}>
                <span className="subj-main">
                  <span className="subj-top">
                    <span className="subj-name">{sec.name}</span>
                    <span className="subj-meta">
                      {enough ? `${st.correct} of ${st.attempted} right` : `Needs 5 answers (${st?.attempted ?? 0} so far)`}
                    </span>
                  </span>
                  <Meter value={enough ? st.correct / st.attempted : Math.min(1, (st?.attempted ?? 0) / 5)} tone={enough ? (st.correct / st.attempted >= 0.65 ? 'good' : st.correct / st.attempted >= 0.5 ? 'marigold' : 'bad') : 'ink'} label={sec.name} />
                </span>
                <Icon name="chevron" size={18} className="row-chev" />
              </button>
              {isOpen && (
                <div className="acc-body">
                  {secTopics.length === 0 && <div className="acc-topic"><span className="acc-topic-name muted">Topics for this section are on the way.</span></div>}
                  {secTopics.map((t) => {
                    const ts = topics[t.id];
                    return (
                      <button key={t.id} className="acc-topic" onClick={() => openTopic(t.id)} aria-label={`${t.name}, ${STATUS_WORD[ts.status]}, ${plural(ts.questions, 'question')}`}>
                        <span className="acc-topic-name">{t.name}<br /><span className="acc-topic-n">{plural(ts.questions, 'question')}</span></span>
                        <Pill tone={STATUS_TONE[ts.status]}>{STATUS_WORD[ts.status]}</Pill>
                        <Icon name="chevron" size={16} className="row-chev" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {soon.length > 0 && (
          <div className={`acc ${soonOpen ? 'open' : ''}`}>
            <button className="acc-head" aria-expanded={soonOpen} onClick={() => setSoonOpen((v) => !v)}>
              <span className="subj-main"><span className="subj-name">Coming soon ({soon.length} topics)</span><span className="subj-meta">Not counted anywhere yet.</span></span>
              <Icon name="chevron" size={18} className="row-chev" />
            </button>
            {soonOpen && <div className="acc-body">{soon.map((t) => <div key={t.id} className="acc-topic"><span className="acc-topic-name muted">{t.name}</span></div>)}</div>}
          </div>
        )}
      </section>
      <p className="faint" style={{ marginTop: 'var(--s4)' }}>
        {r.ready && r.band ? `${BAND_LABEL[r.band]} in ${subject.name}.` : `Your range appears after about ${NOT_READY_N} answers.`}
      </p>
    </div>
  );
}
