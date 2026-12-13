import { SPECIES } from './species.js';

export function createLedger() {
  return {
    catches: [], // {species, weight, value, day, perfect}
    bestWeight: {},
    discovered: new Set(),
    dayTotals: [0, 0, 0],
  };
}

export function recordCatch(ledger, speciesId, weight, value, day, perfect) {
  const entry = { species: speciesId, weight, value, day, perfect, time: Date.now() };
  ledger.catches.unshift(entry);
  if (ledger.catches.length > 40) ledger.catches.pop();
  ledger.discovered.add(speciesId);
  const prev = ledger.bestWeight[speciesId];
  if (prev === undefined || weight > prev) ledger.bestWeight[speciesId] = weight;
  ledger.dayTotals[day - 1] = (ledger.dayTotals[day - 1] || 0) + value;
  return entry;
}

export function dayValue(ledger, day) {
  return ledger.dayTotals[day - 1] || 0;
}

export function logbook(ledger) {
  return SPECIES.map((sp) => ({
    id: sp.id,
    name: sp.name,
    discovered: ledger.discovered.has(sp.id),
    bestWeight: ledger.bestWeight[sp.id],
  }));
}