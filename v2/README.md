# Sorathai V2

English/Thai offline-first mobile prototype. All work is scoped to this directory. V1 remains a separate website.

With Node 24, run in v2:

    npm ci
    npm test
    node progression/inventory.mjs
    npm start
    CI=1 EXPO_NO_TELEMETRY=1 npx expo export --platform all --max-workers 2

The export produces Hermes bundles. Signed native builds and physical-device acceptance are separate gates. See docs/ROADMAP.md, docs/ASTROLOGY_AUDIT.md, docs/ADR-001.md and docs/WORK_HANDOFF.md.
