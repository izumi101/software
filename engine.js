// Smart Campus Room Availability Checker — deterministic rule engine (no DOM, no I/O).
// Fictional data only. Validation, availability calculation and UI are separate layers.

(function (root) {
  'use strict';

  const MAX_DURATION = 120;

  // Fictional bookings for ROOM-101 (times are local, ISO-like strings).
  const BOOKINGS = Object.freeze([
    Object.freeze({ id: 'B1', start: '2030-01-15T10:00', end: '2030-01-15T11:00' }),
    Object.freeze({ id: 'B2', start: '2030-01-15T13:00', end: '2030-01-15T14:30' }),
    Object.freeze({ id: 'B3', start: '2030-01-16T09:00', end: '2030-01-16T10:00' }),
  ]);

  const MESSAGES = {
    OK: 'Available: the room is free for the requested interval.',
    INVALID_START: 'Please enter a valid start date and time.',
    PAST_START: 'Start time must be in the future.',
    INVALID_DURATION: 'Duration must be a whole number of minutes.',
    DURATION_RANGE: 'Duration must be greater than 0 and at most 120 minutes.',
    BLOCKED: 'Unavailable: the room is blocked.',
    OVERLAP: 'Unavailable: the interval overlaps an existing booking.',
  };

  // ---- Layer 1: validation (AC1, AC2, AC6) ----
  function validate(input, now) {
    const start = new Date(input.start);
    if (!input.start || Number.isNaN(start.getTime())) return { ok: false, code: 'INVALID_START' };
    const d = Number(input.durationMin);
    if (input.durationMin === '' || input.durationMin === null || input.durationMin === undefined ||
        !Number.isInteger(d)) return { ok: false, code: 'INVALID_DURATION' };
    if (d <= 0 || d > MAX_DURATION) return { ok: false, code: 'DURATION_RANGE' };
    if (start.getTime() <= now.getTime()) return { ok: false, code: 'PAST_START' };
    return { ok: true, start, durationMin: d };
  }

  // ---- Layer 2: availability (AC3, AC4) ----
  // Half-open intervals [start, end): adjacent intervals do NOT overlap.
  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  function checkAvailability(input, bookings, now) {
    const v = validate(input, now || new Date());
    if (!v.ok) return { available: false, valid: false, code: v.code, message: MESSAGES[v.code] };

    if (input.blocked) return { available: false, valid: true, code: 'BLOCKED', message: MESSAGES.BLOCKED };

    const s = v.start.getTime();
    const e = s + v.durationMin * 60000;
    const hit = bookings.find((b) => overlaps(s, e, new Date(b.start).getTime(), new Date(b.end).getTime()));
    if (hit) return { available: false, valid: true, code: 'OVERLAP', message: MESSAGES.OVERLAP, conflictId: hit.id };

    return { available: true, valid: true, code: 'OK', message: MESSAGES.OK };
  }

  const api = { checkAvailability, validate, overlaps, BOOKINGS, MESSAGES, MAX_DURATION };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RoomEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
