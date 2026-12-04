import React,{useState} from "react";
import {Image,ImageBackground,Modal,Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from "react-native";
import {Entrance} from "./Almanac";

import {chapterPage} from "../content/chapter.mjs";
import {carriedLight,carryIntoReading} from "../content/lantern.mjs";
import {observations,observationCount} from "../content/observations.mjs";
import {CardTable,CardFace} from "./CardTable";
import {cardsFor,canSpread,readingDays,recordedCard,drawDailyCard} from "../content/travelCards.mjs";
const reflections=[
 ["เลือกงานหนึ่งชิ้นที่คุณอยากขยับ แล้วนึกถึงก้าวที่เล็กที่สุดที่จะทำวันนี้","Pick one task you want to move forward. What is the smallest step you can take today?"],
 ["นึกถึงสิ่งที่กำลังอยากซื้อ อะไรคือเหตุผลที่มันมีค่าสำหรับคุณ","Picture something you want to buy. What makes it valuable to you?"],
 ["นึกถึงคนที่อยากคุยด้วย วันนี้คุณอยากฟังอะไรจากเขา","Think of someone you want to talk to. What would you like to hear from them?"]
];
function Action({children,onPress,quiet,disabled}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.action,quiet&&s.quiet,disabled&&{opacity:0.6}]}><Text style={[s.actionText,quiet&&s.light]}>{children}</Text></Pressable>;
}
function Spread({date,th}){
 const positions=th?["สิ่งที่พามาถึงวันนี้","สิ่งที่อยู่ตรงหน้า","ก้าวที่ลองได้"]:["What brought me here","What is present","A step to try"];
 const [selected,choose]=useState(0);
 const cards=cardsFor(date),card=cards[selected];
 return <View style={s.spread}>
   <View style={s.positions}>{cards.map((item,i)=><Pressable key={item[1]} accessibilityRole="button"
     accessibilityState={{selected:selected===i}} accessibilityLabel={positions[i]} onPress={()=>choose(i)}
     style={[s.position,selected===i&&s.current]}>
       <Text style={[s.positionText,selected===i&&s.currentText]}>{positions[i]}</Text>
   </Pressable>)}</View>
   <CardFace key={card[1]} card={card} th={th}/>
   <Text accessibilityLiveRegion="polite" style={s.body}>{card[th?2:3]}</Text>
 </View>;
}
export function ReadingJournal({book,locale}){
 const th=locale==="th", days=readingDays(book);
 const [selected,select]=useState(null),entry=book.days[selected];
 const archivedLight=entry?.lanternFrom && carriedLight(book,selected);
 const studied=observationCount(book),total=Object.keys(observations).length;
 const names=th?["การงาน","การเงิน","ความรัก"]:["Work","Money","Love"];
 return <View style={s.journal}><Text style={s.title}>{th?"สมุดฝึกอ่านไพ่":"Card journal"}</Text>
 <Text style={s.gold}>{canSpread(book)?(th?"ปลดล็อกการอ่านสามใบแล้ว":"Three-card reading unlocked"):(th?"ฝึกอีก "+(3-days.length)+" วันเพื่อเปิดไพ่สามใบ":"Practice on "+(3-days.length)+" more days to unlock a three-card reading")}</Text>
 <Text style={s.gold}>{th?"ไพ่ที่ฝึกสังเกตกับริน":"Cards studied with Rin"} · {studied} / {total}</Text>
 <Text style={s.body}>{studied===total?(th?"✦ ได้รับฉายา ดวงตาแห่งสนธยา":"✦ Title earned: Twilight Eye"):(th?"ฝึกจนครบทุกใบเพื่อรับฉายา ดวงตาแห่งสนธยา":"Study every card to earn the Twilight Eye title.")}</Text>
 {Object.keys(book.lanterns||{}).sort().slice(0,1).map(date=>{
 const page=chapterPage(book,date);if(!page)return null;
 return <View key={date} style={s.page}><Text style={s.gold}>{th?"บทที่ 1 — เส้นทางใต้แสงจันทร์":"Chapter 1 — The Moon Road"}</Text>
 <Text style={s.body}>{date} · {page.card[th?0:1]} · {th?"ตราหยก":"Jade seal"} {page.seal} · {(th?["ความกล้า","ความสงบ","ความอยากรู้"]:["Courage","Calm","Curiosity"])[page.light]}</Text></View>;
 })}
 {days.map(date=><View key={date}><Action quiet onPress={()=>select(selected===date?null:date)}>{date} · {recordedCard(date,book.days[date])[th?0:1]} · {names[book.days[date].topic]}</Action>
 {selected===date && entry && <View style={s.page}><CardFace card={recordedCard(date,entry)} th={th}/>
 {archivedLight && <Text style={s.gold}>{archivedLight.name[th?0:1]} · {archivedLight.prompt[th?0:1]}</Text>}
 {entry.observed && <Text style={s.gold}>{(th?"บันทึกกับริน · ":"Rin’s field note · ")+observations[recordedCard(date,entry)[1]].detail[th?0:1]}</Text>}<Text style={s.body}>{reflections[entry.topic][th?0:1]}</Text>{entry.spread?<Spread date={date} th={th}/>:<Text style={s.gold}>{recordedCard(date,book.days[date])[th?2:3]}</Text>}</View>}</View>)}</View>;
}
export default function TarotEpisode({active,setActive,date,locale,book,save,owned,claim,onTravel,ready}){
 const th=locale==="th",say=(a,b)=>th?a:b;
 const [hint,setHint]=useState(false),[busy,setBusy]=useState(false);
 const today=book.days[date],stage=active==="result"?"reading":today?.stage||"wake",topic=today?.topic??0;
 const card=recordedCard(date,today);
 const exercise=observations[card[1]], lang=th?0:1;
 const answers=[exercise.detail,exercise.inference];
 if(Number(date.slice(-2))%2===0)answers.reverse();
 const update=patch=>{setActive(true);save(prev=>({...prev,seen:date,days:{...prev.days,[date]:{...prev.days[date],courtyard:prev.days[date]?.courtyard || prev.days[date]?.stage==="end" || patch.stage==="end",...patch}}}));};
 const close=()=>{save(prev=>({...prev,seen:date}));setActive(false)};
 const open=active==="result" || active===true || (active===null&&ready&&book.seen!==date);
 const names=th?["การงาน","การเงิน","ความรัก"]:["Work","Money","Love"];
 const light=carriedLight(book,date);
 const choice=today?.choice??0;
 const lines=th?["ฉันอยากลองอ่านเอง","ฉันยังกังวลใจ","วันนี้แค่อยากแวะคุย"]:["Let me try reading","I feel uncertain","I came to talk"];
 const replies=th?["แม่หมอเลื่อนไพ่มาตรงหน้าฉัน “ก่อนอ่านความหมาย บอกข้าก่อนว่าเจ้าเห็นอะไร”","แม่หมอวางถ้วยอุ่นข้างมือฉัน “เมื่อใจกังวล เรามักเติมเรื่องลงในภาพ ลองมองแค่สิ่งที่อยู่ตรงหน้า”","แม่หมอหัวเราะเบา ๆ “เมื่อเช้ามีนักเดินทางเห็นไพ่ใบนี้แล้วเล่าไปไกล ลองช่วยข้าดูสิว่าเราเห็นอะไรจริง ๆ”"]:["She slides a card toward me. “Before you interpret, tell me what you actually see.”","She places a warm cup beside my hand. “Worry adds stories to pictures. Start with what is in front of you.”","She smiles. “A traveler spun a whole tale from this card this morning. Help me spot what is really there.”"];
 const next=(stage)=>{setHint(false);update({stage})};
 async function solve(){
   if(busy)return;
   setBusy(true);
   try{if(!owned)await claim();setHint(false);update({stage:"door",observed:true})}catch{setHint("error")}finally{setBusy(false)}
 }
 const old=Object.keys(book.days).filter(d=>d<date&&book.days[d]?.choice!=null).sort().pop();
 const {height}=useWindowDimensions();
 const scenic=["wake","market","end"].includes(stage);
 const pictureHeight=scenic?Math.max(100,Math.min(206,height*.25)):64;
 const hasJadeSeal=Object.values(book.jade||{}).some(Boolean);
 const hasLanternToday=book.lanterns?.[date]!=null;
 const destination=hasLanternToday?"journal":hasJadeSeal?"camp":"jade";
 const invitation={
   jade:say("รินส่งไพ่คืนให้ฉัน “ข้ามสะพานไปสิ เมฆกำลังรอคนช่วยแกะตราหยกอยู่”","Rin hands back my card. “Cross the bridge. Mek could use a hand carving a jade seal.”"),
   camp:say("รินมองตราหยกในมือฉัน “มีตราครบแล้ว คืนนี้เจ้าแขวนโคมที่ค่ายได้”","Rin spots my jade seal. “Both seals! There’s a branch for your lantern at camp tonight.”"),
   journal:say("ฉันเห็นโคมของตัวเองอยู่ไกล ๆ ได้เวลาเปิดสมุดย้อนดูไพ่ที่เดินทางมากับฉัน","My lantern glows in the distance. I open my journal to revisit the cards I’ve carried.")
 };
 const onward={
   jade:say("ข้ามสะพานไปหาช่างเมฆ","Cross the bridge to Mek"),
   camp:say("ไปแขวนโคมที่ค่าย","Travel to lantern camp"),
   journal:say("เปิดสมุดไพ่ของฉัน","Open my card journal")
 };
 const inRoom=["wake","topic","draw","reading"].includes(stage);
 const location=inRoom?say("ห้องพักนักเดินทาง","Traveler’s room"):stage==="end"?say("สวนหลังม่าน","Hidden courtyard"):say("ตลาดไพ่ยามค่ำ","Twilight card market");
 return <Modal visible={open} transparent animationType="none" onRequestClose={close}><View style={s.shade}><View style={s.sheet}><ScrollView key={stage} keyboardShouldPersistTaps="handled">
 <ImageBackground imageStyle={{width:"100%",height:"100%"}} resizeMode="cover" style={[s.art,{height:pictureHeight}]} source={stage==="end"?require("../assets/observatory.jpg"):inRoom?require("../assets/traveler-room.jpg"):require("../assets/twilight-reader.jpg")}>
   <View pointerEvents="none" style={s.inlay}/><View style={[s.top,!scenic&&s.ribbon]}>
     <Text style={s.location}>{location}</Text><Pressable accessibilityRole="button" accessibilityLabel={say("ปิด","Close")} onPress={close} style={s.close}><Text style={s.cross}>×</Text></Pressable>
   </View>
 </ImageBackground>
 <Entrance key={stage} style={s.stack}>
 {stage==="wake"&&<><Text style={s.title}>{say("วันนี้จะเป็นยังไงบ้างนะ","What might today bring?")}</Text><Text style={s.body}>{say("ฉันวางสมุดเดินทางลงข้างเตียง ไพ่สามใบวางคว่ำอยู่ตรงหน้า","I lay my journal beside the bed. Three cards wait face down.")}</Text>{light && <View style={s.page}><Text style={s.gold}>{say("แสงจากค่ายโคมดาว","A light from camp")} · {light.name[lang]}</Text><Text style={s.body}>{light.prompt[lang]}</Text><Action onPress={()=>{setActive(true);save(prev=>carryIntoReading(prev,date))}}>{say("พกแสงนี้ไปเปิดไพ่","Carry this light to my reading")}</Action></View>}<Action quiet={Boolean(light)} onPress={()=>next("topic")}>{say("ตั้งคำถามของฉัน","Set my question")}</Action></>}
 {stage==="topic"&&<><Text style={s.title}>{say("วันนี้ฉันอยากถามเรื่อง…","Today I want to ask about…")}</Text>{names.map((n,i)=><Action key={n} onPress={()=>update({stage:"draw",topic:i})}>{n}</Action>)}</>}
 {stage==="draw"&&<><Text style={s.gold}>{names[topic]}</Text><Text style={s.title}>{say("ใบไหนสะดุดตาฉัน","Which card draws me in?")}</Text><Text style={s.body}>{say("นึกถึงคำถาม แล้วแตะไพ่หนึ่งใบ","Hold your question in mind and tap one card.")}</Text><CardTable th={th} onDraw={position=>save(prev=>drawDailyCard(prev,date,position))}/></>}
 {stage==="reading"&&<><Text style={s.gold}>{names[topic]} · {date}</Text><CardFace card={card} th={th}/><Text style={s.body}>{card[th?2:3]} · {today.lanternFrom && light ? light.prompt[lang] : reflections[topic][lang]}</Text><Text style={s.gold}>{say("บันทึกไพ่วันนี้แล้ว","Today’s card recorded")} · 10 XP</Text>{today.spread?<Spread date={date} th={th}/>:canSpread(book)?<Action quiet onPress={()=>save(prev=>({...prev,days:{...prev.days,[date]:{...prev.days[date],spread:true}}}))}>{say("วางไพ่สามใบกับริน","Lay three cards with Rin")}</Action>:<Text style={s.gold}>{readingDays(book).length===2?say("เปิดไพ่อีกหนึ่งวันเพื่อวางไพ่สามใบ","Read on one more day to unlock the three-card spread"):say("เปิดไพ่ครบสามวันเพื่อวางไพ่สามใบ","Read on three days to unlock the three-card spread")} · {readingDays(book).length}/3</Text>}{active!=="result" && <Action onPress={()=>next("market")}>{say("ไปตลาดไพ่ของริน","Visit Rin at the market")}</Action>}<Action quiet onPress={close}>{say("พักตรงนี้ · เก็บไพ่แล้ว","Rest here · card saved")}</Action></>}
 {stage==="market"&&<><Text style={s.title}>{say("ร้านของแม่หมอริน","Rin’s card stall")}</Text><Text style={s.body}>{old?say("“คราวก่อนเจ้าบอกว่า ‘"+lines[book.days[old].choice]+"’ วันนี้ล่ะ?”","“Last time you said ‘"+lines[book.days[old].choice]+"’. What about today?”"):say("ฉันเลิกม่านขึ้น แม่หมอรินเงยหน้าจากสำรับ “นั่งสิ วันนี้เจ้ามาหาข้าด้วยเรื่องอะไร?”","I lift the curtain. Rin looks up from her deck. “Sit down. What brings you here?”")}</Text>{lines.map((n,i)=><Action key={n} quiet onPress={()=>update({stage:"puzzle",choice:i})}>{n}</Action>)}</>}
 {stage==="puzzle"&&<><Text style={s.body}>{replies[choice]}</Text><CardFace card={card} th={th}/>
 <Text style={s.title}>{say("ฉันเห็นอะไรบนไพ่ใบนี้","What can I see on this card?")}</Text>
 {answers.map(answer=><Action key={answer[1]} quiet disabled={busy||!ready} onPress={answer===exercise.detail?solve:()=>setHint(true)}>{answer[lang]}</Action>)}
 {hint&&<Text accessibilityLiveRegion="polite" style={s.gold}>{hint==="error"?say("บันทึกไม่สำเร็จ ลองอีกครั้ง","Could not save. Try again."):say("รินแตะขอบไพ่ “ลองชี้สิ่งที่เจ้าเห็นได้ด้วยปลายนิ้ว”","Rin taps the card. “Try pointing to something you can see with your fingertip.”")}</Text>}</>}
 {stage==="door"&&<>{today?.observed&&<Text style={s.gold}>{say("จดลงสมุดแล้ว · ","Field note saved · ")+exercise.detail[lang]}</Text>}<Text style={s.title}>{say("ไพ่ประตูสนธยา","Twilight card")}</Text><Image source={require("../assets/relic-1.jpg")} style={s.relic}/><Text style={s.body}>{say("รินชี้ไปที่ซุ้มด้านหลัง ฉันยกไพ่ในมือขึ้น ลายบานประตูบนไพ่ตรงกับช่องที่ซุ้มพอดี","Rin points to the archway. The doorway on my card fits its empty slot.")}</Text><Action onPress={()=>next("end")}>{say("ใช้ไพ่เปิดซุ้มประตู","Use my card to open the arch")}</Action></>}
 {stage==="end"&&<><Text style={s.title}>{say("สวนหลังม่าน","The hidden courtyard")}</Text><Text style={s.body}>{say("ม่านเปิดออก โคมไฟสะท้อนในอ่างน้ำ ฉันเห็นเงาตัวเองอยู่ข้างดาว และจดคำถามกลับไปหนึ่งข้อ","The curtain parts. Lanterns shimmer in a pool. I see my reflection beside the stars and take one question home.")}</Text><Text style={s.gold}>{[say("ถ้าฉันเชื่อสิ่งที่สังเกตเอง วันนี้จะลองทำอะไร","What could I try if I trusted my observation?"),say("อะไรอยู่ในมือฉันแล้ว แม้จะยังไม่มั่นใจ","What is already in my hands despite my doubts?"),say("วันนี้ฉันอยากฟังเรื่องของใครให้จบ","Whose story would I like to hear in full?")][choice]}</Text><Text style={s.body}>{date} · {card[th?0:1]} · {names[topic]}</Text><View style={s.page}>
   <Text style={s.gold}>{say("บันทึกเส้นทาง · ตราเมือง","Travel log · Town seals")} {hasJadeSeal?"2/2":"1/2"}</Text>
   <Text style={s.body}>{invitation[destination]}</Text>
   <Action onPress={()=>{close();onTravel(destination)}}>{onward[destination]}</Action>
 </View><Action quiet onPress={()=>next("reading")}>{say("อ่านไพ่และแวะร้านอีกครั้ง","Revisit my reading and the stall")}</Action><Action quiet onPress={()=>{close();onTravel("market")}}>{say("กลับแผนที่ดาว","Return to the star map")}</Action></>}
 </Entrance></ScrollView></View></View></Modal>;
}
const s=StyleSheet.create({
 spread:{padding:12,gap:12,borderWidth:1,borderColor:"#766c55",borderRadius:12,backgroundColor:"#243444"},
 positions:{flexDirection:"row",flexWrap:"wrap",gap:4},position:{flexGrow:1,flexBasis:74,minHeight:44,alignItems:"center",justifyContent:"center",padding:5,backgroundColor:"#344454",borderRadius:8},current:{backgroundColor:"#f0d3a0"},positionText:{color:"#f5ebd6",fontSize:14,textAlign:"center"},currentText:{color:"#2c2d32",fontWeight:"700"},ribbon:{paddingVertical:9,backgroundColor:"rgba(17,26,39,.65)"},journal:{backgroundColor:"#192936",padding:18,borderRadius:18,gap:10},page:{backgroundColor:"#263949",padding:12,borderRadius:10,gap:4},shade:{flex:1,backgroundColor:"rgba(10,16,28,.83)",alignItems:"center",justifyContent:"center",paddingHorizontal:12,paddingVertical:32},sheet:{maxHeight:"100%",width:"100%",maxWidth:480,backgroundColor:"#1d2639",borderRadius:20,borderWidth:1,borderColor:"#aa8c61",overflow:"hidden",flexShrink:1},pad:{padding:16,gap:12},top:{padding:13,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},stack:{gap:12,padding:18},gold:{color:"#f1d296",fontSize:15},body:{color:"#f2ecdf",fontSize:17,lineHeight:27},title:{fontFamily:"serif",fontSize:26,color:"#fff1ca"},art:{width:"100%",overflow:"hidden",backgroundColor:"#182335",borderBottomWidth:1,borderColor:"#97794e"},inlay:{position:"absolute",top:7,right:7,bottom:7,left:7,borderWidth:1,borderColor:"rgba(245,215,159,.55)",borderRadius:10},location:{color:"#ffe4ac",fontSize:15,paddingHorizontal:12,paddingVertical:6,backgroundColor:"#1a2335",borderRadius:8},close:{alignItems:"center",justifyContent:"center",width:44,height:44,borderRadius:22,backgroundColor:"#1a2335",borderWidth:1,borderColor:"#b59c74"},cross:{fontSize:25,color:"#ffedc8"},relic:{width:88,height:88,borderRadius:12,alignSelf:"center"},action:{backgroundColor:"#efce91",borderRadius:12,minHeight:44,paddingVertical:10,paddingHorizontal:15,alignItems:"center",justifyContent:"center"},quiet:{backgroundColor:"#334253"},actionText:{color:"#34291f",fontSize:16,fontWeight:"600"},light:{color:"#fff3de"}});
