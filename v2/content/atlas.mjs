// Original bilingual internal-beta copy. Stable objective IDs survive translation edits.
export const lessons = [
  {id:"western.longitude", discipline:"western", requires:[], source:"hko-terms", correct:1,
   en:["Where the Sun stands","The tropical zodiac divides the ecliptic into twelve equal sectors. The first sector begins at the March equinox. The crossing happens at an instant, so a calendar date alone can be ambiguous.","What fixes the start of the first sector?","Midnight on March 21","The March equinox"],
   th:["ตำแหน่งของดวงอาทิตย์","จักรราศีสายนะแบ่งสุริยวิถีเป็น 12 ส่วนเท่ากัน จุดเริ่มต้นอยู่ที่วสันตวิษุวัต การข้ามเขตเกิดขึ้น ณ เวลาหนึ่ง ผู้ที่เกิดใกล้รอยต่อจึงอาจต้องใช้เวลาเกิด","จุดเริ่มต้นของราศีแรกอ้างอิงอะไร","เที่ยงคืนวันที่ 21 มีนาคม","วสันตวิษุวัต"]},
  {id:"tarot.observation",discipline:"tarot",requires:[],source:"original-exercise",correct:0,
   en:["Look before you interpret","Imagine a card showing a cup beside a closed door. First describe the objects. Then consider what they bring to mind. Two people can share an observation and form different readings.","Which sentence is an observation?","The door is closed","The door promises change"],
   th:["สังเกตไพ่ก่อนตีความ","ลองนึกถึงไพ่รูปถ้วยข้างประตูที่ปิดอยู่ เริ่มจากบอกว่าสิ่งใดปรากฏบนไพ่ แล้วค่อยสำรวจว่าภาพนั้นทำให้นึกถึงอะไร คนสองคนอาจเห็นเหมือนกันและตีความต่างกันได้","ข้อใดเป็นสิ่งที่สังเกตได้จากภาพ","ประตูปิดอยู่","ประตูสื่อว่าชีวิตกำลังเปลี่ยน"]},
  {id:"numerology.digits",discipline:"numerology",requires:[],source:"sorathai-convention",correct:1,
   en:["A number with a method","In this exercise add the digits of a Gregorian birth date. Add the digits again until one digit remains, keeping 11 and 22 whenever they occur. Other traditions may use different rules.","With this method, what happens to 22?","Reduce it to 4","Keep 22"],
   th:["ที่มาของตัวเลข","แบบฝึกนี้ใช้ผลรวมตัวเลขของวันเดือนปีเกิด ค.ศ. บวกซ้ำจนเหลือหลักเดียว โดยเก็บ 11 และ 22 ทันทีที่พบ แต่ละสำนักอาจใช้กติกาต่างกัน","กติกานี้จัดการกับ 22 อย่างไร","บวกต่อเป็น 4","เก็บ 22 ไว้"]},
  {id:"chinese.new-year",discipline:"chinese",requires:[],source:"hko-calendar",correct:0,
   en:["Two starts to the year","In the lunar New Year convention, the animal changes at the start of the first lunar month. Someone born in early January can belong to the preceding animal year.","Which boundary does this exercise use?","Lunar New Year","January 1"],
   th:["ปีใหม่สองปฏิทิน","ตามเกณฑ์ตรุษจีน ปีนักษัตรเปลี่ยนเมื่อเริ่มเดือนแรกของปฏิทินจีน ผู้ที่เกิดต้นเดือนมกราคมจึงอาจยังอยู่ในนักษัตรของปีก่อน","แบบฝึกนี้ใช้เส้นแบ่งปีใด","ตรุษจีน","1 มกราคม"]},
  {id:"thai.weekday",discipline:"thai",requires:[],source:"sorathai-convention",correct:1,
   en:["Begin with a weekday","Our first Thai calendar exercise uses the weekday on the local civil birth date. More detailed readings need their own stated day-boundary convention.","Which date do we use here?","The current date","The local birth date"],
   th:["เริ่มจากวันเกิด","แบบฝึกแรกใช้วันในสัปดาห์ตามวันที่เกิด ณ สถานที่เกิด ส่วนการอ่านตามตำราเฉพาะต้องระบุเกณฑ์เปลี่ยนวันของตำรานั้นเพิ่ม","แบบฝึกนี้ใช้วันที่ใด","วันที่เปิดแอป","วันที่เกิดตามปฏิทินท้องถิ่น"]},
  {id:"western.phase",discipline:"western",requires:["western.longitude"],source:"usno-phases",correct:0,
   en:["Measure a lunar phase","Track how far the Moon has travelled in ecliptic longitude relative to the Sun. At first quarter the difference is about 90 degrees. The name describes a quarter of the cycle.","What angle marks first quarter?","90 degrees","180 degrees"],
   th:["วัดข้างขึ้นข้างแรม","เมื่อวัดผลต่างลองจิจูดตามสุริยวิถีของดวงจันทร์กับดวงอาทิตย์ จันทร์ครึ่งดวงข้างขึ้นมีผลต่างราว 90 องศา เป็นเวลาประมาณหนึ่งในสี่ของรอบ","จันทร์ครึ่งดวงข้างขึ้นตรงกับมุมใด","90 องศา","180 องศา"]}
];

export const sources = {
  "hko-terms":"https://www.hko.gov.hk/en/gts/astron2024/files/2024SolarTerms24.pdf",
  "hko-calendar":"https://www.hko.gov.hk/en/gts/time/conversion.htm",
  "usno-phases":"https://aa.usno.navy.mil/data/MoonPhases",
  "sorathai-convention":"Project-defined exercise",
  "original-exercise":"Original visual observation exercise"
};
export function available(lesson,completed) {
  return lesson.requires.every(id=>completed.includes(id));
}
export function complete(id,choice,completed) {
  const lesson = lessons.find(item=>item.id===id);
  if (!lesson || !available(lesson,completed) || choice!==lesson.correct || completed.includes(id)) return completed;
  return [...completed,id];
}

export function nextQuestion(currentId, completed) {
  const index = lessons.findIndex(item => item.id === currentId);
  const ordered = [...lessons.slice(index + 1), ...lessons.slice(0, index)];
  return ordered.find(item => !completed.includes(item.id) && available(item, completed));
}
