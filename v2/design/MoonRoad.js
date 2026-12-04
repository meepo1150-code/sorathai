import React, {useEffect, useRef, useState} from "react";
import {AccessibilityInfo, Animated, Easing, ImageBackground, Pressable, StyleSheet, Text, View} from "react-native";
import {Entrance} from "./Almanac";

import {chapterPage,hangLantern} from "../content/chapter.mjs";

const stops = [
  {id:"tower",x:"27%",y:"23%",icon:"◐",name:["หอดูจันทร์","Moon tower"],line:["เหนือท่าเรือ ครูเดือนตั้งวงแหวนทองเหลืองไว้ใต้ช่องหลังคา","Above the quay, Duean sets a brass ring beneath the open roof."],action:["ไปหาครูเดือน","Visit Duean"]},
  {id:"market", x:"26%", y:"60%", icon:"☾", name:["ตลาดไพ่ยามค่ำ","Twilight market"], line:["ฉันเดินตามแสงโคมไปที่ร้านของริน ไพ่ในมือคือกุญแจไขประตูสวน","I follow the lanterns to Rin’s stall. The card in my hand is the key to her courtyard."], action:["ไปหาแม่หมอริน","Visit Rin"]},
  {id:"jade", x:"72%", y:"32%", icon:"◇", name:["โรงกลึงหยก","Jade workshop"], line:["เสียงเคาะหินดังมาจากริมคลอง เมฆทิ้งแม่พิมพ์กับรหัสของวันนี้ไว้ให้ฉัน","Stone rings out across the canal. Mek has left me a mould and today’s code."], action:["ไปหาช่างเมฆ","Visit Mek"]},
  {id:"camp", x:"64%", y:"79%", icon:"✦", name:["ค่ายโคมดาว","Starlight camp"], line:["ฉันเจอลานพักใต้ต้นสน ที่นี่มีที่แขวนโคมสำหรับนักเดินทางที่ผ่านทั้งสองเมือง","I find a clearing under the pines. Its boughs hold lanterns left by travelers from both towns."], action:["แขวนโคมที่ค่าย","Hang a camp lantern"]}
];
const wishes = [["ความกล้า","Courage"],["ความสงบ","Calm"],["ความอยากรู้","Curiosity"]];
export default function MoonRoad({locale,date,book,save,stop,setStop,onMarket,onJade,onTower,onJournal}){
  const lang=locale==="th"?0:1, t=(th,en)=>lang===0?th:en;
  const [choosing,setChoosing]=useState(false);
  const [travelling,setTravelling]=useState(false);
  const travel=useRef(new Animated.Value(0)).current;
  const activeTrip=useRef(null);
  const reducedMotion=useRef(false);
  useEffect(()=>{
    let mounted=true;
    AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(mounted)reducedMotion.current=value;});
    const subscription=AccessibilityInfo.addEventListener("reduceMotionChanged",value=>{reducedMotion.current=value;});
    return ()=>{mounted=false;subscription.remove();activeTrip.current?.stop();};
  },[]);
  const spot=stops.find(item=>item.id===stop)||stops[0];
  const market=Object.values(book.days).some(entry=>entry?.courtyard || entry?.stage==="end");
  const jade=Object.values(book.jade||{}).some(Boolean);
  const unlocked=market&&jade;
  const lanterns=book.lanterns||{}, lit=wishes[lanterns[date]];
  const previous=Object.keys(lanterns).filter(day=>day<date).sort().pop();
  const previousWish=previous && wishes[lanterns[previous]];
  const page=chapterPage(book,date);
  const locked=spot.id==="camp"&&!unlocked;
  function enter(){
    if(spot.id==="camp"){setChoosing(true);return;}
    if(activeTrip.current)return;
    const arrive=spot.id==="market"?onMarket:spot.id==="tower"?onTower:onJade;
    if(reducedMotion.current){arrive();return;}
    travel.setValue(0);
    setTravelling(true);
    const animation=Animated.timing(travel,{toValue:1,duration:850,easing:Easing.inOut(Easing.sin),useNativeDriver:false});
    activeTrip.current=animation;
    animation.start(({finished})=>{
      activeTrip.current=null;
      if(finished){setTravelling(false);arrive();}
    });
  }
  return <View style={s.frame}>
    <View style={s.heading}><Text style={s.region}>{t("เส้นทางใต้แสงจันทร์","The Moon Road")}</Text><Text style={s.meta}>{t("ตราเมือง","Town seals")}  {Number(market)+Number(jade)} / 2</Text></View>
    <ImageBackground imageStyle={{width:"100%",height:"100%"}} source={require("../assets/moon-road.jpg")} resizeMode="contain" style={s.map}>
      {stops.map(item=>{
        const selected=item.id===spot.id;
        return <Pressable key={item.id} accessibilityRole="button" disabled={travelling} accessibilityLabel={item.name[lang]} accessibilityState={{selected}} onPress={()=>{setStop(item.id);setChoosing(false);}}
          style={[s.pin,{left:item.x,top:item.y}]}>
          <View style={[s.disc,selected&&s.selected]}><Text style={[s.symbol,selected&&s.dark]}>{item.icon}</Text></View>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[s.label,item.id==="camp"&&{top:-22}]}>{item.name[lang]}</Text>
        </Pressable>;
      })}
      {travelling&&<Animated.View pointerEvents="none" style={[s.traveler,{
        left:travel.interpolate({inputRange:[0,.5,1],outputRange:["48%","50%",spot.x]}),
        top:travel.interpolate({inputRange:[0,.5,1],outputRange:["87%","55%",spot.y]})
      }]}><Text style={s.spark}>✦</Text></Animated.View>}
    </ImageBackground>
    <Entrance key={spot.id} style={s.sheet}><Text style={s.title}>{spot.name[lang]}</Text>
      <Text style={s.body}>{spot.line[lang]}</Text>
      {spot.id==="camp" && <View style={s.clues}>
        <Text style={s.clue}>{market?"✓":"◇"}  {t("เปิดประตูสวนของริน","Open Rin’s courtyard gate")}</Text>
        <Text style={s.clue}>{jade?"✓":"◇"}  {t("แกะตราหยกกับเมฆ","Carve a jade seal with Mek")}</Text>
        {previousWish&&<Text style={s.meta}>{t("โคมดวงก่อนของฉัน","My last lantern")} · {previousWish[lang]}</Text>}
      </View>}
      {spot.id==="camp"&&lit?<><Text accessibilityLiveRegion="polite" style={s.gold}>{t("✦ โคมของฉันสว่างแล้ว","✦ My lantern is glowing")} · {lit[lang]} · {t("สะสม","Collected")} {Object.keys(lanterns).length}</Text>
        {page && <View style={s.clues}><Text accessibilityRole="header" style={s.title}>{t("บทที่ 1 — เส้นทางใต้แสงจันทร์","Chapter 1 — The Moon Road")}</Text>
        <Text style={s.body}>{page.card[lang]} · {t("ตราหยก","Jade seal")} {page.seal} · {lit[lang]}</Text>
        <Text style={s.body}>{t("พอกลับมาเปิดไพ่วันใหม่ แสงนี้จะฝากคำถามไว้ข้างเตียง","When you return for a new day’s card, this light will leave a question by your bed.")}</Text>
        <Pressable accessibilityRole="button" onPress={onTower} style={s.choice}><Text style={s.body}>{t("ขึ้นหอดูจันทร์ไปหาครูเดือน","Climb the tower to meet Duean")}</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={onJournal} style={s.go}><Text style={s.goText}>{t("เก็บสมุดแล้วพัก","Close the day in my journal")}</Text></Pressable></View>}</>:
        spot.id==="camp"&&choosing&&unlocked?<><Text style={s.gold}>{t("ฉันอยากให้แสงไหนช่วยตั้งคำถามเมื่อเปิดไพ่วันถัดไป","Which light will guide my next day’s question?")}</Text><View style={s.choices}>{wishes.map((wish,i)=><Pressable key={i} accessibilityRole="button" style={s.choice} onPress={()=>save(prev=>hangLantern(prev,date,i))}><Text style={s.body}>{wish[lang]}</Text></Pressable>)}</View></>:
        <Pressable accessibilityRole="button" accessibilityState={{disabled:locked||travelling}} disabled={locked||travelling} onPress={enter} style={({pressed})=>[s.go,locked&&s.off,pressed&&{opacity:.8}]}><Text style={s.goText}>{travelling?t("กำลังเดินทาง…","On the road…"):locked?t("เก็บตราทั้งสองเพื่อเปิดค่าย","Collect both seals to open camp"):spot.action[lang]}</Text></Pressable>}
    </Entrance>
  </View>;
}
const s=StyleSheet.create({
  frame:{backgroundColor:"#122a31",borderRadius:20,overflow:"hidden",borderWidth:1,borderColor:"#766543"},
  heading:{paddingHorizontal:16,paddingVertical:12,flexDirection:"row",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:6},
  region:{fontSize:21,fontFamily:"serif",color:"#fff0c9"},meta:{fontSize:14,color:"#ebca8b"},
  map:{width:"100%",aspectRatio:1.5,overflow:"hidden",backgroundColor:"#16313a"},
  pin:{position:"absolute",marginLeft:-60,marginTop:-23,width:120,height:46,alignItems:"center"},disc:{width:46,height:46,borderRadius:23,alignItems:"center",justifyContent:"center",backgroundColor:"#152834",borderColor:"#dfbf77",borderWidth:2},
  traveler:{position:"absolute",marginLeft:-12,marginTop:-12,width:24,height:24,backgroundColor:"#fff2c5",borderRadius:12,alignItems:"center",justifyContent:"center"},spark:{color:"#855325",fontSize:16},
  selected:{backgroundColor:"#ffdd90",borderColor:"#fff8d7",borderWidth:3},symbol:{fontSize:24,color:"#ffdf98"},dark:{color:"#273238"},
  label:{position:"absolute",top:44,width:120,textAlign:"center",paddingVertical:2,color:"#fff5dc",backgroundColor:"#16272e",borderRadius:4,fontWeight:"600",fontSize:14},
  sheet:{padding:18,gap:9},title:{fontFamily:"serif",fontSize:25,color:"#fff0d1"},body:{fontSize:16,lineHeight:25,color:"#edf1e8"},gold:{fontSize:17,color:"#ffdc91"},clues:{gap:4},clue:{fontSize:15,color:"#c2dcd0"},
  go:{minHeight:46,justifyContent:"center",alignItems:"center",borderRadius:10,backgroundColor:"#eac17b",padding:8},off:{backgroundColor:"#97a399"},goText:{color:"#202e32",fontSize:16,fontWeight:"700"},choices:{flexDirection:"row",flexWrap:"wrap",gap:8},choice:{padding:10,minHeight:44,borderRadius:8,backgroundColor:"#34504e"}
});
