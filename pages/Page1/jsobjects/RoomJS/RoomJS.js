export default {
  bookings: [
    { id: "B1", start: "2030-01-15T10:00", end: "2030-01-15T11:00" },
    { id: "B2", start: "2030-01-15T13:00", end: "2030-01-15T14:30" },
    { id: "B3", start: "2030-01-16T09:00", end: "2030-01-16T10:00" }
  ],
  check() {
    const res = (available, valid, code, message) => ({ available, valid, code, message });
    const start = new Date(Input_start.text);
    if (!Input_start.text || isNaN(start.getTime()))
      return res(false, false, "INVALID_START", "Please enter a valid start date and time.");
    const raw = Input_duration.text;
    const d = Number(raw);
    if (raw === "" || !Number.isInteger(d))
      return res(false, false, "INVALID_DURATION", "Duration must be a whole number of minutes.");
    if (d <= 0 || d > 120)
      return res(false, false, "DURATION_RANGE", "Duration must be greater than 0 and at most 120 minutes.");
    if (start.getTime() <= Date.now())
      return res(false, false, "PAST_START", "Start time must be in the future.");
    if (Switch_blocked.isSwitchedOn)
      return res(false, true, "BLOCKED", "Unavailable: the room is blocked.");
    const s = start.getTime(), e = s + d * 60000;
    const hit = this.bookings.find(b => s < new Date(b.end).getTime() && new Date(b.start).getTime() < e);
    if (hit) return res(false, true, "OVERLAP", "Unavailable: the interval overlaps an existing booking.");
    return res(true, true, "OK", "Available: the room is free for the requested interval.");
  }
}