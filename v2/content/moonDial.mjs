export const moonStations=[
  ["จันทร์ดับ","New moon","🌑"],["เสี้ยวข้างขึ้น","Waxing crescent","🌒"],
  ["ครึ่งดวงข้างขึ้น","First quarter","🌓"],["เกือบเต็มดวงข้างขึ้น","Waxing gibbous","🌔"],
  ["จันทร์เต็มดวง","Full moon","🌕"],["เกือบเต็มดวงข้างแรม","Waning gibbous","🌖"],
  ["ครึ่งดวงข้างแรม","Last quarter","🌗"],["เสี้ยวข้างแรม","Waning crescent","🌘"]
];

export function moonStation(angle){
  if(!Number.isFinite(angle) || angle<0 || angle>=360)return null;
  return Math.floor((angle+22.5)/45)%8;
}

export function recordMoonStudy(book,date,angle,choice){
  const station=moonStation(angle);
  if(station===null || choice!==(station+1)%8 || book.moonStudies?.[date]!=null)return book;
  return {...book,moonStudies:{...book.moonStudies,[date]:station}};
}
