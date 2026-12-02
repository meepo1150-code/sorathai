import React, {useState} from "react";
import {ImageBackground, Pressable, StyleSheet, Text, View} from "react-native";
import {lessons, available} from "../content/atlas.mjs";
import {levelForXP, threshold} from "../progression/progression.mjs";

const stars = [
  [0.10,0.62,"☀"], [0.27,0.29,"♢"], [0.44,0.55,"Ⅲ"],
  [0.61,0.35,"☯"], [0.77,0.65,"✺"], [0.91,0.25,"☾"]
];
const titles = [["Star seeker","ผู้ตามหาดาว"],["Sky explorer","นักสำรวจท้องฟ้า"],["Star keeper","ผู้พิทักษ์ดวงดาว"],["Celestial guide","ผู้นำทางแห่งดวงดาว"]];

export function StarJourney({xp, done, locale, openLesson, compact=false, reward}){
  const th=locale==="th", level=levelForXP(xp);
  const [width,setWidth]=useState(0);
  const h=140;
  const floor=threshold(level), goal=level<100?threshold(level+1):floor;
  const percent=goal===floor?100:100*(xp-floor)/(goal-floor);
  const finished=lessons.every(item=>done.includes(item.id));
  const rank=titles[Math.min(level,titles.length)-1][th?1:0];
  const levelUp=reward && level>levelForXP(reward.before);
  const coords=stars.map(([x,y,mark])=>({x:24+x*(Math.max(48,width)-48),y:y*h,mark}));
  return <View style={s.frame}><ImageBackground source={require("../assets/celestial.jpg")} imageStyle={{opacity:0.18}} style={s.field}>
    <View style={s.row}><View style={[s.medal,{borderColor:level>1?"#ffe0a4":"#b78f62"}]}><View style={s.diamond}/><Text style={s.level}>{level}</Text></View>
      <View style={s.info}><Text style={s.small}>{th?"เลเวล":"LEVEL"} {level}  ·  {xp} XP</Text>
      <Text style={s.rank}>{rank}</Text></View></View>
    {reward && <Text accessibilityLiveRegion="polite" style={s.reward}>{levelUp?(th?"✦  เลเวลอัป!":"✦  Level up!"):(th?"✧  เก็บดาวแล้ว":"✧  Star collected")}   +{reward.amount} XP</Text>}
    <View accessibilityRole="progressbar" accessibilityLabel={th?"ความคืบหน้าเลเวล":"Level progress"} accessibilityValue={{min:0,max:100,now:Math.round(percent)}} style={s.track}><View style={[s.fill,{width:percent+"%"}]}/></View>
    <Text style={s.caption}>{finished?(th?"กลุ่มดาวสมบูรณ์ · เก็บดาวครบแล้ว":"Constellation complete · All stars collected"):th?"อีก "+(goal-xp)+" XP ถึงเลเวล "+(level+1):(goal-xp)+" XP to level "+(level+1)}</Text>
    {!compact && <><View style={s.mapHead}><Text style={s.mapName}>{th?"กลุ่มดาวแห่งศาสตร์":"Wisdom constellation"}</Text><Text style={s.small}>★  {done.length} / {lessons.length}</Text></View>
      <View style={{height:h}} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
        {width>0 && coords.slice(1).map((p,i)=>{
          const prev=coords[i],dx=p.x-prev.x,dy=p.y-prev.y,len=Math.hypot(dx,dy);
          return <View key={i} pointerEvents="none" style={{position:"absolute",height:2,width:len,left:(prev.x+p.x-len)/2,top:(prev.y+p.y)/2,backgroundColor:done.includes(lessons[i].id)&&done.includes(lessons[i+1].id)?"#edc97e":"#75758e",transform:[{rotate:Math.atan2(dy,dx)+"rad"}]}}/>;
        })}
        {width>0 && coords.map((p,i)=>{
          const item=lessons[i], collected=done.includes(item.id),locked=!available(item,done);
          const state=locked?(th?"ยังล็อก":"Locked"):collected?(th?"เก็บแล้ว":"Collected"):(th?"เปิดบทเรียน":"Open lesson");
          return <Pressable key={item.id} disabled={locked} accessibilityRole="button" accessibilityLabel={item[locale][0]+" · "+state} onPress={()=>openLesson(item)}
            style={({pressed})=>[s.star,{left:p.x-22,top:p.y-22,opacity:pressed?0.75:1},locked?s.locked:collected?s.lit:s.open]}>
            <Text style={[s.glyph,{color:locked?"#9293a7":collected?"#342a29":"#ffe8b8"}]}>{p.mark}</Text>
            {collected && <Text style={s.check}>✓</Text>}</Pressable>;
        })}</View>
      <Text style={s.caption}>{th?"แตะดาวเพื่อเปิดบทเรียน · ดาวสีทองคือดวงที่เก็บแล้ว":"Tap a star to open a lesson · Gold stars are in your collection"}</Text></>}
  </ImageBackground></View>;
}
const s=StyleSheet.create({
 frame:{borderRadius:22,overflow:"hidden",backgroundColor:"#171c34"},
 field:{padding:20,gap:8},row:{flexDirection:"row",alignItems:"center",gap:16},info:{flex:1},
 medal:{width:60,height:60,borderRadius:30,borderWidth:2,alignItems:"center",justifyContent:"center",backgroundColor:"#353347"},
 diamond:{width:31,height:31,position:"absolute",transform:[{rotate:"45deg"}],backgroundColor:"#64513d",borderWidth:1,borderColor:"#d3ad71"},
 level:{fontSize:24,fontWeight:"700",color:"#fff2cd"},small:{fontSize:14,fontWeight:"700",color:"#f1ce8e"},rank:{fontSize:24,color:"#fff8e8",fontWeight:"600"},
 reward:{alignSelf:"flex-start",color:"#34291e",backgroundColor:"#ffdc91",paddingHorizontal:14,paddingVertical:6,borderRadius:12,fontSize:18,fontWeight:"700"},
 track:{marginTop:5,height:9,borderRadius:8,backgroundColor:"#46465a",overflow:"hidden"},fill:{height:"100%",borderRadius:8,backgroundColor:"#efc775"},
 caption:{fontSize:14,color:"#dfdfed"},mapHead:{marginTop:10,borderTopWidth:1,borderColor:"#494b61",paddingTop:14,flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8},
 mapName:{color:"#fff4d9",fontSize:18,fontWeight:"600",flexShrink:1},star:{position:"absolute",width:44,height:44,borderRadius:22,borderWidth:2,alignItems:"center",justifyContent:"center"},
 open:{backgroundColor:"#38394e",borderColor:"#ceae7c"},lit:{backgroundColor:"#eac67f",borderColor:"#fff0cb"},locked:{backgroundColor:"#2a2e42",borderColor:"#62657c"},
 glyph:{fontSize:24,fontWeight:"700"},check:{position:"absolute",right:-3,bottom:-2,color:"#fff",backgroundColor:"#44604f",borderRadius:9,width:17,textAlign:"center",fontSize:12}
});
