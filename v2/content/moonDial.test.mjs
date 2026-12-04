import test from "node:test";
import assert from "node:assert/strict";
import {moonStation,recordMoonStudy} from "./moonDial.mjs";
import {copyGuestJournal} from "./chapter.mjs";

test("moon dial phase boundaries include waxing, waning and the wrap to new moon",()=>{
  for(let i=0;i<8;i++)assert.equal(moonStation(i*45),i);
  assert.equal(moonStation(22.5),1);
  assert.equal(moonStation(337.5),0);
  assert.equal(moonStation(undefined),null);
});
test("study retries, daily repeat and guest copy preserve recorded positions",()=>{
  const book={days:{}},date="2026-12-04";
  assert.equal(recordMoonStudy(book,date,315,7),book);
  const earned=recordMoonStudy(book,date,315,0);
  assert.equal(earned.moonStudies[date],7);
  assert.equal(recordMoonStudy(earned,date,315,0),earned);
  assert.deepEqual(copyGuestJournal(book,earned),earned);
  const later=recordMoonStudy(earned,"2026-12-05",0,1);
  assert.deepEqual(Object.values(later.moonStudies),[7,0]);
});
