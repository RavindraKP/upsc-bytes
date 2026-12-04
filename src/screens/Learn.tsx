/* Learn: continue where you left off, a topic grid coloured by status, and trap lessons. */
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Card, Icon, Pill, Row, Section, Segmented } from '../components/ui';
import { neighbours, prioritySections, topicStates } from '../lib/model';
import { LESSONS } from '../lib/examiner';
import type { Catalog, MapTopic, Subject, TopicStatus } from '../lib/types';
import {
  BackBar, LEARN_EVENT, begin, getLastTopic, getLearnSubject, plural, setLastTopic, setLearnSubject, topicSpec
} from './shared';

const WORD: Record<TopicStatus, string> = { strong: 'Strong', learning: 'Learning', weak: 'Weak', none: 'Not started', empty: 'Coming soon' };
const ICON: Record<TopicStatus, string> = { strong: 'check', learning: 'learn', weak: 'target', none: 'plus', empty: 'plus' };

function pickStart(catalog: Catalog, subject: Subject | undefined, answers: Parameters<typeof prioritySections>[1], states: ReturnType<typeof topicStates>): MapTopic | undefined {
  if (!subject?.map) return undefined;
  const live = subject.map.topics.filter((t) => states[t.id] && states[t.id].status !== 'empty');
  const sec = prioritySections(catalog, answers, 1, [subject.id])[0];
  const inSec = live.filter((t) => t.section === sec?.id && states[t.id].status !== 'strong');
  return inSec[0] ?? live.find((t) => states[t.id].status !== 'strong') ?? live[0];
}

