import test from "node:test";
import assert from "node:assert/strict";
import { skyAt, foundations, dailySky } from "./reading.mjs";
import { resolveBirth } from "./profile.mjs";
const distance = (a,b) => Math.abs(((a-b+540)%360)-180);
const terms = [
  ["01-20T14:07",300], ["02-19T04:13",330], ["03-20T03:06",0], ["04-19T14:00",30],
  ["05-20T13:00",60], ["06-20T20:51",90], ["07-22T07:44",120], ["08-22T14:55",150],
  ["09-22T12:44",180], ["10-22T22:15",210], ["11-21T19:56",240], ["12-21T09:21",270]
];
for (const [stamp,longitude] of terms) test("HKO solar term "+stamp, () => {
  const sky = skyAt("2024-"+stamp+":00Z");
  assert.ok(distance(sky.sunLongitude,longitude)<0.03);
  assert.equal(sky.sunSignIndex,null);
});
for (const [stamp,angle] of [["04-08T18:21",0],["04-15T19:13",90],["04-23T23:49",180],["05-01T11:27",270]])
  test("USNO lunar phase "+stamp, () => assert.ok(distance(skyAt("2024-"+stamp+":00Z").lunarPhaseAngle,angle)<0.04));
test("validates Gregorian dates, instants and coordinates", () => {
  for (const instant of ["2023-02-29T12:00:00Z","2024-03-01T24:00:00Z","2024-03-01","1899-12-31T12:00:00Z"]) assert.throws(()=>skyAt(instant));
  assert.throws(()=>resolveBirth({date:"2024-02-29",latitude:0}));
  const day = foundations({date:"2024-02-29",latitude:90,longitude:180});
  assert.equal(day.civilWeekday,4);
  assert.equal(day.natalSky,null);
  assert.equal(day.numerology.lifePath,3);
});
test("folds, gaps, date line, fractional offsets and unknown zone", () => {
  const birth = (date,time,zone) => resolveBirth({date,time,zone});
  assert.deepEqual(birth("2024-11-03","01:30","America/New_York").instants,["2024-11-03T05:30:00.000Z","2024-11-03T06:30:00.000Z"]);
  assert.equal(birth("2024-03-10","02:30","America/New_York").status,"missing-local-time");
  assert.equal(birth("2011-12-30","12:00","Pacific/Apia").status,"missing-local-time");
  assert.equal(birth("2024-02-29","00:15","Asia/Kathmandu").instants[0],"2024-02-28T18:30:00.000Z");
  assert.equal(birth("2024-02-29","00:15").status,"unknown-zone");
  assert.equal(foundations({date:"2024-04-01",time:"06:30",zone:"Asia/Bangkok"}).natalSky.sunSignIndex,0);
});
test("HKO year boundaries and limited coverage", () => {
  for (const [date,animal] of [["2024-02-09","rabbit"],["2024-02-10","dragon"],["2025-01-28","dragon"],["2025-01-29","snake"]])
    assert.equal(foundations({date}).chineseYear.animal,animal);
  assert.equal(foundations({date:"1988-04-05"}).chineseYear,null);
});
test("daily snapshot is stable across a local day including DST",()=>{
  const first=dailySky("2024-03-10T05:01:00Z","America/New_York");
  assert.equal(first.sky.instant,"2024-03-10T16:00:00.000Z");
  assert.deepEqual(first,dailySky("2024-03-11T03:59:00Z","America/New_York"));
  assert.notEqual(first.date,dailySky("2024-03-11T04:01:00Z","America/New_York").date);
});
