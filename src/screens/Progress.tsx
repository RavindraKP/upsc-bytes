/* Progress: where the student honestly stands, and what would move it most. */
import { useEffect, useMemo } from 'react';
import { useApp } from '../app/context';
import { Button, Card, Empty, Icon, Section } from '../components/ui';
import {
  DAY, confidenceStats, daysStudiedThisWeek, daysUntil, prioritySections, topicStates
} from '../lib/model';
import { changeOver, fairItems, likeWithLike, overallReadiness } from '../lib/readiness';
import {
  BAND_LABEL, BackBar, DaysStrip, NOT_READY_N, NotReady, RangeBlock, SubjectBar, Tap, begin, checkSpec, joinNames, pc, plural,
  rangeWords, sectionSpec, subjectName, diagnosticQids
} from './shared';
import { shareProgress } from './share';

export function Progress() {
  const ctx = useApp();
  const { state, catalog, now } = ctx;

  const overall = useMemo(() => overallReadiness(catalog, state.answers, now), [catalog, state.answers, now]);
  const fair = useMemo(() => fairItems(catalog, state.answers, now), [catalog, state.answers, now]);
  const week = useMemo(() => daysStudiedThisWeek(state.sessions, state.answers, state.cards, now), [state.sessions, state.answers, state.cards, now]);
  const live = catalog.live;
  const weakest = prioritySections(catalog, state.answers, 1, live.map((s) => s.id))[0];
  const change = useMemo(() => changeOver(catalog, state.answers, now), [catalog, state.answers, now]);
  const like = useMemo(() => likeWithLike(catalog, state.answers, now), [catalog, state.answers, now]);
  const conf = useMemo(() => confidenceStats(state.answers), [state.answers]);
  const rightFair = fair.filter((i) => i.correct).length;
  const readySubjects = overall.subjects.filter((s) => s.ready);

  useEffect(() => {
    ctx.track('viewed', 'screen', { screen: 'progress' });
    ctx.track('viewed', 'readiness', { where: 'progress', band: overall.band, ready: overall.ready, n: fair.length, rangeWidth: overall.ready ? Math.round((overall.high - overall.low) * 100) : null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Why this band: weakest and strongest topics with at least 3 answers. */
  const topics = useMemo(() => {
    const out: { name: string; correct: number; attempted: number }[] = [];
    for (const s of live) {
      if (!s.map) continue;
      const ts = topicStates(s, state.answers, state.cards);
      for (const t of s.map.topics) {
        const x = ts[t.id];
        if (x && x.attempted >= 3) out.push({ name: t.name, correct: x.correct, attempted: x.attempted });
      }
    }
    return out.sort((a, b) => a.correct / a.attempted - b.correct / b.attempted || b.attempted - a.attempted);
  }, [live, state.answers, state.cards]);
  const down = topics[0];
  const up = topics.length > 1 ? topics[topics.length - 1] : undefined;

  const firstSubject = live[0]?.id;
  const practiseWeakest = () => {
    if (!weakest) return;
    ctx.track('opened', 'next_action', { screen: 'progress', kind: 'section' });
    begin(ctx, sectionSpec(catalog, state.answers, weakest.subject, weakest.id, weakest.name, 10), 'progress');
  };

  const onShare = async () => {
    try {
      const r = await shareProgress({
        bandLabel: BAND_LABEL[overall.band!], low: overall.low, high: overall.high, estimate: overall.estimate, answers: fair.length,
        daysStudied: week.count, daysToExam: daysUntil(state.profile?.examDate ?? '2027-05-23', now),
        subjects: readySubjects.map((s) => ({ name: catalog.subjects.find((x) => x.id === s.subject)?.name ?? '', low: s.low, high: s.high }))
      });
      ctx.toast(r === 'saved' ? 'Image saved. You can share it from your gallery.' : 'Shared.');
    } catch {
      ctx.toast('Could not make the image. Try again.');
    }
  };

  if (state.answers.length === 0) {
    return (
      <div className="screen">
        <div className="t-head"><h1 className="page-title">Progress</h1></div>
        <Card>
          <Empty icon="progress" title="Your range will show here" text={`Answer about ${NOT_READY_N} questions and we will show where you stand.`}
            action={<Button disabled={!firstSubject} onClick={() => firstSubject && begin(ctx, checkSpec(catalog, firstSubject), 'progress')}>Take a check</Button>} />
        </Card>
      </div>
    );
  }

  const changeWords = change
    ? change.real
      ? change.delta >= 0
        ? 'Your range has moved up. This is bigger than normal variation.'
        : 'Your range has moved down. This is bigger than normal variation. Check the sections listed above.'
      : 'Your range changed a little. Moves this small are normal from week to week, so do not read much into them.'
    : null;
  const then = now - 28 * DAY;
  const before = change ? overallReadiness(catalog, state.answers, then, then) : null;

  const likeAll = like.reduce((t, l) => ({ r: t.r + l.recent.accuracy * l.recent.n, rn: t.rn + l.recent.n, p: t.p + l.previous.accuracy * l.previous.n, pn: t.pn + l.previous.n }), { r: 0, rn: 0, p: 0, pn: 0 });

  return (
    <div className="screen">
      <div className="t-head"><h1 className="page-title">Progress</h1></div>

      <Card>
        <div className="stack">
          {overall.ready && overall.band ? (
            <RangeBlock r={overall} n={fair.length} extra={null} />
          ) : (
            <NotReady n={fair.length} label="to show your range" />
          )}
          {overall.ready && (
            <>
              <p className="rblock-meta">
                Covers {joinNames(readySubjects.map((s) => catalog.subjects.find((x) => x.id === s.subject)?.name ?? ''))}, {pc(overall.coverage)}% of the paper.{' '}
                <Tap title="Your raw accuracy" body={<><p>This is the plain count of your first attempts that were right: {rightFair} of {fair.length}.</p><p>Your range is different. It adjusts for how hard the questions were and how recent they are, so it can sit above or below this count.</p></>}>
                  {rightFair} of {fair.length} right
                </Tap>.
              </p>
              {(down || up) && (
                <Tap block title="Why this band" onOpen={() => ctx.track('opened', 'explainer', { which: 'why_band' })} body={
                  <>
                    {down && <p>Pulling you down: {down.name} ({down.correct} of {down.attempted} right).</p>}
                    {up && up !== down && <p>Holding you up: {up.name} ({up.correct} of {up.attempted} right).</p>}
                    <p>We only compare topics where you have answered at least 3 questions.</p>
                  </>
                }>
                  <span className="muted small">
                    {down && <>Pulling you down: <b>{down.name}</b> ({down.correct} of {down.attempted} right). </>}
                    {up && up !== down && <>Holding you up: <b>{up.name}</b> ({up.correct} of {up.attempted} right).</>}
                  </span>
                </Tap>
              )}
            </>
          )}
          {weakest && (
            <Button size="lg" block onClick={practiseWeakest}>Practise {weakest.name}</Button>
          )}
          <div className="link-row" style={{ marginTop: 0 }}>
            <Button variant="ghost" onClick={() => { ctx.track('opened', 'explainer', { which: 'how_score_works' }); ctx.open({ name: 'method' }); }}>How the score works</Button>
          </div>
        </div>
      </Card>

      <Section title="By subject">
        <div className="list">
          {live.map((s) => {
            const r = overall.subjects.find((x) => x.subject === s.id);
            if (!r) return null;
            return (
              <button key={s.id} className="list-btn" onClick={() => ctx.open({ name: 'subject', subject: s.id })}
                aria-label={`${s.name}. ${r.ready && r.band ? `${BAND_LABEL[r.band]}, ${rangeWords(r.low, r.high)}, ${plural(r.n, 'answer')}` : `${r.n} of about ${NOT_READY_N} answers`}`}>
                <span className="subj-main">
                  <span className="subj-top">
                    <span className="subj-name">{s.name}</span>
                    <span className="subj-meta">{r.ready && r.band ? `${BAND_LABEL[r.band]}, ${rangeWords(r.low, r.high)}` : `${r.n} of about ${NOT_READY_N} answers`}</span>
                  </span>
                  <SubjectBar r={r} n={r.n} />
                  {r.ready && <span className="subj-meta">{plural(r.n, 'answer')}</span>}
                </span>
                <Icon name="chevron" size={18} className="row-chev" />
              </button>
            );
          })}
          {catalog.subjects.filter((s) => s.status === 'coming').map((s) => (
            <div key={s.id} className="row soon" aria-label={`${s.name}, coming soon`}>
              <span className="row-main"><span className="row-title">{s.name}</span></span>
              <span className="row-sub">Coming soon</span>
            </div>
          ))}
        </div>
      </Section>

      {change && before && changeWords && (
        <Section title="Last four weeks">
          <Card>
            <div className="stack">
              <p>
                Four weeks ago: <b>{rangeWords(before.low, before.high)}</b>. Now: <b>{rangeWords(overall.low, overall.high)}</b>.
              </p>
              <p className="muted">
                <Tap title="Why we say real or small" body={<><p>Every range has some noise. We call a change real only when it is larger than ordinary variation, with about 95% confidence.</p></>}>{changeWords}</Tap>
              </p>
              {likeAll.rn > 0 && likeAll.pn > 0 && (
                <p className="muted">
                  On questions of the same difficulty, you went from <b>{pc(likeAll.p / likeAll.pn)}%</b> to <b>{pc(likeAll.r / likeAll.rn)}%</b> in the last 14 days.
                </p>
              )}
            </div>
          </Card>
        </Section>
      )}

      <Section title="This week"><DaysStrip data={week} /></Section>

      <Section title="Your confidence">
        <div className="list">
          {(['sure', 'fairly', 'guess'] as const).map((k) => {
            const s = conf[k];
            const label = k === 'sure' ? 'Sure' : k === 'fairly' ? 'Fairly sure' : 'Guess';
            const raw = s.raw;
            let advice: string | null = null;
            if (s.attempted >= 10 && raw !== null) {
              if (k === 'guess') advice = raw > 0.25 ? 'Your guesses beat chance. Attempt when you can rule out one option.' : 'Your pure guesses are below the 25% break-even. Skip them in sections you do not know.';
              if (k === 'sure' && raw < 0.6) advice = `Your Sure answers are right only ${pc(raw)}% of the time. Slow down on questions that feel familiar.`;
            }
            return (
              <div key={k} className="row" style={{ alignItems: 'flex-start' }}>
                <span className="row-main">
                  <span className="row-title">{label}</span>
                  <span className="row-sub">
                    {raw === null ? 'No answers yet' : (
                      <Tap title={`${label} answers`} body={<><p>{s.correct} of {s.attempted} answers marked {label} were right.</p><p>Break-even for guessing is 25% under UPSC marking (+2, -0.66).</p></>}>
                        {`right ${pc(raw)}% of the time (n=${s.attempted})`}
                      </Tap>
                    )}
                  </span>
                  {advice && <span className="row-sub" style={{ marginTop: 4, color: 'var(--ink)' }}>{advice}</span>}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      {overall.ready && overall.band && (
        <div className="share-row"><Button variant="secondary" icon="share" onClick={onShare}>Share my progress</Button></div>
      )}
    </div>
  );
}

/** The plain-language "How your score works" page. */
export function Method() {
  const ctx = useApp();
  const { state, catalog } = ctx;
  useEffect(() => { ctx.track('opened', 'explainer', { which: 'how_score_works' }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const doubt = () => {
    ctx.track('opened', 'explainer', { which: 'this_feels_wrong' });
    const w = prioritySections(catalog, state.answers, 1)[0];
    const subject = w?.subject ?? catalog.live[0]?.id;
    ctx.close();
    if (subject) begin(ctx, { kind: 'check', mode: 'practice', title: `Check: ${subjectName(catalog, subject)}`, subject, qids: diagnosticQids(catalog, subject, 5) }, 'progress');
  };
  return (
    <div className="screen overlay-page">
      <BackBar onBack={ctx.close} />
      <h1 className="page-title">How your score works</h1>
      <p className="page-sub">Plain words, no tricks.</p>
      <ol className="stack" style={{ paddingLeft: 20, margin: 0 }}>
        <li>We estimate your accuracy on UPSC-level questions from your answers.</li>
        <li>Only your first attempt at each question counts. Skipped questions and revision do not.</li>
        <li>Recent answers count more. An answer's weight halves every 21 days.</li>
        <li>The blue band is an 80% range. Your true level is inside it about 8 times in 10.</li>
        <li>We start cautious and move towards your real accuracy as you answer more.</li>
        <li>The 50% and 65% lines are our bands. About 65% accuracy on roughly 87 attempted questions matched last year's general cut-off.</li>
      </ol>
      <div className="stack" style={{ marginTop: 'var(--s6)' }}>
        <Button size="lg" block onClick={ctx.close}>Got it</Button>
        <Button variant="secondary" block onClick={doubt}>This does not feel right</Button>
      </div>
    </div>
  );
}
