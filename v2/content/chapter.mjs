import {recordedCard} from "./travelCards.mjs";
import {jadePuzzle} from "./jade.mjs";

function latestThrough(records,date,match){
  return Object.keys(records || {}).filter(day=>day<=date && match(records[day])).sort().pop();
}

export function chapterPage(book,date){
  const light=book.lanterns?.[date];
  if(!Number.isInteger(light) || light<0 || light>2)return null;
  const reading=latestThrough(book.days,date,entry=>entry?.read && (entry.courtyard || entry.stage==="end"));
  const carving=latestThrough(book.jade,date,Boolean);
  if(!reading || !carving)return null;
  return {date,card:recordedCard(reading,book.days[reading]),seal:jadePuzzle(carving).seal,light};
}

export function hangLantern(book,date,light){
  if(book.lanterns?.[date]!=null)return book;
  const updated={...book,lanterns:{...book.lanterns,[date]:light}};
  return chapterPage(updated,date)?updated:book;
}

export function carveSeal(book,date,value){
  if(book.jade?.[date] || value!==jadePuzzle(date).answer)return book;
  return {...book,jade:{...book.jade,[date]:true}};
}

export function hasJourney(book){
  return Boolean(book && [book.days,book.jade,book.lanterns,book.moonStudies].some(group=>Object.keys(group||{}).length));
}

export function copyGuestJournal(account,guest){
  if(hasJourney(account) || !hasJourney(guest))return account;
  return JSON.parse(JSON.stringify(guest));
}
