# Practice #12 — Code-based vs Low-code: Smart Campus Room Availability Checker

**Student:** Ali Nurkadyr, ID 24B031934
**Class day/time:** <FILL IN>
**AI tool / version / model:** Claude (Claude Sonnet 5.5) — code-based implementation, tests, report draft, step-by-step guidance for the Appsmith build
**Low-code platform:** Appsmith (cloud, free trial)
**Live demo link:** <FILL IN>  |  **Repository:** https://github.com/izumi101/software

---

## 1. Shared requirement sheet (both solutions)

**User story:** As a student, I want to enter a future start time and a duration for a fictional campus room (Room 101) and see Available or Unavailable with a clear reason, so that I know whether I can book it.

**Acceptance criteria**

| ID | Criterion |
|----|-----------|
| AC1 | Start time must be in the future. |
| AC2 | Duration must be > 0 and ≤ 120 minutes. |
| AC3 | Overlapping bookings → Unavailable. |
| AC4 | Blocked room → Unavailable. |
| AC5 | Display a clear decision without changing existing bookings. |
| AC6 | Invalid input receives understandable feedback. |

**Contract**

- Inputs: `start` (datetime), `durationMin` (integer), `blocked` (boolean), fictional bookings.
- Outputs: `available` (boolean), `code` (reason code), `message` (visible text).
- Reason codes: `OK`, `INVALID_START`, `PAST_START`, `INVALID_DURATION`, `DURATION_RANGE`, `BLOCKED`, `OVERLAP`.
- Interval semantics: half-open `[start, end)`, so adjacent intervals are NOT an overlap.
- Check order: validation (AC1, AC2, AC6) → blocked (AC4) → overlap (AC3).

**Fictional bookings (Room 101)**

| ID | Start | End |
|----|-------|-----|
| B1 | 2030-01-15 10:00 | 2030-01-15 11:00 |
| B2 | 2030-01-15 13:00 | 2030-01-15 14:30 |
| B3 | 2030-01-16 09:00 | 2030-01-16 10:00 |

Test "current time" is fixed at 2030-01-10 08:00 for determinism.

---

## 2. Code-based implementation

Files: `engine.js` (rule engine, no DOM), `index.html` (UI), `tests.js` (Node tests), `test-output.txt` (saved real output).
Separation: validation → availability calculation → UI. UI renders with `textContent` only (no `innerHTML`). Responsive layout (max-width 640px, works on narrow screens).

## 3. Eight-case test table

| # | Input (start, duration, blocked) | Expected | Code-based observed | Low-code observed |
|---|----------------------------------|----------|---------------------|-------------------|
| T1 | 01-15 11:30, 60, no | Available | Available (`OK`) — PASS | Available — PASS |
| T2 | 01-15 10:30, 60, no | Unavailable (overlap) | Unavailable (`OVERLAP`) — PASS | Unavailable, overlap — PASS |
| T3 | 01-15 11:30, 60, blocked | Unavailable (blocked) | Unavailable (`BLOCKED`) — PASS | Unavailable, blocked — PASS |
| T4 | 01-15 11:30, 0, no | Validation error | `DURATION_RANGE` — PASS | Duration error — PASS |
| T5 | 01-15 11:30, 121, no | Validation error | `DURATION_RANGE` — PASS | Duration error — PASS |
| T6 | 01-09 11:30 (past), 60, no | Validation error | `PAST_START` — PASS | "Start time must be in the future" — PASS (used 2020-01-09T11:30, real clock) |
| T7 | 01-15 11:00, 120, no (adjacent to B1 end, ends at B2 start) | Available | Available (`OK`) — PASS | Available — PASS (2030-01-15T11:00, 120 min) |
| T8 | bookings after all checks | Unchanged | Unchanged, frozen — PASS | Bookings array unchanged (RoomJS screenshot after all tests) — PASS |

Code-based: **8 / 8**. Low-code (Appsmith): **8 / 8** (manual runs in the editor, screenshots attached). Code-based was run with `node tests.js`; extra edge cases E1–E4 also pass. Note: during development one extra test (E3) failed because of a wrong test input of mine (11:30+120 min overlaps B2); I fixed the test, not the rule.

---

## 4. Comparison matrix

