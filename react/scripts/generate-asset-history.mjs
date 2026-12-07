// Generates src/data/asset-history.json: 100,000 asset history events.
// Plain Node, no dependencies. A fixed seed makes every run produce the
// same data. The output file is git-ignored; run `npm run fixtures:history`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROWS = 100_000;
const SEED = 20261207;
const END = Date.UTC(2026, 11, 1); // 2026-12-01, fixed so output never changes
const START = END - 3 * 365 * 24 * 60 * 60 * 1000; // last 3 years

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8').replace(/^﻿/, ''));

const assets = readJson('src/data/assets.json').assets;
const people = readJson('src/data/people.json').people.map((p) => p.name ?? p.fullName ?? String(p));
const users = [...new Set(['Jake Turner', 'Mike Sullivan', 'Laura Bennett', ...people])];
const events = ['assigned', 'repaired', 'handed over', 'retired'];
const locations = [...new Set(assets.map((a) => a.location))];
const notes = {
  assigned: ['Issued to new starter', 'Reassigned after team move', 'Loan for project work'],
  repaired: ['Battery replaced', 'Screen replaced under warranty', 'Keyboard repaired', 'Reimaged after fault'],
  'handed over': ['Handover signed by both parties', 'Handover during office move', 'Handover at depot'],
  retired: ['End of life, data wiped', 'Beyond economic repair', 'Sent for recycling'],
};

// mulberry32: small, fast, deterministic PRNG
let state = SEED >>> 0;
function rand() {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (list) => list[Math.floor(rand() * list.length)];

const rows = new Array(ROWS);
for (let i = 0; i < ROWS; i++) {
  const asset = pick(assets);
  const event = pick(events);
  rows[i] = {
    id: `H-${String(i + 1).padStart(6, '0')}`,
    assetId: asset.id,
    assetName: asset.title,
    event,
    date: new Date(START + Math.floor(rand() * (END - START))).toISOString(),
    user: pick(users),
    location: pick(locations),
    note: pick(notes[event]),
  };
}

const out = join(root, 'src/data/asset-history.json');
writeFileSync(out, JSON.stringify(rows));
console.log(`Wrote ${rows.length} rows to src/data/asset-history.json`);
