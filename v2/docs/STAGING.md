# Supabase staging · December 1, 2026

Project `sorathai-v2-staging`, region Singapore, reference `ugkekhynhidurpbkqkel`, API https://ugkekhynhidurpbkqkel.supabase.co. Provisioning quote USD 0/month. This checkpoint supersedes the pre-provisioning notes in WORK_HANDOFF.md.

Applied 001_learning.sql and 002_account_progress.sql from a3195bed. Activated six draft bilingual lessons as atlas-beta-1. Verified healthy project status, the active release count and absence of anonymous execute on the answer RPC.

A rolled-back transaction on hosted PostgreSQL simulated two authenticated subjects. Locked lesson returned zero; eligible completion returned 25; replay returned zero; first account snapshot showed 25 and second account was empty. No reward rows remained after QA. This test covers hosted SQL roles, not a GoTrue-issued JWT or native device interaction.

Security Advisor flags two authenticated SECURITY DEFINER RPCs. Both are intentional entry points into private data, bind user identity with auth.uid() and use empty search paths. Private reward ledger has RLS enabled without a direct client policy. Retain review before production. Next: end-to-end sign-in with Auth, PostgREST checks and account sync in the mobile client.

## Account sync checkpoint
Signed-in Atlas answers now use the hosted RPC, while guests retain the SQLite collection. The Me page supports email/password registration, login, refresh and logout. Explicit refresh and foreground refresh read the server ledger. Guest points are never submitted as account points. The staging client holds tokens in memory; users sign in again after process termination. Physical-device checks and the email confirmation return flow remain outstanding.

Executed qa/hosted-sync.mjs against the hosted project with two disposable confirmed accounts. Three real password logins issued independent sessions, including two for the same account. Concurrent answers resulted in 25 total XP. A second lesson submitted from the other session brought both snapshots to 50. The unrelated account remained empty. Guests could not read account progress. Test sessions were signed out, and both fixture identities and reward rows were removed. This tests the shared mobile service layer via Node, not simulated SQL roles.

The V2 Android staging preview workflow packages the staging application ID in release mode using the Expo template's development signing key. The resulting APK is for internal device testing. No store publication, EAS account or production signing key is involved.
