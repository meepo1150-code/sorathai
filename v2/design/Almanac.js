import React,{useEffect,useRef} from "react";
import {AccessibilityInfo,Animated,ImageBackground,Pressable,StyleSheet,Text,View} from "react-native";

export const colors={paper:"#f6f3ed",ink:"#25253b",navy:"#202339",muted:"#635f69",line:"#dcd5c9",cream:"#fffdf7",gold:"#ddbd83"};
const disciplines={
 western:["☼","Western astrology","โหราศาสตร์ตะวันตก","#e8d4ad","#614a20"],
 tarot:["◇","Tarot","ไพ่ทาโรต์","#dfd7e8","#51415e"],
 numerology:["№","Numerology","เลขศาสตร์","#d5e3da","#34594c"],
 chinese:["◎","Chinese astrology","โหราศาสตร์จีน","#edd8cc","#714831"],
 thai:["✧","Thai astrology","โหราศาสตร์ไทย","#d6dfe7","#394b65"]
};
export function Entrance({children,style}){
 const opacity=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
   let live=true,animation;
   const stop=()=>{animation?.stop();opacity.setValue(1);};
   const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",on=>{if(on)stop();});
   AccessibilityInfo.isReduceMotionEnabled().then(reduce=>{
     if(reduce || !live)return;
     opacity.setValue(0.35);
     animation=Animated.timing(opacity,{toValue:1,duration:240,useNativeDriver:false});
     animation.start();
   }).catch(stop);
   return ()=>{live=false;sub.remove();animation?.stop();};
 },[opacity]);
 return <Animated.View style={[style,{opacity}]}>{children}</Animated.View>;
}
export function LessonTile({lesson,locale,done,locked,hint,onPress,width}){
 const [icon,en,th,tint,ink]=disciplines[lesson.discipline];
 return <Pressable accessibilityRole="button" disabled={locked} accessibilityState={{disabled:locked}}
   onPress={onPress} style={({pressed,hovered})=>[a.tile,{width,backgroundColor:hovered&&!locked?"#fffefa":colors.cream,borderColor:hovered&&!locked?"#ad956c":colors.line,opacity:pressed ? 0.82 : 1}]}>
   <View style={a.tileHead}><View accessible={false} style={[a.seal,{backgroundColor:tint}]}><Text style={[a.sealMark,{color:ink}]}>{icon}</Text></View>
   <Text style={a.category}>{locale==="th"?th:en}</Text></View>
   <Text style={a.tileTitle}>{lesson[locale][0]}</Text>
   <Text style={[a.tileFoot,done&&{color:"#376a51"}]}>{locked?hint:done?(locale==="th"?"✓  เรียนจบแล้ว":"✓  Completed"):(locale==="th"?"เปิดบทเรียน  ›":"Open lesson  ›")}</Text>
 </Pressable>;
}
export function SkyCard({sky,t,locale}){
 const waxing=sky.lunarPhaseAngle<180;
 const label=locale==="th"?(waxing?"ดวงจันทร์ข้างขึ้น":"ดวงจันทร์ข้างแรม"):(waxing?"Waxing moon":"Waning moon");
 return <View style={a.hero}><ImageBackground source={require("../assets/celestial.jpg")} resizeMode="cover" style={a.art} accessible={false}>
   <View style={a.heroText}><Text style={a.heroLabel}>{t.sky}</Text><Text style={a.phase}>{label}</Text></View>
 </ImageBackground><View style={a.readout}>{[[t.moon,sky.lunarPhaseAngle.toFixed(1)],[t.sun,sky.sunLongitude.toFixed(2)]].map(([name,value])=>
   <View key={name} style={a.metric}><Text style={a.metricLabel}>{name}</Text><Text style={a.metricValue}>{value}°</Text></View>)}</View></View>;
}
const a=StyleSheet.create({
 hero:{backgroundColor:"#1a1e32",borderRadius:22,overflow:"hidden"},art:{height:205,justifyContent:"center"},
 heroText:{maxWidth:"56%",paddingLeft:22,gap:10},heroLabel:{fontSize:15,fontWeight:"600",color:"#f1d7a7",textShadowColor:"#14172a",textShadowRadius:5},
 phase:{fontSize:33,lineHeight:43,fontFamily:"serif",color:"#fff9eb",textShadowColor:"#111426",textShadowRadius:6},
 readout:{flexDirection:"row",paddingHorizontal:20,paddingVertical:15,gap:12,borderTopWidth:1,borderColor:"#464354"},metric:{flex:1,gap:4},
 metricLabel:{fontSize:14,color:"#d4ccbf"},metricValue:{fontFamily:"serif",fontSize:29,color:colors.cream},
 tile:{padding:18,borderWidth:1,borderRadius:17,minHeight:145,justifyContent:"space-between",gap:12},tileHead:{flexDirection:"row",gap:10,alignItems:"center"},
 seal:{width:36,height:36,alignItems:"center",justifyContent:"center",borderRadius:18},sealMark:{fontFamily:"serif",fontSize:24},
 category:{color:colors.muted,fontSize:14,flexShrink:1},tileTitle:{color:colors.ink,fontFamily:"serif",fontSize:23,lineHeight:31},tileFoot:{color:colors.muted,fontSize:14}
});
