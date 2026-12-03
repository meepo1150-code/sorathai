import {recordedCard} from "./travelCards.mjs";

export const observations={
  "The Lantern":{
    detail:["ตะเกียงห้อยจากโซ่ ข้างในมีเปลวไฟหนึ่งดวง","The lantern hangs from a chain with one flame inside."],
    inference:["มีใครจุดตะเกียงรอฉันอยู่","Someone lit the lantern to wait for me."]
  },
  "The Key":{
    detail:["ปลายกุญแจมีฟันยื่นออกมา","Teeth project from the end of the key."],
    inference:["กุญแจนี้ไขห้องลับได้","This key opens a secret room."]
  },
  "The Bridge":{
    detail:["ใต้สะพานมีช่องโค้ง","There is an arch beneath the bridge."],
    inference:["อีกฝั่งปลอดภัยสำหรับฉัน","I will be safe on the other side."]
  },
  "The Mirror":{
    detail:["ฉันเห็นจันทร์เสี้ยวในกระจกรูปไข่","A crescent moon is reflected in the oval mirror."],
    inference:["กระจกกำลังบอกความลับของฉัน","The mirror is telling my secret."]
  },
  "The Star Seed":{
    detail:["ใบสีเขียวสองใบงอกขึ้นจากเมล็ดที่ปริแตก","Two green leaves grow from a split seed."],
    inference:["ต้นนี้จะโตเป็นไม้ใหญ่","This seedling will grow into a tall tree."]
  },
  "The Compass":{
    detail:["เข็มสีแดงชี้ไปทางมุมขวาบนของไพ่","The red needle points toward the upper right of the card."],
    inference:["ทางที่เข็มชี้คือทางกลับบ้าน","The needle points the way home."]
  },
  "The Tide":{
    detail:["ยอดคลื่นม้วนโค้ง","The crest of the wave curls over."],
    inference:["พายุกำลังจะมาถึง","A storm is about to arrive."]
  }
};

export function observationCount(book){
  const names=new Set();
  for(const [date,entry] of Object.entries(book.days)){
    if(entry?.observed)names.add(recordedCard(date,entry)[1]);
  }
  return names.size;
}
