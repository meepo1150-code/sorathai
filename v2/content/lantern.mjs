const lights = [
  {name:["ความกล้า","Courage"], prompt:["ถ้าไพ่วันนี้เปิดประตูให้หนึ่งบาน ฉันอยากลองก้าวเข้าไปทำอะไร","If today’s card opened a door, what would I dare to try?"]},
  {name:["ความสงบ","Calm"], prompt:["ถ้าฉันหยุดพักตรงภาพบนไพ่สักครู่ รายละเอียดไหนทำให้ใจสงบ","If I paused inside this card, which detail would put me at ease?"]},
  {name:["ความอยากรู้","Curiosity"], prompt:["ถ้าฉันเดินเข้าไปในภาพบนไพ่ได้ สิ่งแรกที่อยากเข้าไปดูใกล้ ๆ คืออะไร","If I stepped inside this card, what would I want to see up close?"]}
];

export function carriedLight(book,date){
  const lanterns=book.lanterns || {};
  const remembered=book.days[date]?.lanternFrom;
  const latest=Object.keys(lanterns).filter(day=>day<date && Number.isInteger(lanterns[day]) && lights[lanterns[day]]).sort().pop();
  const from=remembered || latest;
  if(!from || from>=date || !lights[lanterns[from]])return null;
  if(!remembered && Object.values(book.days).some(entry=>entry?.lanternFrom===from))return null;
  return {from,...lights[lanterns[from]]};
}

export function carryIntoReading(book,date){
  const light=carriedLight(book,date);
  const entry=book.days[date];
  if(!light || (entry?.stage && entry.stage!=="wake"))return book;
  return {...book,seen:date,days:{...book.days,[date]:{...entry,stage:"topic",lanternFrom:light.from}}};
}
