// Interpretive editorial copy. Each pair keeps Thai and English readings aligned.
const phases = [
  ["จุดเริ่มต้นเล็ก ๆ", "A small beginning", "จันทร์ดับชวนให้นึกถึงหน้ากระดาษว่าง วันนี้เลือกเพียงเรื่องเดียวที่อยากเริ่ม แล้วให้พื้นที่มันได้โต", "The new moon evokes a blank page. Choose one beginning and give it room to grow."],
  ["สิ่งที่เริ่มไว้กำลังเป็นรูป", "First signs of growth", "จันทร์เสี้ยวข้างขึ้นให้ภาพของสิ่งที่เพิ่งพ้นขอบฟ้า ลองดูว่าเรื่องเล็กเรื่องไหนเริ่มมีเค้า แล้วเติมแรงให้ตรงจุดนั้น", "The waxing crescent suggests something just coming into view. Notice the first sign of progress and give it your attention."],
  ["ถึงคราวเลือกทาง", "Time to choose", "จันทร์ครึ่งดวงข้างขึ้นชวนให้ชั่งสองทางที่ยังค้างอยู่ วันนี้การเลือกก้าวที่ย้อนกลับได้อาจช่วยให้เห็นทางข้างหน้าชัดขึ้น", "The first quarter invites a choice between two paths. One reversible step may show you what thinking alone cannot."],
  ["เก็บรายละเอียดก่อนเปิดม่าน", "One last adjustment", "จันทร์ข้างขึ้นที่ใกล้เต็มดวงให้จังหวะของการขัดเกลา เรื่องที่เกือบพร้อมแล้วอาจต้องการเพียงสายตาคู่ใหม่", "The nearly full moon sets a mood for refinement. Something close to ready could benefit from a fresh pair of eyes."],
  ["สิ่งที่มองเห็นชัดขึ้น", "Coming into the light", "แสงจันทร์เต็มดวงเป็นภาพแทนของความกระจ่าง ลองมองเรื่องเดิมจากทั้งสองฝั่งก่อนพูดสิ่งที่อยู่ในใจ", "The full moon is an image of clarity. Look at a familiar situation from both sides before saying what is on your mind."],
  ["ส่งต่อสิ่งที่ได้เรียนรู้", "Pass something on", "จันทร์ที่เริ่มแรมชวนให้มองย้อนกลับ ประสบการณ์ที่คุณเห็นเป็นเรื่องธรรมดาอาจเป็นคำตอบที่ใครบางคนกำลังหา", "The waning moon invites a look back. A lesson you take for granted may be exactly what someone else needs."],
  ["เว้นที่ให้สิ่งสำคัญ", "Make a little room", "จันทร์ครึ่งดวงข้างแรมชวนให้ทบทวนสิ่งที่ยังแบกไว้ วันนี้การวางเรื่องหนึ่งลงอาจทำให้เห็นว่าอะไรควรได้เวลาเพิ่ม", "The last quarter invites you to examine what you carry. Setting one thing down may show you what deserves more time."],
  ["พักก่อนเริ่มรอบใหม่", "Rest before the next cycle", "จันทร์เสี้ยวปลายรอบให้ภาพของการพักหายใจ ลองปล่อยให้เรื่องที่ยังไม่ชัดได้ตกตะกอนอีกสักวัน", "The closing crescent suggests a pause for breath. Give an unresolved matter a day to settle."]
];
const topics = [
 [
 ["งานที่ค้างอาจขยับได้ด้วยคำถามเดียว ลองถามคนที่รอคำตอบว่าต้องการอะไรเป็นอย่างแรก","A stalled task may need one question. Ask the person waiting what they need first."],
 ["วันนี้เหมาะกับการหยิบงานที่ยังเป็นร่างให้คนที่ไว้ใจลองดู คำถามของเขาอาจเปิดมุมที่คุณมองข้าม","Show a rough draft to someone you trust. Their questions may reveal an overlooked angle."],
 ["ถ้ามีงานหลายทางเข้ามาพร้อมกัน ลองปิดงานชิ้นเล็กให้จบก่อนรับปากเรื่องใหม่","If requests arrive together, finish one small task before promising another."],
 ["การส่งต่องานจะราบรื่นขึ้นเมื่อคนรับเห็นภาพเดียวกัน ลองแนบตัวอย่างชิ้นที่คุณหมายถึง","A handover can go more smoothly with a shared picture. Include an example of the result you mean."],
 ["เรื่องที่วนคุยมาหลายรอบอาจถึงเวลาลองทำตัวอย่างสั้น ๆ ให้ผลงานช่วยตอบแทนคำอธิบาย","For a subject that keeps coming up, make a small prototype and let it speak."],
 ["ลองกลับไปดูงานที่เคยทำได้ดี มีวิธีหนึ่งในนั้นที่อาจช่วยย่นระยะของงานวันนี้","Revisit a piece of work that went well. One of its methods may shorten today's task."],
 ["ช่องว่างระหว่างนัดอาจมีค่ากว่าที่คิด เก็บไว้สะสางรายละเอียดที่มักหลุดในวันที่เร่งรีบ","Leave a little space between appointments for details that usually slip past."]
 ],[
 ["ก่อนกดสั่งของ ลองนึกว่าจะใช้ครั้งแรกเมื่อไร คำตอบอาจทำให้ตัดสินใจง่ายขึ้น","Before ordering something, picture its first use. That may make the choice easier."],
 ["รายจ่ายเล็กที่เกิดซ้ำเป็นเรื่องน่าทบทวนวันนี้ ลองเปิดดูรายการล่าสุดหนึ่งรายการ","A recurring expense deserves a second look. Start with one recent charge."],
 ["ถ้ามีคนชวนหารค่าใช้จ่าย การตกลงตัวเลขกันก่อนจะช่วยให้สบายใจทั้งสองฝ่าย","If you are splitting a cost, agree on the amount while it is easy to discuss."],
 ["ของที่มีอยู่แล้วอาจตอบโจทย์สิ่งที่อยากซื้อ ลองเปิดลิ้นชักดูก่อนตัดสินใจ","Something you own may already do the job. Check the drawer before deciding."],
 ["ลองแยกเงินสำหรับนัดที่ตั้งตารอไว้ก่อน จะได้เห็นว่าความสุขครั้งนั้นพอดีกับแผนแค่ไหน","Set aside the cost of an outing you look forward to and see how it fits."],
 ["วันนี้ลองเลือกของหนึ่งอย่างที่คุ้มกับเงินที่จ่าย เหตุผลที่ชอบจะช่วยให้รู้จักรสนิยมตัวเอง","Choose one purchase that earned its place. Its appeal can tell you what you value."],
 ["ใบเสร็จที่เก็บไว้อาจช่วยตอบข้อสงสัยเรื่องยอดเงิน ให้เวลาตัวเองตรวจรายการอย่างใจเย็น","A saved receipt may answer a question about a charge. Give yourself time to check."]
 ],[
 ["ถ้าคิดถึงใคร ลองส่งรายละเอียดเล็ก ๆ ที่ทำให้นึกถึงเขา วันนี้คำทักทายธรรมดาก็มีความหมาย","If someone comes to mind, tell them the little detail that reminded you of them."],
 ["บทสนทนาอาจอบอุ่นขึ้นเมื่อถามต่ออีกหนึ่งคำถาม โดยเฉพาะเรื่องเล็กที่อีกฝ่ายเพิ่งเล่าผ่าน ๆ","Ask one more question about a detail someone mentioned in passing."],
 ["หากคำตอบมาช้า ลองเว้นที่ให้จังหวะของอีกฝ่าย แล้วกลับมาใส่ใจกับสิ่งที่คุณกำลังทำ","If a reply is slow, allow the other person their rhythm and return to your own day."],
 ["คำขอบคุณที่เจาะจงอาจไปถึงใจกว่าคำชมกว้าง ๆ ลองบอกว่าเขาทำอะไรให้วันของคุณดีขึ้น","A specific thank-you can land warmly. Name what they did that brightened your day."],
 ["เรื่องที่เข้าใจต่างกันอาจเบาลงได้เมื่อเริ่มจากการเล่าว่าคุณรู้สึกอย่างไร","For a misunderstanding, begin with how it felt from where you stood."],
 ["ถ้าอยากใช้เวลาร่วมกับใคร ลองชวนด้วยวันและกิจกรรมง่าย ๆ ให้เขาตอบได้ตามสะดวก","If you want company, suggest a simple outing and a day. Leave room for an honest answer."],
 ["ลองฟังเรื่องเดิมของคนใกล้ตัวอีกครั้ง วันนี้คุณอาจได้ยินส่วนที่ครั้งก่อนพลาดไป","Listen again to a familiar story. You may hear a detail you missed the first time."]
 ]
];
export function dailyReading(date, sky, locale) {
  if (!sky || !Number.isFinite(sky.lunarPhaseAngle)) return null;
  const day = Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
  const phase = Math.floor(((sky.lunarPhaseAngle+22.5)%360)/45);
  const lang = locale==="th"?0:1;
  return {title:phases[phase][lang], overview:phases[phase][lang+2],
    topics:topics.map((rows,i)=>rows[((day+i*2)%7+7)%7][lang])};
}
