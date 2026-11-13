import { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import type { AppState, TopicStatus } from '../lib/types';
import { neighbours, topicPracticeSet, topicStates } from '../lib/model';
import { bank, syllabusMap as map } from '../lib/bank';
const TOPIC = Object.fromEntries(map.topics.map((t) => [t.id, t]));
const SECTION = Object.fromEntries(map.sections.map((s) => [s.id, s.name]));

export const STATUS_LABEL: Record<TopicStatus, string> = {
  strong: 'Strong',
  learning: 'Learning',
  weak: 'Weak spot',
  none: 'Not started',
  empty: 'No questions yet'
};
const STATUS_VAR: Record<TopicStatus, string> = {
  strong: '--good',
  learning: '--mid',
  weak: '--bad',
  none: '--muted',
  empty: '--line'
};

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
}

/** Fixed radial layout: sections on an inner ring, their topics fanned out beyond. */
function positions(): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = { root: { x: 0, y: 0 } };
  const counts = map.sections.map((s) => Math.max(map.topics.filter((t) => t.section === s.id).length, 2));
  const total = counts.reduce((a, b) => a + b, 0);
  let a = -Math.PI / 2;
  map.sections.forEach((s, i) => {
    const span = (2 * Math.PI * counts[i]) / total;
    const mid = a + span / 2;
    pos['s_' + s.id] = { x: 300 * Math.cos(mid), y: 300 * Math.sin(mid) };
    const kids = map.topics.filter((t) => t.section === s.id);
    kids.forEach((t, j) => {
      const ang = a + (span * (j + 0.5)) / kids.length;
      const r = 520 + (j % 2) * 110;
      pos[t.id] = { x: r * Math.cos(ang), y: r * Math.sin(ang) };
    });
    a += span;
  });
  return pos;
}

interface Props {
  state: AppState;
  onPractise: (topicId: string, label: string) => void;
}

