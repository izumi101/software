// Run: node tests.js
// Fixed "now" makes tests deterministic.
const E = require('./engine.js');
const NOW = new Date('2030-01-10T08:00');
const snapshot = JSON.stringify(E.BOOKINGS);

const cases = [
  ['T1', 'valid free interval -> Available',        { start: '2030-01-15T11:30', durationMin: 60, blocked: false }, { available: true,  code: 'OK' }],
  ['T2', 'overlap with booking -> Unavailable',     { start: '2030-01-15T10:30', durationMin: 60, blocked: false }, { available: false, code: 'OVERLAP' }],
  ['T3', 'blocked room -> Unavailable',             { start: '2030-01-15T11:30', durationMin: 60, blocked: true  }, { available: false, code: 'BLOCKED' }],
  ['T4', 'duration = 0 -> validation error',        { start: '2030-01-15T11:30', durationMin: 0,  blocked: false }, { available: false, code: 'DURATION_RANGE' }],
  ['T5', 'duration = 121 -> validation error',      { start: '2030-01-15T11:30', durationMin: 121, blocked: false }, { available: false, code: 'DURATION_RANGE' }],
  ['T6', 'past start -> validation error',          { start: '2030-01-09T11:30', durationMin: 60, blocked: false }, { available: false, code: 'PAST_START' }],
  ['T7', 'adjacent interval -> Available',          { start: '2030-01-15T11:00', durationMin: 120, blocked: false }, { available: true,  code: 'OK' }],
];

let pass = 0;
const rows = [];
for (const [id, name, input, exp] of cases) {
  const r = E.checkAvailability(input, E.BOOKINGS, NOW);
  const ok = r.available === exp.available && r.code === exp.code;
  if (ok) pass++;
  rows.push(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}  (observed: ${r.available ? 'Available' : 'Unavailable'}, ${r.code})`);
}
// T8: bookings unchanged after all checks (and objects are frozen)
const t8 = JSON.stringify(E.BOOKINGS) === snapshot && Object.isFrozen(E.BOOKINGS);
if (t8) pass++;
rows.push(`${t8 ? 'PASS' : 'FAIL'}  T8  booking data unchanged after checks`);

// Extra edge checks (not part of the 8, shown separately)
const extra = [
  ['E1', 'empty start',            { start: '', durationMin: 30 }, 'INVALID_START'],
  ['E2', 'non-numeric duration',   { start: '2030-01-15T11:30', durationMin: 'abc' }, 'INVALID_DURATION'],
  ['E3', 'duration = 120 allowed', { start: '2030-01-15T14:30', durationMin: 120 }, 'OK'],
  ['E4', 'ends exactly at booking start', { start: '2030-01-15T09:00', durationMin: 60 }, 'OK'],
];
for (const [id, name, input, code] of extra) {
  const r = E.checkAvailability(input, E.BOOKINGS, NOW);
  rows.push(`${r.code === code ? 'PASS' : 'FAIL'}  ${id}  ${name}  (observed: ${r.code})`);
}

console.log(rows.join('\n'));
console.log(`\nAcceptance tests: ${pass} / 8`);
process.exit(pass === 8 && rows.every((r) => r.startsWith('PASS')) ? 0 : 1);
