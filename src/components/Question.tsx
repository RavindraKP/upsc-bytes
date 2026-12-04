/* Pieces of the question player: stem, options, confidence row, reasons, key fact, memory ladder.
   Used by the Player, the mistakes review and the lesson drills. See docs/design/screen-spec.md section 7. */
import type { ReactNode } from 'react';
import { Icon } from './ui';
import type { Confidence, Question } from '../lib/types';
import { LETTERS, TRAP_COPY, displayOrder, ladderState, reasonOrder } from '../screens/playerLogic';
import { REVIEW_INTERVALS_DAYS } from '../lib/model';

export type OptState = 'idle' | 'chosen' | 'correct' | 'wrong' | 'right-chosen';

export function Stem({ q }: { q: Question }) {
  return <p className="q-stem" id="q-stem">{q.stem}</p>;
}

interface OptionListProps {
  q: Question;
  /** Display order as original indices (shuffled in Revise). */
  order?: number[];
  chosen: number | null;
  eliminated: number[];
  /** When true, the answer is shown: options lock and the right one is marked. */
  revealed?: boolean;
  /** Hide rule-out controls (after Check, and in the mistakes review). */
  noRule?: boolean;
  onChoose?: (i: number) => void;
  onRule?: (i: number) => void;
}

function stateOf(i: number, chosen: number | null, answer: number, revealed: boolean): OptState {
  if (!revealed) return chosen === i ? 'chosen' : 'idle';
  if (i === answer) return chosen === i ? 'right-chosen' : 'correct';
  return chosen === i ? 'wrong' : 'idle';
}

function stateWords(s: OptState, ruled: boolean): string {
  if (ruled) return ', ruled out';
  if (s === 'chosen') return ', selected';
  if (s === 'right-chosen') return ', your answer, correct';
  if (s === 'correct') return ', the correct answer';
  if (s === 'wrong') return ', your answer, wrong';
  return '';
}

export function OptionList({ q, order, chosen, eliminated, revealed = false, noRule = false, onChoose, onRule }: OptionListProps) {
  const ord = displayOrder(q.options.length, order);
  return (
    <div className="pl-options" role="group" aria-labelledby="q-stem">
      {ord.map((orig, pos) => {
        const s = stateOf(orig, chosen, q.answer, revealed);
        const ruled = eliminated.includes(orig) && !revealed;
        const cls = s === 'right-chosen' ? 'correct' : s;
        return (
          <div className="pl-optrow" key={orig}>
            <button
              type="button"
              className={`opt pl-opt ${cls === 'idle' ? '' : cls} ${ruled ? 'ruled' : ''} ${revealed ? 'locked' : ''} ${s === 'right-chosen' || s === 'correct' ? 'pl-pulse' : ''}`}
              aria-label={`Option ${LETTERS[pos]}, ${q.options[orig].text}${stateWords(s, ruled)}`}
              aria-pressed={revealed ? undefined : chosen === orig}
              aria-disabled={ruled || revealed}
              disabled={revealed}
              onClick={() => !ruled && onChoose?.(orig)}
            >
              <span className="opt-letter" aria-hidden="true">{LETTERS[pos]}</span>
              <span className="opt-text">{q.options[orig].text}</span>
              {revealed && (s === 'correct' || s === 'right-chosen') && (
                <span className="pl-optmark pl-optmark-good"><Icon name="check" size={18} />{s === 'right-chosen' ? 'Your answer' : 'Right answer'}</span>
              )}
              {revealed && s === 'wrong' && (
                <span className="pl-optmark pl-optmark-bad"><Icon name="cross" size={18} />Your answer</span>
              )}
            </button>
            {!noRule && !revealed && (
              <button
                type="button"
                className={`pl-rule ${ruled ? 'on' : ''}`}
                aria-label={ruled ? `Bring back option ${LETTERS[pos]}` : `Rule out option ${LETTERS[pos]}`}
                aria-pressed={ruled}
                onClick={() => onRule?.(orig)}
              >
                <Icon name="strike" size={20} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

const CONF: { value: Confidence; label: string; key: string }[] = [
  { value: 'sure', label: 'Sure', key: 'S' },
  { value: 'fairly', label: 'Fairly sure', key: 'F' },
  { value: 'guess', label: 'Guess', key: 'G' }
];

export function ConfidenceRow({ value, onChange }: { value: Confidence | null; onChange: (c: Confidence) => void }) {
  return (
    <div className="pl-conf" role="radiogroup" aria-label="How sure are you?">
      <span className="pl-conf-title" id="conf-title">How sure are you?</span>
      <div className="pl-conf-seg">
        {CONF.map((c) => (
          <button key={c.value} type="button" role="radio" aria-checked={value === c.value} className={value === c.value ? 'on' : ''} onClick={() => onChange(c.value)}>
            {value === c.value && <Icon name="check" size={16} />}
            {c.label}
            <kbd className="pl-kbd" aria-hidden="true">{c.key}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Every option with its reason, chosen and right ones first. */
export function ReasonList({ q, chosen }: { q: Question; chosen: number | null }) {
  const ord = reasonOrder(chosen, q.answer, q.options.length);
  return (
    <ul className="pl-reasons">
      {ord.map((i) => {
        const right = i === q.answer;
        const mine = i === chosen;
        return (
          <li key={i} className={right ? 'good' : mine ? 'bad' : ''}>
            <span className="pl-reason-head">
              <span className="pl-reason-letter">{LETTERS[i]}</span>
              <span className="pl-reason-tag">
                {right ? <><Icon name="check" size={14} />Right answer</> : mine ? <><Icon name="cross" size={14} />Your answer</> : 'Not this one'}
              </span>
            </span>
            <span className="pl-reason-text">{q.options[i].text}</span>
            <span className="pl-reason-why">{q.options[i].why}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function TrapTag({ q }: { q: Question }) {
  if (!q.trap) return null;
  const t = TRAP_COPY[q.trap];
  return (
    <p className="pl-trap">
      <span className="pill pill-marigold">Trap: {t.name}</span>
      <span>{t.line}</span>
    </p>
  );
}

export function KeyFact({ q }: { q: Question }) {
  return (
    <figure className="pl-fact">
      <figcaption>Key fact</figcaption>
      <p className="serif">{q.card}</p>
      <small>Source: {q.source}</small>
    </figure>
  );
}

/** The memory ladder: four dots for the 1, 3, 7 and 21 day reviews. */
export function Ladder({ step, graduated = false, compact = false }: { step: number; graduated?: boolean; compact?: boolean }) {
  const states = ladderState(step, graduated);
  const label = graduated ? 'Mastered' : `Review after ${REVIEW_INTERVALS_DAYS[Math.min(step, 3)]} ${REVIEW_INTERVALS_DAYS[Math.min(step, 3)] === 1 ? 'day' : 'days'}`;
  return (
    <span className={`pl-ladder ${compact ? 'compact' : ''}`} role="img" aria-label={`Memory ladder, step ${Math.min(step + 1, 4)} of 4. ${label}.`}>
      {states.map((s, i) => (
        <span key={i} className={`pl-rung ${s}`}>
          <span className="pl-dot">{s === 'done' && <Icon name="check" size={10} />}</span>
          <span className="pl-rung-label">{REVIEW_INTERVALS_DAYS[i]}</span>
        </span>
      ))}
    </span>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="pl-hint">{children}</p>;
}
