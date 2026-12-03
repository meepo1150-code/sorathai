import test from "node:test";
import assert from "node:assert/strict";
import {cardsFor,recordedCard,drawDailyCard,readingDays} from "./travelCards.mjs";

test("each position records its own card and repeated draws retain the original day's reward",()=>{
  const date="2026-12-03", book={days:{[date]:{stage:"draw",topic:1}}};
  const cards=cardsFor(date);
  assert.equal(new Set(cards).size,3);
  for(let position=0;position<3;position++){
    const next=drawDailyCard(book,date,position);
    assert.deepEqual(recordedCard(date,JSON.parse(JSON.stringify(next)).days[date]),cards[position]);
    assert.equal(next.days[date].topic,1);
    assert.equal(drawDailyCard(next,date,(position+1)%3),next);
    assert.deepEqual(readingDays(next),[date]);
  }
  assert.equal(recordedCard(date,{read:true}),cards[0]);
});
