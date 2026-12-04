import React,{useState} from "react";
import {ImageBackground,StyleSheet,Text,View} from "react-native";
import {moonStation,moonStations,recordMoonStudy} from "../content/moonDial.mjs";

export default function MoonTower({date,sky,book,save,locale,Button,onHome,onBack}){
  const [hint,setHint]=useState(false), english=locale==="en", lang=english?1:0;
  const say=(th,en)=>english?en:th;
  const station=moonStation(sky?.lunarPhaseAngle), notes=book.moonStudies||{};
  const recorded=notes[date], next=station===null?null:(station+1)%8;
  function choose(choice){
    if(choice!==next){setHint(true);return;}
    save(prev=>recordMoonStudy(prev,date,sky.lunarPhaseAngle,choice));
  }
  return <View style={s.room}>
    <ImageBackground source={require("../assets/observatory.jpg")} style={s.scene}><Text accessibilityRole="header" style={s.banner}>{say("หอดูจันทร์","Moon tower")}</Text></ImageBackground>
    <Text style={s.gold}>{say("ครูเดือน · ผู้เฝ้าหอ","Duean · Keeper of the tower")}</Text>
    {recorded!=null?<><Text style={s.body}>{say("ฉันจดตำแหน่งลงในวงแหวนทองเหลือง ครูเดือนปลดวงแหวนจากแท่นแล้ววางลงในมือฉัน","I mark the brass ring. Duean lifts it from the stand and lays it in my palm.")}</Text>
      <Text style={s.gold}>{say("วงแหวนจันทร์","Moon dial")} · {moonStations[recorded][lang]} · {date}</Text>
      <Button label={say("ลองใช้วงแหวนกับดวงวันนี้","Use my dial with today’s horoscope")} onPress={onHome}/>
    </>:station===null?<Text style={s.body}>{say("ยังอ่านตำแหน่งจันทร์ของวันนี้ไม่ได้","Today’s lunar position is unavailable.")}</Text>:<>
      <Text style={s.body}>{Object.keys(notes).length?say("ครูเดือนเปิดสมุดที่คั่นไว้ “มาดูกันว่าเข็มวันนี้เดินไปถึงไหนแล้ว”","Duean opens my marked page. “Where has the pointer moved today?”"):say("ครูเดือนหมุนวงแหวนให้ดู “ไล่จากจันทร์ดับไปจนเต็มดวง แล้วแสงจะค่อย ๆ ลดลง ลองหาช่องถัดไปดูสิ”","Duean turns the ring. “Follow the light from new to full, then back to darkness. Find the next notch.”")}</Text>
      <View style={s.strip}>{[-1,0,1].map(step=><View key={step} style={[s.notch,step===0&&s.current]}><Text style={s.glyph}>{step===1?"?":moonStations[(station+step+8)%8][2]}</Text><Text style={s.small}>{step===0?say("ตำแหน่งวันนี้","Today"):step<0?say("ก่อนหน้า","Previous"):say("ถัดไป","Next")}</Text></View>)}</View>
      <Text style={s.gold}>{moonStations[station][lang]} · {say("ขีดถัดไปคือระยะไหน","Which phase comes next?")}</Text>
      {[(station+7)%8,next,(station+4)%8].sort((a,b)=>a-b).map(n=><Button key={n} label={moonStations[n][2]+"  "+moonStations[n][lang]} onPress={()=>choose(n)}/>)}
      {hint&&<Text accessibilityLiveRegion="polite" style={s.body}>{say("เดือนชี้ที่ลายของขีดถัดไป","Duean traces the next notch")} · {moonStations[next][2]} {moonStations[next][lang]}</Text>}
    </>}
    <Button label={say("กลับแผนที่ดาว","Return to star map")} onPress={onBack}/>
  </View>;
}
const s=StyleSheet.create({room:{backgroundColor:"#192b39",padding:15,gap:12,borderRadius:18},scene:{height:120,justifyContent:"flex-end",overflow:"hidden",borderRadius:12},banner:{backgroundColor:"#152232dd",color:"#ffe6af",padding:8,fontSize:24,fontFamily:"serif"},gold:{color:"#f2d398",fontSize:17},body:{color:"#eef1ed",fontSize:16,lineHeight:25},strip:{flexDirection:"row",gap:6},notch:{flex:1,alignItems:"center",padding:7,backgroundColor:"#243846",borderRadius:10},current:{borderColor:"#dbb871",borderWidth:1},small:{color:"#f1dfbb",fontSize:14},glyph:{fontSize:26,color:"#efcf93"}});
