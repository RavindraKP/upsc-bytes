/* Revise hub: what to revise today, and a one-tap start. */
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Card, Empty, Icon, Pill, Section, Sheet } from '../components/ui';
import { DAY, REVIEW_INTERVALS_DAYS, reviseEarlySet, revisionQueue, startOfLocalDay } from '../lib/model';
import {
  QuestionPeek, Tap, begin, confidentDue, plural, practiceSpec, reviseEarlySpec, reviseSpec
} from './shared';

function whenText(ts: number, now: number): string {
  const days = Math.round((startOfLocalDay(ts) - startOfLocalDay(now)) / DAY);
  if (days <= 1) return 'tomorrow';
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { weekday: 'long' }) + (days > 6 ? ', ' + d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
}

export function ReviseHub() {
  const ctx = useApp();
  const { state, catalog, now } = ctx;
  const [savedOpen, setSavedOpen] = useState(false);
  const [peek, setPeek] = useState<string | null>(null);

  useEffect(() => { ctx.track('viewed', 'screen', { screen: 'revise' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const queue = useMemo(() => revisionQueue(catalog, state.cards, state.answers, now), [catalog, state.cards, state.answers, now]);
  const confident = useMemo(() => confidentDue(state, catalog, now), [state, catalog, now]);
  const dueCount = queue.cards.length;
  const minutes = Math.max(1, Math.round(dueCount * 0.5));
  const active = Object.values(state.cards).filter((c) => !c.graduated && catalog.byId[c.qid]);
  const hasCards = Object.keys(state.cards).length > 0;
  const nextDue = active.filter((c) => c.due > now).sort((a, b) => a.due - b.due)[0];
  const nextDay = nextDue ? startOfLocalDay(nextDue.due) : 0;
  const nextCount = nextDue ? active.filter((c) => startOfLocalDay(c.due) === nextDay).length : 0;
  const early = reviseEarlySet(catalog, state, 15, undefined, now).length;

  const bySubject = catalog.live
    .map((s) => ({ s, n: revisionQueue(catalog, state.cards, state.answers, now, s.id).total }))
    .filter((x) => x.n > 0);

  const saved = state.bookmarks.map((id) => catalog.byId[id]).filter(Boolean);
  const mastered = Object.values(state.cards)
    .filter((c) => c.graduated && catalog.byId[c.qid])
    .map((c) => {
      const last = state.answers.filter((a) => a.qid === c.qid && a.mode === 'review').reduce((t, a) => Math.max(t, a.ts), 0);
      return { c, ts: last || c.created };
    })
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 5);

  const start = (spec = reviseSpec(state, catalog, now)) => {
    ctx.track('opened', 'next_action', { screen: 'revise', kind: 'revise' });
    begin(ctx, spec, 'revise_hub');
  };

  const peekQ = peek ? catalog.byId[peek] ?? null : null;

  return (
    <div className="screen">
      <div className="t-head"><h1 className="page-title">Revise</h1></div>

      {!hasCards ? (
        <Card>
          <Empty icon="revise" title="Your mistakes will show up here"
            text="When you get a question wrong, it comes back here at the right time so you remember it."
            action={<Button onClick={() => begin(ctx, practiceSpec('quick'), 'revise_hub')}>Practise a few questions</Button>} />
        </Card>
      ) : dueCount > 0 ? (
        <Card tone="marigold">
          <div className="due-hero">
            <div>
              <div className="due-count">
                <Tap title="Why this many" body={
                  <>
                    <p>These are the cards whose review day has come. Confident mistakes come first, then the ones that have waited longest.</p>
                    <p>We show at most 15 a day so revision stays short. {queue.later > 0 ? `${plural(queue.later, 'more card')} will be here tomorrow.` : 'Anything beyond that waits for tomorrow.'}</p>
                  </>
                }>{dueCount}</Tap>
              </div>
              <div className="due-line">due today, about {plural(minutes, 'minute')}</div>
            </div>
            <Button size="lg" block onClick={() => start()}>Start revision</Button>
            {queue.later > 0 && <p className="faint">{plural(queue.later, 'more card')} will wait for tomorrow.</p>}
          </div>
        </Card>
      ) : (
        <Card>
          <div className="due-hero">
            <div>
              <h2 className="reco-title">Nothing due today</h2>
              <p className="muted" style={{ marginTop: 6 }}>
                {nextDue ? `Your next review is ${whenText(nextDue.due, now)}: ${plural(nextCount, 'card')}.` : 'You have no active cards right now.'}
              </p>
            </div>
            {early > 0 && (
              <>
                <Button size="lg" block onClick={() => start(reviseEarlySpec(state, catalog, now))}>Revise early</Button>
                <p className="faint">This does not change your review dates.</p>
              </>
            )}
          </div>
        </Card>
      )}

      {hasCards && (
        <Section title="Pick what to revise">
          <div className="list">
            <button className="list-btn" disabled={confident.length === 0}
              onClick={() => start(reviseSpec(state, catalog, now, { confidentOnly: true }))}>
              <span className="row-icon tone-bad"><Icon name="flag" size={20} /></span>
              <span className="row-main">
                <span className="row-title">Confident mistakes ({confident.length})</span>
                <span className="row-sub">{confident.length ? 'You were sure and wrong. These stick best when fixed first.' : 'None due. Wrong answers marked Sure show up here.'}</span>
              </span>
              {confident.length > 0 && <Icon name="chevron" size={18} className="row-chev" />}
            </button>
            {bySubject.map(({ s, n }) => (
              <button key={s.id} className="list-btn" onClick={() => start(reviseSpec(state, catalog, now, { subject: s.id }))} aria-label={`${s.name}, ${n} due`}>
                <span className="row-main"><span className="row-title">{s.name}</span><span className="row-sub">Due by subject</span></span>
                <span className="row-value">{n}</span>
                <Icon name="chevron" size={18} className="row-chev" />
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Saved and mastered">
        <div className="list">
          <button className="list-btn" onClick={() => setSavedOpen(true)} disabled={saved.length === 0}>
            <span className="row-icon"><Icon name="bookmark" size={20} /></span>
            <span className="row-main"><span className="row-title">Saved questions ({saved.length})</span><span className="row-sub">{saved.length ? 'Tap to read them again.' : 'Save a question after you answer it.'}</span></span>
            {saved.length > 0 && <Icon name="chevron" size={18} className="row-chev" />}
          </button>
        </div>
        {mastered.length > 0 && (
          <div style={{ marginTop: 'var(--s4)' }}>
            <div className="sec-title">Recently mastered</div>
            <div className="list">
              {mastered.map(({ c, ts }) => (
                <div key={c.qid} className="row">
                  <span className="row-icon tone-good"><Icon name="check" size={20} /></span>
                  <span className="row-main">
                    <span className="row-title" style={{ fontWeight: 500 }}>{catalog.byId[c.qid].topic}</span>
                    <span className="row-sub">{catalog.subjects.find((s) => s.id === catalog.byId[c.qid].subject)?.name}</span>
                  </span>
                  <Pill tone="good">{new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Pill>
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      <Section>
        <details className="how">
          <summary>How revision works <Icon name="chevron" size={18} className="row-chev" /></summary>
          <div className="how-body">
            <div className="ladder" aria-hidden="true">{REVIEW_INTERVALS_DAYS.map((d) => <span key={d} className="ladder-dot on" title={`${d} days`} />)}</div>
            <p style={{ marginTop: 8 }}>1 day, 3 days, 7 days, 21 days. A wrong answer sends a card back to 1 day. A correct answer at 21 days means mastered.</p>
          </div>
        </details>
      </Section>

      <Sheet open={savedOpen} onClose={() => setSavedOpen(false)} title="Saved questions">
        <div className="list">
          {saved.map((q) => (
            <button key={q.id} className="list-btn" onClick={() => setPeek(q.id)}>
              <span className="row-main"><span className="row-title" style={{ fontWeight: 500 }}>{q.stem.split('\n')[0].slice(0, 90)}</span><span className="row-sub">{q.topic}</span></span>
              <Icon name="chevron" size={18} className="row-chev" />
            </button>
          ))}
        </div>
        <div className="sheet-actions">
          <Button variant="secondary" block onClick={() => { setSavedOpen(false); begin(ctx, { kind: 'saved', mode: 'practice', title: 'Saved questions', qids: saved.map((q) => q.id).slice(0, 50) }, 'revise_hub'); }}>Practise these</Button>
        </div>
      </Sheet>
      <QuestionPeek q={peekQ} open={!!peekQ} onClose={() => setPeek(null)} />
    </div>
  );
}
