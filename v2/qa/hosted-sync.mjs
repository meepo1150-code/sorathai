// Use fresh, confirmed QA accounts in the staging project. Supply fixture paths locally.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {createAccountClient,readProgress,submitAnswer} from "../account/client.mjs";
const [one,two]=JSON.parse(await readFile(process.argv[2],"utf8"));
assert.notEqual(one.email,two.email);
const clients=[createAccountClient(),createAccountClient(),createAccountClient()];
try{
  await assert.rejects(readProgress(clients[0]));
  for(const [index,user] of [one,one,two].entries()){
    const {error}=await clients[index].auth.signInWithPassword({email:user.email,password:user.password});
    if(error) throw Error("Staging sign-in failed: "+error.code);
  }
  const [first,second,other]=clients;
  assert.equal((await readProgress(first)).lessonXp,0);
  assert.equal((await submitAnswer(first,"western.longitude",0)).lessonXp,0);
  const results=await Promise.all([first,second].map(c=>submitAnswer(c,"western.longitude",1)));
  assert.ok(results.every(r=>r.lessonXp===25));
  assert.deepEqual(await readProgress(second),{lessonXp:25,completedLessons:["western.longitude"]});
  assert.equal((await readProgress(other)).lessonXp,0);
  assert.equal((await submitAnswer(second,"western.phase",0)).lessonXp,50);
  assert.equal((await readProgress(first)).lessonXp,50);
  console.log("Hosted Auth and RPC passed: guest denial, three sign-ins, retry, concurrent award, bidirectional sync, account isolation.");
}finally{
  await Promise.all(clients.map(c=>c.auth.signOut({scope:"local"})));
}
