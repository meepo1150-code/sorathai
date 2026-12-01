# Supabase staging · December 1, 2026

Project `sorathai-v2-staging`, region Singapore, reference `ugkekhynhidurpbkqkel`, API https://ugkekhynhidurpbkqkel.supabase.co. Provisioning quote USD 0/month. This checkpoint supersedes the pre-provisioning notes in WORK_HANDOFF.md.

Applied 001_learning.sql and 002_account_progress.sql from a3195bed. Activated six draft bilingual lessons as atlas-beta-1. Verified healthy project status, the active release count and absence of anonymous execute on the answer RPC.

A rolled-back transaction on hosted PostgreSQL simulated two authenticated subjects. Locked lesson returned zero; eligible completion returned 25; replay returned zero; first account snapshot showed 25 and second account was empty. No reward rows remained after QA. This test covers hosted SQL roles, not a GoTrue-issued JWT or native device interaction.

Security Advisor flags two authenticated SECURITY DEFINER RPCs. Both are intentional entry points into private data, bind user identity with auth.uid() and use empty search paths. Private reward ledger has RLS enabled without a direct client policy. Retain review before production. Next: end-to-end sign-in with Auth, PostgREST checks and account sync in the mobile client.
