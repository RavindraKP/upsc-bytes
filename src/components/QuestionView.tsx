import { useEffect, useMemo, useRef, useState } from 'react';
import type { Confidence, Question, Reason } from '../lib/types';
import { shuffledOrder } from '../lib/model';
import { CONFIDENT_MISTAKE_LINE, TRAP_NAME, trapLine } from '../lib/examiner';

const LETTERS = ['a', 'b', 'c', 'd', 'e'];

const REASONS: { id: Reason; label: string }[] = [
  { id: 'didnt_know', label: "Didn't know it" },
  { id: 'confused', label: 'Confused two things' },
  { id: 'misread', label: 'Misread the question' },
  { id: 'guessed', label: 'Guessed' }
];

interface Props {
  q: Question;
  patternName: string;
  sectionName: string;
  label?: string;
  showFeedback: boolean;
  onSubmit: (chosen: number | null, confidence: Confidence | null, timeMs: number) => void;
  onReason?: (r: Reason) => void;
  onNext: () => void;
  nextLabel?: string;
}

export function QuestionView({ q, patternName, sectionName, label, showFeedback, onSubmit, onReason, onNext, nextLabel }: Props) {
  const order = useMemo(() => shuffledOrder(q.options.length), [q.id]);
  const [selected, setSelected] = useState<number | null>(null); // original option index
  const [submitted, setSubmitted] = useState<{ chosen: number | null; confidence: Confidence | null } | null>(null);
  const [reason, setReason] = useState<Reason | null>(null);
  const started = useRef(Date.now());

  useEffect(() => {
    setSelected(null);
    setSubmitted(null);
    setReason(null);
    started.current = Date.now();
  }, [q.id]);

  const submit = (confidence: Confidence | null, chosen: number | null) => {
    setSubmitted({ chosen, confidence });
    onSubmit(chosen, confidence, Date.now() - started.current);
    if (!showFeedback) onNext();
  };

  const lines = q.stem.split('\n');
  const isCorrect = submitted && submitted.chosen === q.answer;

  return (
    <article className="qcard">
      <div className="qmeta">
        {label && <span className={`pill ${label === 'Confident mistake' ? 'warn' : ''}`}>{label}</span>}
        {q.year && <span className="pill pyq">PYQ {q.year}</span>}
        <span className="pill quiet">{sectionName}</span>
        <span className="pill quiet" title={patternName}>{TRAP_NAME[q.pattern] ?? patternName}</span>
      </div>
      <div className="stem">
        {lines.map((l, i) => (
          <p key={i} className={/^\d+\./.test(l) ? 'stmt' : ''}>{l}</p>
        ))}
      </div>

      <ol className="options">
        {order.map((oi, di) => {
          const o = q.options[oi];
          const state = !submitted || !showFeedback
            ? selected === oi ? 'selected' : ''
            : oi === q.answer ? 'right' : oi === submitted.chosen ? 'wrong' : 'dim';
          return (
            <li key={oi}>
              <button
                className={`option ${state}`}
                disabled={!!submitted}
                onClick={() => setSelected(oi)}
                aria-pressed={selected === oi}
              >
                <span className="letter">({LETTERS[di]})</span>
                <span>{o.text}</span>
              </button>
              {submitted && showFeedback && <p className={`why ${oi === q.answer ? 'why-right' : ''}`}>{o.why}</p>}
            </li>
          );
        })}
      </ol>

      {!submitted && (
        <div className="submit">
          {selected === null ? (
            <>
              <p className="hint">Pick an answer, then say how sure you are.</p>
              <button className="ghost" onClick={() => submit(null, null)}>Skip this question</button>
            </>
          ) : (
            <>
              <p className="hint">How sure are you?</p>
              <div className="conf">
                <button className="primary" onClick={() => submit('sure', selected)}>Sure</button>
                <button className="primary" onClick={() => submit('fairly', selected)}>Fairly sure</button>
                <button className="primary" onClick={() => submit('guess', selected)}>Guess</button>
              </div>
            </>
          )}
        </div>
      )}

      {submitted && showFeedback && (
        <div className="feedback">
          <p className={`verdict ${isCorrect ? 'ok' : submitted.chosen === null ? 'skip' : 'bad'}`}>
            {isCorrect ? 'Correct (+2 marks)' : submitted.chosen === null ? 'Skipped (0 marks)' : 'Incorrect (−0.66 marks)'}
          </p>
          {submitted.chosen !== null && trapLine(q.pattern, !!isCorrect) && (
            <p className={`trapline ${isCorrect ? 'ok' : ''}`}>{trapLine(q.pattern, !!isCorrect)}</p>
          )}
          {submitted.chosen !== null && !isCorrect && submitted.confidence === 'sure' && (
            <p className="confident">{CONFIDENT_MISTAKE_LINE}</p>
          )}
          <div className="factcard">
            <span className="factlabel">Key fact</span>
            <p>{q.card}</p>
            <span className="source">Source: {q.source}</span>
          </div>
          {submitted.chosen !== null && !isCorrect && onReason && (
            <div className="reasons">
              <p className="hint">Why did you get this wrong? (optional)</p>
              <div className="chips">
                {REASONS.map((r) => (
                  <button
                    key={r.id}
                    className={`chip ${reason === r.id ? 'on' : ''}`}
                    onClick={() => {
                      setReason(r.id);
                      onReason(r.id);
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="hint small">This fact is now in your weak spots. It will come back tomorrow.</p>
            </div>
          )}
          <button className="primary wide" onClick={onNext}>{nextLabel ?? 'Next'}</button>
        </div>
      )}
    </article>
  );
}
