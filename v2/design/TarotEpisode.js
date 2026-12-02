import React,{useState} from "react";
import {Image,Modal,Pressable,ScrollView,StyleSheet,Text,View} from "react-native";
import {Entrance} from "./Almanac";

const deck=[
 ["ตะเกียง","The Lantern","มองให้เห็นก้าวถัดไป","Light the next step"],
 ["กุญแจ","The Key","ลองเปิดทางที่ยังไม่เคยลอง","Try an unopened door"],
 ["สะพาน","The Bridge","หาจุดที่สองฝั่งพบกันได้","Find where two sides meet"],
 ["กระจก","The Mirror","กลับมาฟังเสียงของตัวเอง","Listen to your own voice"],
 ["เมล็ดดาว","The Star Seed","ให้เวลากับสิ่งที่เพิ่งเริ่ม","Give a beginning time"],
 ["เข็มทิศ","The Compass","เลือกทิศที่อยากเดิน","Choose a direction"],
 ["คลื่น","The Tide","สังเกตจังหวะก่อนขยับ","Notice the rhythm before moving"]
];
const reflections=[
 ["เลือกงานหนึ่งชิ้นที่คุณอยากขยับ แล้วนึกถึงก้าวที่เล็กที่สุดที่จะทำวันนี้","Pick one task you want to move forward. What is the smallest step you can take today?"],
 ["นึกถึงสิ่งที่กำลังอยากซื้อ อะไรคือเหตุผลที่มันมีค่าสำหรับคุณ","Picture something you want to buy. What makes it valuable to you?"],
 ["นึกถึงคนที่อยากคุยด้วย วันนี้คุณอยากฟังอะไรจากเขา","Think of someone you want to talk to. What would you like to hear from them?"]
];
function Action({children,onPress,quiet,disabled}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.action,quiet&&s.quiet,disabled&&{opacity:0.6}]}><Text style={[s.actionText,quiet&&s.light]}>{children}</Text></Pressable>;
}
export default function TarotEpisode({active,setActive,date,locale,book,save,owned,claim,onMap,ready,showEntry}){
 const th=locale==="th",say=(a,b)=>th?a:b;
 const [hint,setHint]=useState(false),[busy,setBusy]=useState(false);
 const today=book.days[date],stage=today?.stage||"wake",topic=today?.topic??0;
 const card=deck[((Math.floor(Date.parse(date+"T00:00:00Z")/86400000)%7)+7)%7];
 const update=patch=>{setActive(true);save(prev=>({...prev,seen:date,days:{...prev.days,[date]:{...prev.days[date],...patch}}}));};
 const close=()=>{save(prev=>({...prev,seen:date}));setActive(false)};
 const open=active===true || (active===null&&ready&&book.seen!==date);
 const names=th?["การงาน","การเงิน","ความรัก"]:["Work","Money","Love"];
 const choice=today?.choice??0;
 const lines=th?["ฉันอยากลองอ่านเอง","ฉันยังกังวลใจ","วันนี้แค่อยากแวะคุย"]:["Let me try reading","I feel uncertain","I came to talk"];
 const replies=th?["แม่หมอเลื่อนไพ่มาตรงหน้าฉัน “ก่อนอ่านความหมาย บอกข้าก่อนว่าเจ้าเห็นอะไร”","แม่หมอวางถ้วยอุ่นข้างมือฉัน “เมื่อใจกังวล เรามักเติมเรื่องลงในภาพ ลองมองแค่สิ่งที่อยู่ตรงหน้า”","แม่หมอหัวเราะเบา ๆ “เมื่อเช้ามีนักเดินทางเห็นไพ่ใบนี้แล้วเล่าไปไกล ลองช่วยข้าดูสิว่าเราเห็นอะไรจริง ๆ”"]:["She slides a card toward me. “Before you interpret, tell me what you actually see.”","She places a warm cup beside my hand. “Worry adds stories to pictures. Start with what is in front of you.”","She smiles. “A traveler spun a whole tale from this card this morning. Help me spot what is really there.”"];
 const next=(stage)=>{setHint(false);update({stage})};
 async function solve(){
   if(busy)return;
   setBusy(true);
   try{if(!owned)await claim();next("door")}catch{setHint("error")}finally{setBusy(false)}
 }
 const old=Object.keys(book.days).filter(d=>d<date&&book.days[d]?.choice!=null).sort().pop();
 return <>{showEntry&&<Action disabled={!ready} onPress={()=>setActive(true)}>{today?.stage==="end"?say("เปิดสมุดเดินทาง","Open travel journal"):today?.read?say("เดินทางต่อ","Continue my journey"):say("เปิดไพ่ของฉัน","Draw my card")}</Action>}
 <Modal visible={open} transparent animationType="none" onRequestClose={close}><View style={s.shade}><View style={s.sheet}><ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
 <View style={s.top}><Text style={s.gold}>{["wake","topic","reading"].includes(stage)?say("ห้องพักนักเดินทาง","Traveler’s room"):say("ตลาดไพ่ยามค่ำ","Twilight card market")}</Text><Action quiet onPress={close}>{say("ปิด","Close")}</Action></View>
 <Entrance key={stage} style={s.stack}>
 <Image resizeMode="cover" style={s.art} source={stage==="end"?require("../assets/observatory.jpg"):["wake","topic","reading"].includes(stage)?require("../assets/celestial.jpg"):require("../assets/twilight-reader.jpg")}/>
 {stage==="wake"&&<><Text style={s.title}>{say("วันนี้จะเป็นยังไงบ้างนะ","What might today bring?")}</Text><Text style={s.body}>{say("ฉันวางสมุดเดินทางลงข้างเตียง ไพ่ใบหนึ่งยังคว่ำอยู่ตรงหน้า","I lay my journal beside the bed. One card waits face down.")}</Text><Action onPress={()=>next("topic")}>{say("พลิกไพ่ของฉัน","Turn my card")}</Action></>}
 {stage==="topic"&&<><Text style={s.title}>{say("วันนี้ฉันอยากถามเรื่อง…","Today I want to ask about…")}</Text>{names.map((n,i)=><Action key={n} onPress={()=>update({stage:"reading",topic:i,read:true})}>{n}</Action>)}</>}
 {stage==="reading"&&<><Text style={s.gold}>{names[topic]} · {date}</Text><Text style={s.title}>{card[th?0:1]}</Text><Text style={s.body}>{card[th?2:3]} · {reflections[topic][th?0:1]}</Text><Text style={s.gold}>{say("บันทึกไพ่วันนี้แล้ว","Today’s card recorded")} · 10 XP</Text><Action onPress={()=>next("market")}>{say("เดินไปตลาดไพ่","Walk to the market")}</Action></>}
 {stage==="market"&&<><Text style={s.title}>{say("ร้านของแม่หมอริน","Rin’s card stall")}</Text><Text style={s.body}>{old?say("“คราวก่อนเจ้าบอกว่า ‘"+lines[book.days[old].choice]+"’ วันนี้ล่ะ?”","“Last time you said ‘"+lines[book.days[old].choice]+"’. What about today?”"):say("ฉันเลิกม่านขึ้น แม่หมอรินเงยหน้าจากสำรับ “นั่งสิ วันนี้เจ้ามาหาข้าด้วยเรื่องอะไร?”","I lift the curtain. Rin looks up from her deck. “Sit down. What brings you here?”")}</Text>{lines.map((n,i)=><Action key={n} quiet onPress={()=>update({stage:"puzzle",choice:i})}>{n}</Action>)}</>}
 {stage==="puzzle"&&<><Text style={s.body}>{replies[choice]}</Text><Text style={s.title}>{say("บนไพ่มีถ้วยวางข้างประตูที่ปิดอยู่ ฉันจะตอบว่า…","The card shows a cup beside a closed door. I answer…")}</Text><Action disabled={busy||!ready} onPress={solve}>{say("ฉันเห็นประตูปิดอยู่","I see a closed door")}</Action><Action quiet disabled={busy} onPress={()=>setHint(true)}>{say("ชีวิตกำลังเปลี่ยนแน่ ๆ","A life change is certain")}</Action>{hint&&<Text accessibilityLiveRegion="polite" style={s.gold}>{hint==="error"?say("บันทึกไม่สำเร็จ ลองอีกครั้ง","Could not save. Try again."):say("“นั่นคือความหมายที่เจ้าเติมเอง ลองบอกสิ่งที่วาดอยู่บนไพ่”","“That is your interpretation. Try naming something drawn on the card.”")}</Text>}</>}
 {stage==="door"&&<><Text style={s.title}>{say("ไพ่ประตูสนธยา","Twilight card")}</Text><Image source={require("../assets/relic-1.jpg")} style={s.relic}/><Text style={s.body}>{say("รินชี้ไปที่ซุ้มด้านหลัง ฉันยกไพ่ในมือขึ้น ลายบานประตูบนไพ่ตรงกับช่องที่ซุ้มพอดี","Rin points to the archway. The doorway on my card fits its empty slot.")}</Text><Action onPress={()=>next("end")}>{say("ใช้ไพ่เปิดซุ้มประตู","Use my card to open the arch")}</Action></>}
 {stage==="end"&&<><Text style={s.title}>{say("สวนหลังม่าน","The hidden courtyard")}</Text><Text style={s.body}>{say("ม่านเปิดออก โคมไฟสะท้อนในอ่างน้ำ ฉันเห็นเงาตัวเองอยู่ข้างดาว และจดคำถามกลับไปหนึ่งข้อ","The curtain parts. Lanterns shimmer in a pool. I see my reflection beside the stars and take one question home.")}</Text><Text style={s.gold}>{[say("ถ้าฉันเชื่อสิ่งที่สังเกตเอง วันนี้จะลองทำอะไร","What could I try if I trusted my observation?"),say("อะไรอยู่ในมือฉันแล้ว แม้จะยังไม่มั่นใจ","What is already in my hands despite my doubts?"),say("วันนี้ฉันอยากฟังเรื่องของใครให้จบ","Whose story would I like to hear in full?")][choice]}</Text><Text style={s.body}>{date} · {card[th?0:1]} · {names[topic]}</Text><Action quiet onPress={()=>next("reading")}>{say("อ่านไพ่และแวะร้านอีกครั้ง","Revisit my reading and the stall")}</Action><Action onPress={()=>{close();onMap()}}>{say("กลับแผนที่ดาว","Return to the star map")}</Action></>}
 </Entrance></ScrollView></View></View></Modal></>;
}
const s=StyleSheet.create({shade:{flex:1,backgroundColor:"rgba(10,16,28,.83)",alignItems:"center",justifyContent:"center",paddingHorizontal:12,paddingVertical:32},sheet:{maxHeight:"100%",width:"100%",maxWidth:480,backgroundColor:"#182735",borderRadius:20,borderWidth:1,borderColor:"#aa8c61",overflow:"hidden",flexShrink:1},pad:{padding:16,gap:12},top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},stack:{gap:12},gold:{color:"#f1d296",fontSize:15},body:{color:"#f2ecdf",fontSize:17,lineHeight:27},title:{fontFamily:"serif",fontSize:26,color:"#fff1ca"},art:{width:"100%",height:155,borderRadius:12},relic:{width:88,height:88,borderRadius:12,alignSelf:"center"},action:{backgroundColor:"#efce91",borderRadius:12,minHeight:44,paddingVertical:10,paddingHorizontal:15,alignItems:"center",justifyContent:"center"},quiet:{backgroundColor:"#334253"},actionText:{color:"#34291f",fontSize:16,fontWeight:"600"},light:{color:"#fff3de"}});
