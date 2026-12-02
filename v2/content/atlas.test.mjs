import test from "node:test";
import assert from "node:assert/strict";
import {lessons,sources,available,complete,nextQuestion} from "./atlas.mjs";
test("bilingual catalog graph, sources and answer keys",()=>{
  const seen = [];
  for(const lesson of lessons) {
    assert.ok(!seen.includes(lesson.id) && sources[lesson.source] && available(lesson,seen));
    for(const locale of ["en","th"]) assert.ok(lesson[locale].length===5 && lesson[locale].every(s=>s.trim()));
    assert.deepEqual(complete(lesson.id,1-lesson.correct,seen),seen);
    seen.push(lesson.id);
  }
  assert.equal(new Set(lessons.filter(l=>!l.requires.length).map(l=>l.discipline)).size,5);
});
test("mastery prerequisite, retry and duplicate completion",()=>{
  assert.deepEqual(complete("western.phase",0,[]),[]);
  const first = complete("western.longitude",1,[]);
  assert.equal(complete("western.longitude",1,first),first);
  assert.equal(complete("western.phase",0,first).length,2);
});
test("continue through all remaining questions from any open introduction",()=>{
  for(const start of lessons.filter(item=>available(item,[]))){
    let current=start, done=[];
    while(current){
      assert.ok(!done.includes(current.id) && available(current,done));
      done=complete(current.id,current.correct,done);
      current=nextQuestion(current.id,done);
    }
    assert.equal(done.length,lessons.length);
  }
});
