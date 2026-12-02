import React from "react";
import {Image,ImageBackground,Pressable,StyleSheet,Text,View} from "react-native";
import {lessons,available} from "../content/atlas.mjs";
import {awardFor} from "../progression/progression.mjs";
import {Entrance} from "./Almanac";

const relics={
 "western.longitude":[require("../assets/relic-0.jpg"),"จานสุริยะ","Sun dial","แสงสุดท้ายค้างอยู่บนจานทองเหลือง หาจุดเริ่มของจักรราศีเพื่อให้มันหมุนอีกครั้ง","The brass dial holds the last ray of sun. Find the start of the zodiac to set it turning."],
 "tarot.observation":[require("../assets/relic-1.jpg"),"ไพ่ประตูสนธยา","Twilight card","ผู้เฝ้าประตูยื่นไพ่ให้หนึ่งใบ บอกสิ่งที่เห็นบนไพ่ แล้วประตูชั้นในจะเปิดออก","The gatekeeper offers a card. Describe what you see to open the inner door."],
 "numerology.digits":[require("../assets/relic-2.jpg"),"ลูกนับหยก","Jade counting charm","บนโต๊ะมีลูกหยกสลักเลข 22 ถอดกติกาของตัวเลขเพื่อปลดมันออกจากสาย","A jade bead bears the number 22. Work out the counting rule to free it from its cord."],
 "chinese.new-year":[require("../assets/relic-3.jpg"),"ตรามังกรขึ้นปี","Dragon year seal","หน้าปัดปีนักษัตรหยุดตรงรอยต่อ เลือกวันเริ่มปีเพื่อปลุกตรามังกร","The zodiac dial is caught between years. Find the boundary to awaken its dragon seal."],
 "thai.weekday":[require("../assets/relic-4.jpg"),"บัวเจ็ดวัน","Seven-day lotus","กลีบบัวทองทั้งเจ็ดแทนวันในสัปดาห์ หาวันที่ใช้ไขปริศนาวันเกิด","Seven golden petals stand for the days of the week. Find the date that unlocks the lotus."],
 "western.phase":[require("../assets/relic-5.jpg"),"จี้จันทร์เสี้ยว","Crescent pendant","วงแหวนจันทร์บนยอดหอดูดาวรอการตั้งมุม วัดข้างขึ้นให้ถูกเพื่อรับจี้จันทร์","A lunar ring awaits alignment at the summit. Set the first-quarter angle to claim its pendant."]
};
function Button({label,onPress}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.button,pressed&&{opacity:0.8}]}><Text style={s.buttonText}>{label}</Text></Pressable>;
}
export function QuestGate({done,locale,openLesson,onVault}){
 const th=locale==="th", target=lessons.find(l=>!done.includes(l.id)&&available(l,done));
 return <View style={s.gate}><ImageBackground source={require("../assets/observatory.jpg")} style={s.art} resizeMode="cover" accessibilityLabel={th?"นักเดินทางมาถึงหอดูดาวกลางหุบเขา":"A traveler reaches the mountain observatory"}/>
 <View style={s.panel}><View style={s.flex}><Text style={s.gold}>{th?"บทที่ 1 · หอดูดาวสนธยา":"Chapter I · The Twilight Observatory"}</Text>
 <Text style={s.title}>{target?target[locale][0]:th?"หอดูดาวสว่างอีกครั้ง":"The observatory shines again"}</Text>
 <Text style={s.body}>{target?relics[target.id][th?3:4]:th?"คุณรวบรวมวัตถุแห่งดวงดาวครบทั้งหกชิ้นแล้ว":"You have recovered all six celestial relics."}</Text></View>
 <Button label={target?(th?"ออกสำรวจ":"Begin quest"):(th?"เปิดคลังสมบัติ":"Open relic vault")} onPress={target?()=>openLesson(target):onVault}/></View></View>;
}
export function Relic({lesson,locale,earned=false}){
 const th=locale==="th", item=relics[lesson.id];
 return <Entrance key={String(earned)}><View style={[s.loot,earned&&s.claimed]}><Image source={item[0]} style={s.icon}/>
 <View style={s.flex}><Text style={s.gold}>{earned?(th?"สมบัติในครอบครอง":"Relic collected"):(th?"รางวัลเมื่อผ่านครั้งแรก":"First-clear reward")}</Text>
 <Text style={s.item}>{item[th?1:2]}</Text>{!earned&&<Text style={s.body}>+{awardFor({kind:"lesson_first",subject:lesson.id}).xp} XP</Text>}</View></View></Entrance>;
}
export function Vault({done,locale,openLesson}){
 const th=locale==="th";
 return <View style={s.gate}><View style={s.vault}><Text style={s.gold}>{th?"คลังสมบัติ":"Relic vault"} · {done.length}/{lessons.length}</Text>
 <View style={s.grid}>{lessons.map(l=>{
 const item=relics[l.id],owned=done.includes(l.id),enabled=available(l,done);
 return <Pressable key={l.id} disabled={!enabled} accessibilityRole="button" accessibilityLabel={l[locale][0]+" · "+(owned?item[th?1:2]:th?"ยังไม่พบ":"Undiscovered")} onPress={()=>openLesson(l)} style={s.slot}>
 <Image source={item[0]} style={[s.icon,!owned&&{opacity:0.28}]}/><Text style={s.slotText}>{owned?item[th?1:2]:th?"ยังไม่พบ":"Undiscovered"}</Text></Pressable>})}</View></View></View>;
}
const s=StyleSheet.create({gate:{backgroundColor:"#102930",borderColor:"#937342",borderWidth:1,borderRadius:20,overflow:"hidden"},art:{height:190},panel:{padding:18,flexDirection:"row",gap:14,alignItems:"center",flexWrap:"wrap"},flex:{flexGrow:1,flexShrink:1,flexBasis:220,gap:5},gold:{color:"#f2cc89",fontSize:15,fontWeight:"700"},title:{color:"#fff7dd",fontFamily:"serif",fontSize:26},body:{color:"#dce6e1",fontSize:16,lineHeight:24},button:{minHeight:46,paddingHorizontal:20,backgroundColor:"#f0cd8c",borderRadius:10,justifyContent:"center"},buttonText:{fontSize:16,color:"#302619",fontWeight:"700"},loot:{flexDirection:"row",alignItems:"center",gap:15,padding:12,backgroundColor:"#20283c",borderWidth:1,borderColor:"#77728d",borderRadius:14},claimed:{backgroundColor:"#193832",borderColor:"#ba9656"},icon:{width:66,height:66,borderRadius:10},item:{fontSize:20,color:"#fff3d9",fontWeight:"600"},vault:{padding:18,gap:14},grid:{flexDirection:"row",flexWrap:"wrap",gap:12},slot:{alignItems:"center",width:98,gap:6},slotText:{color:"#f5eacd",fontSize:14,textAlign:"center"}});
