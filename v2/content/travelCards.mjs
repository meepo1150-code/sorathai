const deck=[
 ["ตะเกียง","The Lantern","มองให้เห็นก้าวถัดไป","Light the next step"],
 ["กุญแจ","The Key","ลองเปิดทางที่ยังไม่เคยลอง","Try an unopened door"],
 ["สะพาน","The Bridge","หาจุดที่สองฝั่งพบกันได้","Find where two sides meet"],
 ["กระจก","The Mirror","กลับมาฟังเสียงของตัวเอง","Listen to your own voice"],
 ["เมล็ดดาว","The Star Seed","ให้เวลากับสิ่งที่เพิ่งเริ่ม","Give a beginning time"],
 ["เข็มทิศ","The Compass","เลือกทิศที่อยากเดิน","Choose a direction"],
 ["คลื่น","The Tide","สังเกตจังหวะก่อนขยับ","Notice the rhythm before moving"]
];

export function readingDays(book){
  return Object.keys(book.days).filter(date=>book.days[date]?.read).sort().reverse();
}
export function cardsFor(date){
  const day=Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
  const index=((day%deck.length)+deck.length)%deck.length;
  return [0,2,5].map(offset=>deck[(index+offset)%deck.length]);
}
export function canSpread(book){
  return readingDays(book).length>=3;
}

export function recordedCard(date,entry){
  return deck.find(card=>card[1]===entry?.cardName) || cardsFor(date)[0];
}

export function drawDailyCard(book,date,position){
  const entry=book.days[date];
  if(entry?.stage!=="draw" || entry.read || !Number.isInteger(position) || position<0 || position>2)return book;
  const cardName=cardsFor(date)[position][1];
  return {...book,seen:date,days:{...book.days,[date]:{...entry,read:true,stage:"reading",cardName}}};
}