| Criterion | Code-based | Low-code |
|-----------|-----------|----------|
| Functional tests | 8 / 8 | 8 / 8 |
| Build and repair time | ≈3 min total, AI-generated: setup 0 / implementation ≈2 / debugging ≈1 (one wrong test input E3 fixed) / testing <1 (`node tests.js`). Excludes my own review and GitHub publishing. | ≈23 min total, estimated from chat/screenshot timestamps: setup ≈5 / implementation ≈10 / debugging ≈3 (widgets named `Input1`/`Text1` instead of `Input_duration`/`Text_result` → linter error `'Input_duration' is not defined`; fixed by renaming) / testing ≈5 (T1–T8 plus security checks). **Estimates, not stopwatch measurements; the two columns are not equal conditions (AI-generated code vs. hand-built following a guide).** |
| Customization | Full: any rule, any library, any integration | Widgets and bindings were visual, but all rules (validation, blocked, overlap) had to be written in a ~25-line JS object (`RoomJS`). Nothing was impossible. Deliberate simplification: start time is a text input in ISO format (`YYYY-MM-DDTHH:mm`) instead of a date-time picker, so it is less user-friendly than the code version's native `datetime-local`. |
| Security controls | Own responsibility: validation, output encoding (`textContent`), dependency updates (none here), hosting config | App is private: Share dialog shows no invited users and "Make application public" is OFF. No datasources/connectors. Free trial (banner: expires in 15 days). Business data (bookings array) and rules live in client-side JS, visible to anyone who can open the app; acceptable here only because data is fictional. |
| Versioning / portability | Git, diff review, plain files, runs anywhere | Not verified: export. Git integration wizard (3 steps: provider, repository URL, SSH deploy key with write access) is available in the editor but was not connected in this run. Without Git, the app lives only in the Appsmith workspace (lock-in risk). Logic is not diffable as plain files unless Git is connected. |
| Ongoing cost | Hosting only (static page: free tier) | Trial expires in 15 days (banner), "Upgrade" button shown; full free-plan limits not verified. No subscription purchased. |

> Measured values (time, test counts) must come from your own run. Impressions go in a separate "Observations" note.

## 5. Brief recommendation (draft — adjust after your low-code run)

Both solutions passed all 8 acceptance tests, so correctness does not separate them. The differences are elsewhere. The code-based version is easier to test automatically (`node tests.js`), review and version, and has zero platform dependency. In Appsmith the UI was assembled visually, but the rules still had to be written as JavaScript, tests were manual, versioning needs a Git connection (not set up here), and the trial limits ongoing use. Low-code is reasonable for a quick internal UI or for non-developers; for rule-heavy logic that must be tested and maintained, I recommend the code-based approach. Caveat: time figures are estimates and the two builds were not done under equal conditions, so they should not be treated as a benchmark.

---

## 6. Security checklist

| Check | Code-based | Low-code |
|-------|-----------|----------|
| Input validation (type, range, empty) | Yes — `validate()`; tested E1, E2, T4–T6 | Two layers: widget type Number blocks letters (`abc` cannot be typed), and `RoomJS.check()` validates range/integer/date. Observed: `-5` → range error; `1.5` → "whole number"; empty Duration → range error ("greater than 0 and at most 120"; I had expected the "whole number" message — the Number widget apparently returns 0 for empty, still an understandable error). |
| Injection / XSS | No SQL, no DB. Output via `textContent`; no `innerHTML` | Tested `<script>alert(1)</script>` in Start: result "Please enter a valid start date and time.", no script executed. Output shown via Text widget binding `appsmith.store.result.message`. No custom HTML/JS widget used. |
| Auth / sensitive data | None by design; fictional data only | Private (public toggle OFF, no invited users). Fictional data only. |
| Secrets in client side | None | Queries tab shows "No queries to display"; no datasources, no passwords or API keys. |
| Least privilege (accounts, connectors, AI agent) | Static page, no connectors; AI had no repo/prod access | Single personal account; no connectors; AI had no access to the Appsmith workspace (I performed all actions myself). |
| SCA (dependencies) | Zero third-party dependencies | Platform is the dependency: vendor handles updates; note who owns patching |
| DAST (safe manual runtime check) | Tried `<script>` text and huge/negative/decimal numbers in my own page | Done only on my own app: script injection string, `-5`, `1.5`, `abc` (blocked by widget), empty value. No third-party scanning. |
| SAST perspective | Manual review of `engine.js`/`index.html`: no `eval`, no `innerHTML` | Manual review of `RoomJS`: no `eval`, no network calls, no writes to `bookings` (read-only `find`). |

No third-party service was scanned.

## 7. AI-use reflection (edit in your own words)

I used Claude to draft the code-based rule engine, UI and tests, and to guide the Appsmith build step by step with the prompt from the lecture slide (fictional data only, separate rules from presentation, provide tests, do not invent results). I ran the tests myself and the saved output is in `test-output.txt`. One AI-generated test was wrong (E3) — I found it from the failing run, verified by hand that the engine was correct, and fixed the test. AI claims about the platform were checked in the actual builder: for example, the AI's expected result for an empty Duration was wrong (observed message differs, see security checklist), and the AI-provided code needed correctly named widgets, which produced a linter error until I renamed `Input1`/`Text1`. Incomplete or simulated low-code behavior: none simulated; all T1–T8 were run in the Appsmith editor. Not done: Git connection, export check, full free-plan limit check, DatePicker-based input.
