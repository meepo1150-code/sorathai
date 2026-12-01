import {PGlite} from "@electric-sql/pglite";
import {readFile} from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import {importRelease, validateRelease} from "./import-release.mjs";
import {lessons} from "../content/atlas.mjs";
test("PostgreSQL rewards: private ledger, authenticated identity, canonical replay, release and prerequisites", async()=>{
  const db = new PGlite();
  try {
    await db.exec(`create role authenticated; create role anon;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
      $$select nullif(current_setting('test.actor',true),'')::uuid$$;
      insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');`);
    await db.exec("alter default privileges in schema public grant execute on functions to anon, authenticated");
    for (const migration of ["001_learning.sql","002_account_progress.sql"])
      await db.exec(await readFile(new URL(migration,import.meta.url),"utf8"));
    const progress = async () => (await db.query("select public.sorathai_progress() as snapshot")).rows[0].snapshot;
    for(const release of ["one","two"]) await importRelease(db,release,[...lessons].reverse());
    await assert.rejects(importRelease(db,"one",lessons),/duplicate key/);
    await db.exec("insert into sorathai_private.active_catalog(release_id) values ('one'); set role anon");
    const answer = async(id,choice,release="one")=>(await db.query("select public.sorathai_answer($1,$2,$3) as xp",[release,id,choice])).rows[0].xp;
    await assert.rejects(answer("western.longitude",1),/permission denied/);
    await assert.rejects(progress(),/permission denied/);
    await db.exec("set role authenticated");
    await assert.rejects(progress(),/authentication required/);
    await assert.rejects(answer("western.longitude",1),/authentication required/);
    await db.exec("set test.actor='00000000-0000-0000-0000-000000000001'");
    await assert.rejects(db.query("select * from sorathai_private.lesson_rewards"),/permission denied/);
    assert.equal(await answer("western.phase",0),0);
    assert.equal(await answer("western.longitude",0),0);
    assert.equal(await answer("western.longitude",1),25);
    assert.equal(await answer("western.phase",0),25);
    assert.equal(await answer("western.longitude",1),0);
    assert.deepEqual(await progress(),{lessonXp:50,completedLessons:["western.longitude","western.phase"]});
    await db.exec("reset role; update sorathai_private.active_catalog set release_id='two'; set role authenticated");
    await assert.rejects(answer("western.longitude",1),/refresh catalog/);
    assert.equal(await answer("western.longitude",1,"two"),0);
    await db.exec("set test.actor='00000000-0000-0000-0000-000000000002'");
    assert.deepEqual(await progress(),{lessonXp:0,completedLessons:[]});
    assert.equal(await answer("western.phase",0,"two"),0);
    assert.equal(await answer("western.longitude",1,"two"),25);
    assert.deepEqual(await progress(),{lessonXp:25,completedLessons:["western.longitude"]});
    await db.exec("reset role; delete from auth.users where id='00000000-0000-0000-0000-000000000001'");
    assert.equal((await db.query("select sum(xp)::integer as total from sorathai_private.lesson_rewards")).rows[0].total,25);
  } finally {await db.close();}
});

test("release validation rejects cycles, missing prerequisites and missing translations",()=>{
  for (const invalid of [{requires:[lessons[0].id]}, {requires:["unknown"]}, {en:[]}])
    assert.throws(()=>validateRelease([{...lessons[0],...invalid}]));
});