export default function MapScreen({ state, onPractise }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const states = useMemo(() => topicStates(map, bank, state.answers, state.cards), [state.answers, state.cards]);
  const [selected, setSelected] = useState<string | null>(() => {
    const firstWeak = map.topics.find((t) => states[t.id].status === 'weak');
    return firstWeak ? firstWeak.id : 'a21';
  });
  const selectedRef = useRef<string | null>(selected);

  const counts = useMemo(() => {
    const c: Record<TopicStatus, number> = { strong: 0, learning: 0, weak: 0, none: 0, empty: 0 };
    for (const t of map.topics) c[states[t.id].status]++;
    return c;
  }, [states]);

  useEffect(() => {
    if (!box.current) return;
    const pos = positions();
    const els: cytoscape.ElementDefinition[] = [{ data: { id: 'root', label: 'Polity', kind: 'root' } }];
    for (const s of map.sections) {
      els.push({ data: { id: 's_' + s.id, label: s.name, kind: 'section' } });
      els.push({ data: { id: 'e_r_' + s.id, source: 'root', target: 's_' + s.id, kind: 'tree' } });
    }
    for (const t of map.topics) {
      els.push({ data: { id: t.id, label: t.name, kind: 'topic', status: states[t.id].status } });
      els.push({ data: { id: 'e_' + t.id, source: 's_' + t.section, target: t.id, kind: 'tree' } });
    }
    map.links.forEach(([a, b], i) => els.push({ data: { id: 'x' + i, source: a, target: b, kind: 'link' } }));

    const cy = cytoscape({
      container: box.current,
      elements: els,
      layout: { name: 'preset', positions: pos },
      minZoom: 0.15,
      maxZoom: 3,
      wheelSensitivity: 0.25,
      style: [
        {
          selector: 'node',
          style: {
            label: 'data(label)',
            'font-size': 13,
            color: cssVar('--ink'),
            'text-valign': 'bottom',
            'text-margin-y': 4,
            'text-wrap': 'wrap',
            'text-max-width': '120px',
            'min-zoomed-font-size': 7,
            'text-outline-color': cssVar('--surface'),
            'text-outline-width': 2,
            width: 18,
            height: 18
          }
        },
        { selector: 'node[kind="root"]', style: { 'background-color': cssVar('--ink'), width: 44, height: 44, 'font-size': 24, 'font-weight': 700 } },
        { selector: 'node[kind="section"]', style: { 'background-color': cssVar('--accent'), width: 28, height: 28, 'font-size': 19, 'font-weight': 700, 'text-max-width': '170px' } },
        ...(['strong', 'learning', 'weak', 'none', 'empty'] as TopicStatus[]).map((st) => ({
          selector: `node[status="${st}"]`,
          style: st === 'empty'
            ? { 'background-color': cssVar('--surface'), 'border-width': 2, 'border-color': cssVar('--line'), 'border-style': 'dashed' as const }
            : { 'background-color': cssVar(STATUS_VAR[st]) }
        })),
        { selector: 'edge', style: { width: 1, 'line-color': cssVar('--line'), 'curve-style': 'bezier' } },
        { selector: 'edge[kind="link"]', style: { 'line-style': 'dashed', 'line-color': cssVar('--accent'), opacity: 0.45, width: 1.2 } },
        { selector: '.faded', style: { opacity: 0.3 } },
        { selector: 'node.sel', style: { 'border-width': 4, 'border-color': cssVar('--accent'), width: 26, height: 26, 'font-size': 16, 'font-weight': 700, 'min-zoomed-font-size': 0, 'z-index': 10 } },
        { selector: 'node.hl', style: { 'min-zoomed-font-size': 0, 'z-index': 9 } },
        { selector: 'edge.hl', style: { opacity: 1, width: 2.5 } }
      ]
    });
    cy.on('tap', 'node[kind="topic"]', (e) => setSelected(e.target.id()));
    cyRef.current = cy;
    // Open zoomed on the selected topic and its links; the whole map is one tap away (Fit).
    const sel = selectedRef.current ? cy.getElementById(selectedRef.current) : null;
    if (sel && sel.length) cy.fit(sel.closedNeighborhood(), 40);
    else cy.fit(undefined, 16);
    return () => cy.destroy();
  }, [states]);

  useEffect(() => {
    selectedRef.current = selected;
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().removeClass('faded hl sel');
    if (!selected) return;
    const n = cy.getElementById(selected);
    if (!n.length) return;
    const nb = n.closedNeighborhood();
    cy.elements().not(nb).addClass('faded');
    nb.addClass('hl');
    n.addClass('sel');
  }, [selected, states]);

  const focusOn = (id: string) => {
    setSelected(id);
    const cy = cyRef.current;
    if (cy) cy.animate({ fit: { eles: cy.getElementById(id).closedNeighborhood(), padding: 30 } }, { duration: 300 });
  };

  const t = selected ? TOPIC[selected] : null;
  const ts = selected ? states[selected] : null;
  const linked = selected ? neighbours(map, selected) : [];
  const practiceCount = selected ? topicPracticeSet(map, bank, selected, 10).length : 0;

  return (
    <section className="screen">
      <h1>Polity syllabus map</h1>
      <p className="lead">Every Polity topic, coloured by how you're doing. Dashed blue lines link topics that are asked together. Tap a topic to practise it with its links.</p>

      <div className="mapsummary">
        {(['strong', 'learning', 'weak', 'none'] as TopicStatus[]).map((s) => (
          <span key={s}><i className="dot" style={{ background: `var(${STATUS_VAR[s]})` }} />{STATUS_LABEL[s]} <b>{counts[s]}</b></span>
        ))}
        <span><i className="dot hollow" />{STATUS_LABEL.empty} <b>{counts.empty}</b></span>
      </div>

      <div className="mapbox">
        <div ref={box} className="cy" role="img" aria-label="Graph of Polity syllabus topics coloured by progress" />
        <button className="ghost fitbtn" onClick={() => cyRef.current?.fit(undefined, 16)}>Show whole map</button>
      </div>

      {t && ts && (
        <div className="topicpanel">
          <span className="eyebrow">{SECTION[t.section]}</span>
          <h2>{t.name}</h2>
          <span className="ref">{t.ref}</span>
          <p>{t.desc}</p>
          <p className="status">
            <i className={`dot ${ts.status === 'empty' ? 'hollow' : ''}`} style={ts.status === 'empty' ? undefined : { background: `var(${STATUS_VAR[ts.status]})` }} />
            {STATUS_LABEL[ts.status]}
            {ts.attempted > 0 && ` · ${ts.correct} of ${ts.attempted} correct`}
            {ts.activeCards > 0 && ` · ${ts.activeCards} weak-spot card${ts.activeCards === 1 ? '' : 's'}`}
          </p>
          {linked.length > 0 && (
            <>
              <p className="hint">Linked topics</p>
              <div className="chips">
                {linked.map((id) => (
                  <button key={id} className="chip" onClick={() => focusOn(id)}>
                    <i className={`dot ${states[id].status === 'empty' ? 'hollow' : ''}`} style={states[id].status === 'empty' ? undefined : { background: `var(${STATUS_VAR[states[id].status]})` }} />
                    {TOPIC[id].name}
                  </button>
                ))}
              </div>
            </>
          )}
          {practiceCount > 0 ? (
            <button className="primary wide" onClick={() => onPractise(t.id, t.name)}>
              Practise this topic and its links ({practiceCount} question{practiceCount === 1 ? '' : 's'})
            </button>
          ) : (
            <p className="hint small">No questions for this topic or its links yet. They're being added.</p>
          )}
        </div>
      )}

      <h2>All topics</h2>
      {map.sections.map((s) => (
        <div key={s.id} className="syllabus">
          <h3>{s.name}</h3>
          <ul>
            {map.topics.filter((x) => x.section === s.id).map((x) => {
              const st = states[x.id].status;
              return (
                <li key={x.id}>
                  <button className={`syllitem ${selected === x.id ? 'on' : ''}`} onClick={() => { focusOn(x.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <i className={`dot ${st === 'empty' ? 'hollow' : ''}`} style={st === 'empty' ? undefined : { background: `var(${STATUS_VAR[st]})` }} />
                    <span>{x.name}</span>
                    <small>{STATUS_LABEL[st]}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
