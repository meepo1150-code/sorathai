import test from "node:test";
import assert from "node:assert/strict";
import {carriedLight,carryIntoReading} from "./lantern.mjs";

for(const date of ["2026-12-02","2026-12-10"]){
  test("carry the camp wish into the next visit on "+date,()=>{
    const book={days:{},lanterns:{"2026-12-01":0}};
    const updated=carryIntoReading(book,date);
    assert.equal(updated.days[date].stage,"topic");
    assert.equal(carriedLight(updated,date).name[1],"Courage");
    assert.equal(carryIntoReading(updated,date),updated);
    assert.equal(carriedLight(updated,"2026-12-11"),null);
  });
}
test("use latest eligible light and preserve old journals",()=>{
  const book={days:{},lanterns:{"2026-12-01":2,"2026-12-02":1,"2026-12-04":0}};
  assert.equal(carriedLight(book,"2026-12-03").name[1],"Calm");
  assert.equal(carriedLight(book,"2026-12-02").name[1],"Curiosity");
  assert.equal(carriedLight(book,"2026-12-01"),null);
  assert.equal(carriedLight({days:{}},"2026-12-03"),null);
});
