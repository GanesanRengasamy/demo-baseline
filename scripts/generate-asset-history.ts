import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const COUNT = 100_000
const SEED = 20240601

// mulberry32: small deterministic PRNG
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(SEED)
const pick = <T,>(xs: T[]): T => xs[Math.floor(rand() * xs.length)]

const names = ['Dell Latitude 7440', 'MacBook Pro 14', 'ThinkPad T14', 'HP EliteDesk 800', 'Dell U2723QE', 'PowerEdge R750', 'Cisco Catalyst 9200', 'iPhone 15', 'HP LaserJet M507']
const eventTypes = ['Assigned', 'Returned', 'Repaired', 'Moved', 'Updated', 'Audited', 'Retired']
const people = ['Alice Johnson', 'Bob Smith', 'Carla Gomez', 'Dev Patel', 'Emma Brown', 'Farid Khan', 'Grace Lee', 'Hiro Tanaka']
const locations = ['New York', 'London', 'Berlin', 'Singapore', 'Sydney', 'Toronto']
const notes = ['Routine check', 'Assigned to new hire', 'Screen replaced', 'Moved during office reshuffle', 'Firmware updated', 'Annual audit', 'End of life']

const start = Date.UTC(2020, 0, 1)
const span = Date.UTC(2024, 0, 1) - start

const events = Array.from({ length: COUNT }, (_, i) => ({
  id: i + 1,
  assetTag: `AST-${String(Math.floor(rand() * 200) + 1).padStart(4, '0')}`,
  assetName: pick(names),
  eventType: pick(eventTypes),
  performedBy: pick(people),
  timestamp: new Date(start + Math.floor(rand() * span)).toISOString(),
  location: pick(locations),
  notes: pick(notes),
}))

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../src/fixtures/assetHistory.json')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(events))
console.log(`Wrote ${events.length} events to ${out}`)
