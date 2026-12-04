# ChatGPT Work execution brief
Read v2/README.md, GDD.md, DATA_AND_ARCHITECTURE.md, ROADMAP.md and the actual current branch before changing anything. User approved global-first premium minimalist astrology + RPG, iOS/Android, subscription + ads, theme not final. Work end-to-end, not just plans. Follow roadmap from actual checkpoint. Audit existing changes and preserve V1. Use official sources for current library/license/store requirements; never invent tests, data or source citations. Implement, execute tests, fix regressions, commit and record evidence, then proceed to next task without approval for ordinary reversible development. If a task is blocked, continue independent work. Ask only for owner identity, credentials via secure service setup, cost/legal approval, physical-device action or production publication. No bypass of store rules, no paid spend, no real ad traffic, no production merge. Keep data-driven catalogs, English+Thai, no fake astronomical accuracy, no coercive engagement or pay-to-win. Prioritize a usable tested vertical slice over huge unverified data dumps. Keep a durable checkpoint after each phase. Report actual files, SHA/PR, tests and next action; if session ends, hand off resumable status without claiming background execution.

## Resume the December 1 engine/mobile checkpoint
Fetch origin/v2/global-mobile and run the README commands at its current head. The previous baseline was 0ad90ca. Tests include 12 HKO solar terms, four USNO phases, two Chinese new-year boundaries, DST/day-line cases, quiz prerequisites, PostgreSQL role and replay tests plus the original 212 progression assertions. V1 Node regression suite has 71 cases. Run node --test tests/*.test.js from repository root. CI Hermes export is a packaging check only. Draft PR/commit URLs are recorded in the owner report.

Next owner-controlled dependency is access to a separate staging Supabase project for real Auth and two concurrent database sessions. Do not seed or migrate V1. Pending work that can run locally includes catalog publication/version integrity, journal and quests, wider independent reference coverage, testable native interaction flows and simulation of expanded content. Review phase status before marking any system production-ready.

### Verified remote and concurrency checkpoint
Implementation commit 53561890204222cdd4d4fc78ac466e0363f3696e passed GitHub Actions run 46582093790 (npm ci, 25 Node test cases including the existing 212 assertions, dual Expo Hermes export). V1 Node regression passed 71/71. npm audit --omit=dev reported zero known findings after overriding @expo/fingerprint's minimatch to 11.0.1. Fingerprint generation and Expo dependency compatibility checks passed. These are dated dependency checks.

Eight independent TCP clients on a disposable PostgreSQL 19 server submitted the same authenticated lesson answer concurrently. Awards sorted descending were 25, 0, 0, 0, 0, 0, 0, 0. The harness supplies an auth.uid test shim. Hosted JWT and device sync remain unverified. Reproduce with Node 24 in an empty temporary directory: install embedded-postgres@19.0.0-beta.20 and pg@8.23.1, copy qa/reward-race.mjs into that directory, run node reward-race.mjs /absolute/path/to/v2/database/001_learning.sql. Uses local port 55447 and creates a disposable database. Next integration needs the V2 staging project URL and secure access, followed by signed previews and device QA.

### Account progress readback
Owner confirmed no V2 staging project exists yet. Apply database/001_learning.sql followed by database/002_account_progress.sql to a dedicated staging project. Signed-in clients can call sorathai_progress() with no arguments to read their canonical completed lesson IDs and lesson XP. Integration tests exercise two identities, empty state, duplicate answers, absent identity and named anon privileges. No hosted resource has been provisioned. Hosted Auth, device sign-in and mobile sync are pending.

### Current hosted/account milestone
STAGING.md supersedes the prior provisioning notes. The internal Expo client integrates real sign-in and server-backed lesson progress. Hosted two-session synchronization passed. npm test passed 25 cases and Expo exported both native Hermes bundles. Run the Android staging preview workflow for a device build. Next gate: install on a device, register with an owned email, confirm the address, and verify sign-in/foreground refresh after switching accounts. Check iOS device behavior separately.

## Chapter 1 — The Moon Road · 2026-12-04
Mobile baseline 7281098; Sites baseline v20, c6b69c2. Both use the same chapter UI and content. The web preview uses its web storage adapter and web export dependencies. Native uses Expo SQLite.

| Activity | Award and frequency | Use |
| --- | --- | --- |
| Draw today's card | 10 XP per local reading date | Three distinct dates open the interactive spread |
| Complete any of six lessons | 25 XP per first completion | Collection and progression; Rin shares the observation lesson award |
| Reach level 2 (40 XP) | First groove hint available during carving | Ask Mek before answering |
| Carve the daily seal | One seal per date | Unlock camp with the courtyard discovery; reuse the seal for later hints |
| Hang a lantern | One choice per date | Chapter page and a question offered on a later reading |

Cloud Chromium QA used isolated browser storage, a 320 × 600 frame and desktop. Day one: draw, rest, reload, resume, switch language, Rin, incorrect observation, retry, courtyard, Mek, back from lesson, pass, carve, camp, chapter page. Final web build: from zero XP to camp, level-2 hint, simulated date rollover while open, carry Curiosity into the next reading (The Star Seed), skip ahead to December 10, select an independent question, unlock the three-position spread. The third position was selected in the UI. The clock and test controls exist only in a separate QA copy. Native and web Node suites passed 35/35 each. Expo export checked web and native bundles.

Only authenticated lesson completion and its XP synchronize to staging. Other chapter progress is per-profile on the device. Optional copy into an empty local signed-in journal retains the guest original; independently tested empty/nonempty and repeat-copy behavior. Live guest → sign-in → sign-out → sign-in on this build and physical Android/iOS checks remain open. Do not treat a Hermes export as an installed app test.
