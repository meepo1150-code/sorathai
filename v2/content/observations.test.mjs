import assert from "node:assert/strict";
import test from "node:test";
import {cardsFor} from "./travelCards.mjs";
import {observations,observationCount} from "./observations.mjs";

test("every daily card has an observation and an interpretation in both languages",()=>{
  for(let day=10;day<17;day++){
    for(const card of cardsFor("2026-12-"+day)){
      const exercise=observations[card[1]];
      for(const language of [0,1]){
        assert.ok(exercise.detail[language]);
        assert.ok(exercise.inference[language]);
        assert.notEqual(exercise.detail[language],exercise.inference[language]);
      }
    }
  }
});
test("only distinct cards actually studied with Rin count toward the journal",()=>{
  const entry={cardName:"The Bridge",observed:true};
  assert.equal(observationCount({days:{"2026-12-01":entry,"2026-12-02":entry,"2026-12-03":{stage:"end"},"2026-12-04":{cardName:"The Tide",observed:true}}}),2);
});
