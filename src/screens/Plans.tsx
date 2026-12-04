/* Plans: interest only, no payment (spec section 16). */
import { useEffect, useState } from 'react';
import { useApp } from '../app/context';
import { Button, Icon } from '../components/ui';
import { Chips, OverlayBar } from './forms';

type Tier = 'prelims_pass' | 'pass_plus';
type Band = 'under_1000' | '1000_2000' | '2000_3000' | 'above_3000';

const BANDS: { value: Band; label: string }[] = [
  { value: 'under_1000', label: 'Under Rs 1,000' },
  { value: '1000_2000', label: 'Rs 1,000 to 2,000' },
  { value: '2000_3000', label: 'Rs 2,000 to 3,000' },
  { value: 'above_3000', label: 'Above Rs 3,000' }
];

/** The saved interest is stored in `AppState.interest` as "tier" or "tier:band". */
function parseInterest(v: string | null): { tier: Tier | null; band: Band | null } {
  if (!v) return { tier: null, band: null };
  const [t, b] = v.split(':');
  const tier = t === 'prelims_pass' || t === 'pass_plus' ? t : null;
  const band = BANDS.some((x) => x.value === b) ? (b as Band) : null;
  return { tier, band };
}

const CARDS: { id: 'free' | Tier; name: string; price: string; items: string[] }[] = [
  { id: 'free', name: 'Free', price: 'Rs 0', items: ['Daily practice', 'Revision of your mistakes', 'Your range', 'One check per subject'] },
  { id: 'prelims_pass', name: 'Prelims Pass', price: 'About Rs 2,999', items: ['All subjects', 'Unlimited checkpoints and mocks', 'Full revision queue'] },
  { id: 'pass_plus', name: 'Pass Plus', price: 'About Rs 4,999', items: ['Everything in Prelims Pass', 'A personal readiness review before Prelims'] }
];

export function Plans() {
  const { state, update, close, toast, track } = useApp();
  const saved = parseInterest(state.interest);
  const [askPrice, setAskPrice] = useState(false);

  useEffect(() => { track('viewed', 'screen', { screen: 'plans' }); }, [track]);

  function interested(tier: Tier) {
    const keepBand = saved.tier === tier ? saved.band : null;
    update((s) => ({ ...s, interest: keepBand ? `${tier}:${keepBand}` : tier }));
    track('set', 'interest', { tier });
    toast('Thanks. We will tell you before it opens. No payment is taken.');
    setAskPrice(tier === 'prelims_pass' && !keepBand);
  }

  function chooseBand(band: Band) {
    update((s) => ({ ...s, interest: `prelims_pass:${band}` }));
    track('set', 'price_band', { band });
    setAskPrice(false);
    toast('Thanks. That helps us.');
  }

  return (
    <div className="screen plans ov-page">
      <OverlayBar title="" onBack={close} />
      <h1 className="page-title">Plans</h1>
      <p className="page-sub">UPSC Bytes is free to try. Paid plans are not open yet. Tell us what you would want.</p>

      <div className="stack">
        {CARDS.map((c) => {
          const on = c.id === saved.tier;
          return (
            <div key={c.id} className={`plan-card ${on ? 'on' : ''}`}>
              <div className="spread">
                <h2 className="plan-name">{c.name}</h2>
                {on && <span className="pill pill-marigold">You asked to be told</span>}
              </div>
              <p className="plan-price serif">{c.price}</p>
              <ul className="plan-list">
                {c.items.map((it) => <li key={it}><Icon name="check" size={18} /><span>{it}</span></li>)}
              </ul>
              {c.id === 'prelims_pass' && <Button size="lg" block onClick={() => interested('prelims_pass')}>Tell me when Prelims Pass opens</Button>}
              {c.id === 'pass_plus' && <Button variant="secondary" block onClick={() => interested('pass_plus')}>I am interested</Button>}
            </div>
          );
        })}
      </div>

      {askPrice && (
        <div className="card plan-ask" role="group" aria-label="Price question">
          <h2 className="plan-ask-title">What price would feel fair for the Prelims Pass?</h2>
          <Chips<Band> label="Fair price for the Prelims Pass" value="" columns={2} options={BANDS} onChange={chooseBand} />
          <Button variant="ghost" block onClick={() => setAskPrice(false)}>Skip</Button>
        </div>
      )}
      <p className="faint plan-foot">Packaging and prices are provisional and may change before paid plans open.</p>
    </div>
  );
}