export function Learn() {
  const ctx = useApp();
  const { state, catalog } = ctx;
  const [selected, setSelected] = useState<string>(() => {
    const s = getLearnSubject();
    return s && catalog.live.some((x) => x.id === s) ? s : catalog.live[0]?.id ?? '';
  });
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [soonOpen, setSoonOpen] = useState(false);

  useEffect(() => { ctx.track('viewed', 'screen', { screen: 'learn' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => {
    const on = () => { const s = getLearnSubject(); if (s && catalog.live.some((x) => x.id === s)) setSelected(s); };
    window.addEventListener(LEARN_EVENT, on);
    return () => window.removeEventListener(LEARN_EVENT, on);
  }, [catalog]);

  const subject = catalog.live.find((s) => s.id === selected);
  const states = useMemo(() => (subject ? topicStates(subject, state.answers, state.cards) : {}), [subject, state.answers, state.cards]);

  const last = getLastTopic();
  const lastSubject = last ? catalog.live.find((s) => s.id === last.subject) : undefined;
  const lastTopic = lastSubject?.map?.topics.find((t) => t.id === last?.topic);
  const startSubject = lastSubject ?? subject;
  const startStates = useMemo(() => (startSubject ? topicStates(startSubject, state.answers, state.cards) : {}), [startSubject, state.answers, state.cards]);
  const suggested = lastTopic ?? pickStart(catalog, startSubject, state.answers, startStates);

  const openTopic = (sid: string, tid: string, status?: TopicStatus) => {
    ctx.track('viewed', 'topic', { subject: sid, topic: tid, status });
    ctx.open({ name: 'topic', subject: sid, topic: tid });
  };

  const choose = (id: string) => { setSelected(id); setLearnSubject(id); };

  const topics = subject?.map?.topics ?? [];
  const live = topics.filter((t) => (states[t.id]?.status ?? 'empty') !== 'empty');
  const soon = topics.filter((t) => (states[t.id]?.status ?? 'empty') === 'empty');
  const sections = (subject?.map?.sections ?? []).map((sec) => ({ sec, items: live.filter((t) => t.section === sec.id) })).filter((x) => x.items.length > 0);

  return (
    <div className="screen">
      <div className="t-head"><h1 className="page-title">Learn</h1></div>

      {suggested && startSubject && (
        <Card tone="marigold">
          <div className="resume">
            <span className="hero-kicker">{lastTopic ? 'Continue where you left off' : 'A good place to start'}</span>
            <h2 className="reco-title">{suggested.name}</h2>
            <p className="muted">{startSubject.name}. {suggested.desc}</p>
            <Button size="lg" block onClick={() => { ctx.track('opened', 'next_action', { screen: 'learn', kind: 'topic' }); openTopic(startSubject.id, suggested.id, startStates[suggested.id]?.status); }}>
              {lastTopic ? 'Continue' : 'Start here'}
            </Button>
          </div>
        </Card>
      )}

      <Section title="Subject">
        <div className="chips" role="radiogroup" aria-label="Subject">
          {catalog.live.map((s) => (
            <button key={s.id} role="radio" aria-checked={selected === s.id} className={`chip ${selected === s.id ? 'on' : ''}`} onClick={() => choose(s.id)}>{s.short}</button>
          ))}
          {catalog.subjects.filter((s) => s.status === 'coming').map((s) => (
            <button key={s.id} className="chip" disabled aria-label={`${s.name}, coming soon`}>{s.short} <small>Soon</small></button>
          ))}
        </div>
      </Section>

      {subject && (
        <section className="sect" style={{ marginTop: 'var(--s2)' }}>
          <div className="sect-head">
            <h2>{subject.name}</h2>
            <div style={{ width: 150 }}>
              <Segmented label="Layout" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
            </div>
          </div>
          {sections.map(({ sec, items }) => (
            <div key={sec.id}>
              <div className="sec-title">{sec.name}</div>
              {view === 'grid' ? (
                <div className="topic-grid">
                  {items.map((t) => {
                    const st = states[t.id].status;
                    return (
                      <button key={t.id} className={`topic-tile ts-${st}`} onClick={() => openTopic(subject.id, t.id, st)} aria-label={`${t.name}, ${WORD[st]}`}>
                        <span className="topic-tile-name">{t.name}</span>
                        <span className="topic-tile-status"><Icon name={ICON[st]} size={16} />{WORD[st]}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="list">
                  {items.map((t) => {
                    const st = states[t.id].status;
                    return (
                      <Row key={t.id} title={t.name} sub={plural(states[t.id].questions, 'question')} value={<Pill tone={st === 'strong' ? 'good' : st === 'learning' ? 'info' : st === 'weak' ? 'bad' : undefined}>{WORD[st]}</Pill>}
                        onClick={() => openTopic(subject.id, t.id, st)} />
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {soon.length > 0 && (
            <div className="acc" style={{ marginTop: 'var(--s4)' }}>
              <button className="acc-head" aria-expanded={soonOpen} onClick={() => setSoonOpen((v) => !v)}>
                <span className="subj-main"><span className="subj-name">Coming soon ({soon.length} topics)</span><span className="subj-meta">Not counted anywhere yet.</span></span>
                <Icon name="chevron" size={18} className="row-chev" />
              </button>
              {soonOpen && <div className="acc-body">{soon.map((t) => <div key={t.id} className="acc-topic"><span className="acc-topic-name muted">{t.name}</span></div>)}</div>}
            </div>
          )}
        </section>
      )}

      <Section title="Trap lessons">
        <div className="list">
          {LESSONS.map((l) => {
            const done = state.lessonsDone.includes(l.id);
            return (
              <Row key={l.id} title={l.title} sub={l.hook}
                value={done ? <span className="done-tick"><Icon name="check" size={16} />Done</span> : undefined}
                onClick={() => { ctx.track('opened', 'lesson', { trap: l.id }); ctx.open({ name: 'lesson', lesson: l.id }); }} />
            );
          })}
        </div>
      </Section>
    </div>
  );
}

export function TopicView({ subject: sid, topic: tid }: { subject: string; topic: string }) {
  const ctx = useApp();
  const { state, catalog } = ctx;
  const subject = catalog.live.find((s) => s.id === sid);
  const topic = subject?.map?.topics.find((t) => t.id === tid);
  const states = useMemo(() => (subject ? topicStates(subject, state.answers, state.cards) : {}), [subject, state.answers, state.cards]);
  const ts = states[tid];

  useEffect(() => {
    if (!subject || !topic) return;
    setLastTopic(sid, tid);
    ctx.track('viewed', 'topic', { subject: sid, topic: tid, status: ts?.status });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid, tid]);

  if (!subject || !topic || !ts) {
    return (
      <div className="screen overlay-page">
        <BackBar onBack={ctx.close} />
        <p className="muted">This topic is not available.</p>
      </div>
    );
  }

  const linked = neighbours(subject.map!, tid).filter((id) => (states[id]?.status ?? 'empty') !== 'empty').slice(0, 5);
  const facts = topic.facts ?? [];
  const topicQids = (subject.bank?.questions ?? []).filter((q) => q.mapTopic === tid).map((q) => q.id);
  const pillTone = ts.status === 'strong' ? 'good' : ts.status === 'learning' ? 'info' : ts.status === 'weak' ? 'bad' : undefined;

  const save = () => {
    const add = topicQids.slice(0, 5);
    ctx.update((s) => ({ ...s, bookmarks: Array.from(new Set([...s.bookmarks, ...add])) }));
    ctx.track('saved', 'item', { kind: 'facts', subject: sid, topic: tid });
    ctx.toast('Saved. Find them in Revise.');
  };

  return (
    <div className="screen overlay-page">
      <BackBar onBack={ctx.close} title={subject.name} />
      <div className="hstack" style={{ marginTop: 'var(--s2)' }}><Pill tone={pillTone}>{WORD[ts.status]}</Pill></div>
      <h1 className="page-title">{topic.name}</h1>
      <p className="page-sub">What this covers: {topic.desc}</p>

      <div className="facts">
        {facts.length > 0
          ? facts.slice(0, 6).map((f, i) => <div key={i} className="fact">{f}</div>)
          : <p className="muted">Key facts for this topic are on the way. You can still practise it now.</p>}
        {topic.ref && <div className="source">Syllabus reference: {topic.ref}</div>}
      </div>

      {ts.attempted > 0 && (
        <p style={{ marginTop: 'var(--s4)' }}><b>Your answers: {ts.correct} of {ts.attempted} right.</b></p>
      )}

      {linked.length > 0 && (
        <Section title="Connected topics">
          <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
            {linked.map((id) => {
              const t = subject.map!.topics.find((x) => x.id === id)!;
              return <button key={id} className="chip" onClick={() => ctx.open({ name: 'topic', subject: sid, topic: id })}>{t.name}</button>;
            })}
          </div>
        </Section>
      )}

      <div className="stack" style={{ marginTop: 'var(--s6)' }}>
        <p className="muted small">Your first answer to each question counts towards your score.</p>
        <Button size="lg" block disabled={ts.questions === 0} onClick={() => begin(ctx, topicSpec(subject, tid, topic.name, 5), 'topic_sheet')}>Practise this topic, 5 questions</Button>
        <Button variant="secondary" block disabled={ts.questions === 0} onClick={() => begin(ctx, topicSpec(subject, tid, topic.name, 5, true), 'topic_sheet')}>I know this. Test me with 5 harder questions</Button>
        <Button variant="ghost" block onClick={save} disabled={topicQids.length === 0}>Save these facts</Button>
      </div>
    </div>
  );
}
