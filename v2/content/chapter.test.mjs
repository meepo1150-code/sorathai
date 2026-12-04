import test from "node:test";
import assert from "node:assert/strict";
import {chapterPage,carveSeal,hangLantern} from "./chapter.mjs";
import {canSpread,drawDailyCard,readingDays} from "./travelCards.mjs";
import {carryIntoReading,carriedLight} from "./lantern.mjs";
import {jadePuzzle} from "./jade.mjs";

const first="2026-12-04", second="2026-12-05", later="2026-12-11";
const fresh={days:{}};
function read(book,date){
  const ready={...book,days:{...book.days,[date]:{...book.days[date],stage:"draw",topic:0}}};
  const result=drawDailyCard(ready,date,1);
  assert.equal(drawDailyCard(result,date,2),result);
  return result;
}

test("the camp page requires both discoveries and keeps the first light on double tap",()=>{
  let book=read(fresh,first);
  assert.equal(hangLantern(book,first,0),book);
  book.days[first].courtyard=true;
  book=carveSeal(book,first,jadePuzzle(first).answer);
  assert.equal(carveSeal(book,first,jadePuzzle(first).answer),book);
  book=hangLantern(book,first,0);
  assert.equal(hangLantern(book,first,2),book);
  const page=chapterPage(JSON.parse(JSON.stringify(book)),first);
  assert.equal(page.card[1],book.days[first].cardName);
  assert.equal(page.seal,jadePuzzle(first).seal);
  assert.equal(page.light,0);
});
test("a returning reader carries the chosen light across a break and unlocks a spread on day three",()=>{
  let book=read(fresh,first);
  book.days[first].stage="end";
  book=carveSeal(book,second,jadePuzzle(second).answer);
  book=hangLantern(book,second,2);
  assert.equal(chapterPage(book,second).card[1],book.days[first].cardName);
  assert.equal(carriedLight(book,later).name[1],"Curiosity");
  book=read(carryIntoReading(book,later),later);
  assert.equal(canSpread(book),false);
  assert.equal(book.days[later].lanternFrom,second);
  book=read(book,"2026-12-12");
  assert.equal(canSpread(book),true);
  assert.equal(readingDays(book).length,3);
  assert.equal(chapterPage(book,second).seal,jadePuzzle(second).seal);
});

test("copying into an empty signed-in journal preserves the guest and does not replace existing progress",async()=>{
  const {copyGuestJournal}=await import("./chapter.mjs");
  const guest=read(fresh,first),account=copyGuestJournal(fresh,guest);
  assert.deepEqual(account,guest);
  account.days[first].topic=2;
  assert.equal(guest.days[first].topic,0);
  assert.equal(copyGuestJournal(account,read(fresh,later)),account);
  assert.equal(copyGuestJournal(fresh,fresh),fresh);
});
