import React,{useState} from "react";
import {Pressable,StyleSheet,Text,View} from "react-native";
import {moonStation,moonStations} from "../content/moonDial.mjs";
import {dailyReading} from "../content/daily.mjs";
import {Entrance} from "./Almanac";

export function DailyOracle({date,sky,locale,ownsDial}){
 const [selected,choose]=useState(0);
 const th=locale==="th", reading=dailyReading(date,sky,locale);
 const [usingDial,useDial]=useState(false), phase=moonStation(sky?.lunarPhaseAngle),lang=th?0:1;
 const labels=th?["การงาน","การเงิน","ความรัก"]:["Work","Money","Love"];
 if(!reading) return <Text>{th?"ยังคำนวณดวงรายวันสำหรับวันนี้ไม่ได้":"Today's reading is unavailable."}</Text>;
 return <View style={s.card}><View style={s.row}><Text style={s.label}>{th?"✦   ดวงรายวัน":"✦   Daily horoscope"}</Text><Text style={s.note}>{th?"ดวงภาพรวม":"General reading"}</Text></View>
 <View style={s.heading}><Text accessibilityRole="header" style={s.title}>{reading.title}</Text>
 {Number.isFinite(sky?.lunarPhaseAngle)&&<View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.orbit}><View style={s.orbitInner}><Text style={s.moon}>{["●","☽","◐","○","○","○","◑","☾"][Math.round(sky.lunarPhaseAngle/45)%8]}</Text></View></View>}</View><Text style={s.body}>{reading.overview}</Text>
 <View style={s.tabs}>{labels.map((label,i)=><Pressable key={i} accessibilityRole="button" accessibilityState={{selected:selected===i}} style={[s.tab,selected===i&&s.active]} onPress={()=>choose(i)}><Text style={[s.tabText,selected===i&&s.activeText]}>{label}</Text></Pressable>)}</View>
 <Entrance key={selected}><Text accessibilityLiveRegion="polite" style={s.detail}>{reading.topics[selected]}</Text></Entrance>
 {ownsDial && phase!=null && <><Pressable accessibilityRole="button" accessibilityState={{expanded:usingDial}} style={s.tab} onPress={()=>useDial(!usingDial)}><Text style={s.tabText}>{th?"ส่องท้องฟ้าด้วยวงแหวนจันทร์":"Read the sky with my moon dial"}</Text></Pressable>
 {usingDial && <Text accessibilityLiveRegion="polite" style={s.detail}>{date} · {th?"เที่ยงตามเวลาท้องถิ่น":"Local noon"}{"\n"}{moonStations[phase][2]} {moonStations[phase][lang]} · {sky.lunarPhaseAngle.toFixed(1)}°{"\n"}{th?"ระยะถัดไป":"Next phase"} · {moonStations[(phase+1)%8][lang]}</Text>}</>}
 </View>;
}
const s=StyleSheet.create({heading:{flexDirection:"row",alignItems:"center",gap:12},orbit:{width:64,height:64,borderRadius:32,padding:4,borderWidth:1,borderColor:"#ae8e59",backgroundColor:"#273247",transform:[{rotate:"-12deg"}]},orbitInner:{flex:1,borderWidth:1,borderRadius:30,borderColor:"#ae8e59",alignItems:"center",justifyContent:"center"},moon:{color:"#f5d79f",fontSize:30},card:{backgroundColor:"#faf0dd",borderRadius:22,borderWidth:1,borderColor:"#d6bc8e",padding:22,gap:12},row:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8},label:{fontSize:18,fontWeight:"700",color:"#65451e"},note:{fontSize:14,color:"#675c4f"},title:{flex:1,fontFamily:"serif",fontSize:30,color:"#272639"},body:{fontSize:17,lineHeight:27,color:"#383342"},tabs:{flexDirection:"row",flexWrap:"wrap",gap:6},tab:{paddingHorizontal:16,minHeight:44,justifyContent:"center",borderRadius:20,backgroundColor:"#fff9ec"},active:{backgroundColor:"#303046"},tabText:{color:"#424152",fontSize:15},activeText:{color:"#fff9ed"},detail:{borderLeftWidth:2,borderColor:"#a77d44",paddingLeft:14,fontSize:17,lineHeight:27,color:"#393747"}});
