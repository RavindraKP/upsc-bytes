#!/usr/bin/env node
/**
 * Converts a questions CSV (see content/questions-template.csv) into the app's JSON bank.
 * Usage: node scripts/import-questions.mjs <file.csv> [--write]
 * Without --write it only checks the file and reports problems.
 * Save the spreadsheet as "CSV UTF-8" from Excel or Google Sheets. Line breaks inside a cell are kept.
 */
import fs from 'node:fs';

const BANK = new URL('../src/data/polity.json', import.meta.url);
const MAP = new URL('../src/data/polityMap.json', import.meta.url);
const COLS = ['id','section','map_topic','pattern','difficulty','year','paper','stem','option_a','option_b','option_c','option_d','why_a','why_b','why_c','why_d','answer','card','source'];

export function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== '')) rows.push(row);
  return rows;
}

export function convert(rows, bank, map) {
  const errors = [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const missing = COLS.filter((c) => !header.includes(c));
  if (missing.length) return { questions: [], errors: [`Missing columns: ${missing.join(', ')}`] };
  const col = (r, name) => (r[header.indexOf(name)] ?? '').trim();
  const sections = new Set(bank.sections.map((s) => s.id));
  const patterns = new Set(bank.patterns.map((p) => p.id));
  const topics = new Set(map.topics.map((t) => t.id));
  const seen = new Set();
  const questions = [];
  rows.slice(1).forEach((r, k) => {
    const line = k + 2;
    const err = (m) => errors.push(`Row ${line}: ${m}`);
    const id = col(r, 'id');
    if (!id) return err('id is empty');
    if (seen.has(id)) err(`duplicate id ${id}`);
    seen.add(id);
    const section = col(r, 'section');
    if (!sections.has(section)) err(`unknown section "${section}" (use one of: ${[...sections].join(', ')})`);
    const mapTopic = col(r, 'map_topic');
    if (!topics.has(mapTopic)) err(`unknown map_topic "${mapTopic}"`);
    const pattern = col(r, 'pattern');
    if (!patterns.has(pattern)) err(`unknown pattern "${pattern}" (use one of: ${[...patterns].join(', ')})`);
    const difficulty = Number(col(r, 'difficulty') || 2);
    if (![1, 2, 3].includes(difficulty)) err('difficulty must be 1, 2 or 3');
    const yearText = col(r, 'year');
    const year = yearText ? Number(yearText) : undefined;
    if (yearText && !(year >= 1979 && year <= 2100)) err(`year "${yearText}" looks wrong`);
    const stem = col(r, 'stem');
    if (stem.length < 10) err('stem is too short');
    const letters = ['a', 'b', 'c', 'd'];
    const options = letters.map((l) => ({ text: col(r, `option_${l}`), why: col(r, `why_${l}`) }));
    options.forEach((o, i) => {
      if (!o.text) err(`option_${letters[i]} is empty`);
      if (o.why.length < 5) err(`why_${letters[i]} is missing: every option needs an explanation`);
    });
    const ans = col(r, 'answer').toLowerCase();
    const answer = letters.indexOf(ans);
    if (answer < 0) err(`answer must be a, b, c or d (got "${ans}")`);
    const card = col(r, 'card');
    if (card.length < 10) err('card (the key fact) is missing');
    const source = col(r, 'source');
    if (!source) err('source is missing');
    const q = { id, section, topic: map.topics.find((t) => t.id === mapTopic)?.name ?? mapTopic, pattern, difficulty, stem, options, answer, card, source, mapTopic };
    if (year) { q.year = year; q.paper = col(r, 'paper') || `UPSC CSE Prelims ${year}, GS Paper I`; }
    questions.push(q);
  });
  return { questions, errors };
}

if (process.argv[1] && process.argv[1].endsWith('import-questions.mjs')) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node scripts/import-questions.mjs <file.csv> [--write]'); process.exit(1); }
  const bank = JSON.parse(fs.readFileSync(BANK, 'utf8'));
  const map = JSON.parse(fs.readFileSync(MAP, 'utf8'));
  const { questions, errors } = convert(parseCsv(fs.readFileSync(file, 'utf8')), bank, map);
  if (errors.length) { console.error(`${errors.length} problem(s) found, nothing imported:\n` + errors.map((e) => '  - ' + e).join('\n')); process.exit(1); }
  const byId = new Map(bank.questions.map((q) => [q.id, q]));
  let added = 0, updated = 0;
  for (const q of questions) { if (byId.has(q.id)) updated++; else added++; byId.set(q.id, q); }
  console.log(`${questions.length} question(s) checked: ${added} new, ${updated} updated.`);
  if (process.argv.includes('--write')) {
    bank.questions = [...byId.values()];
    fs.writeFileSync(BANK, JSON.stringify(bank, null, 2) + '\n');
    console.log('Saved to src/data/polity.json. Run npm test to check everything.');
  } else console.log('Check only. Add --write to save.');
}
