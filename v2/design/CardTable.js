import React,{useEffect,useRef} from "react";
import {AccessibilityInfo,Animated,Image,ImageBackground,Pressable,StyleSheet,Text,View} from "react-native";

import {observations} from "../content/observations.mjs";

const art={
  "The Lantern":require("../assets/cards/lantern.jpg"),
  "The Key":require("../assets/cards/key.jpg"),
  "The Bridge":require("../assets/cards/bridge.jpg"),
  "The Mirror":require("../assets/cards/mirror.jpg"),
  "The Star Seed":require("../assets/cards/seed.jpg"),
  "The Compass":require("../assets/cards/compass.jpg"),
  "The Tide":require("../assets/cards/tide.jpg")
};

export function CardTable({th,onDraw}){
  const labels=th?["ใบซ้าย","ใบกลาง","ใบขวา"]:["Left card","Middle card","Right card"];
  return <View style={s.row}>{labels.map((label,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={label} onPress={()=>onDraw(i)} style={({pressed})=>[s.slot,{transform:[{rotate:["-5deg","0deg","5deg"][i]}]},pressed&&{opacity:.75}]}>
    <ImageBackground source={require("../assets/celestial.jpg")} imageStyle={s.image} style={s.back}>
      <View style={s.inset}><View style={s.seal}><Text style={s.star}>✧</Text></View></View>
    </ImageBackground><Text style={s.label}>{label}</Text>
  </Pressable>)}</View>;
}

export function CardFace({card,th}){
  const turn=useRef(new Animated.Value(1)).current;
  useEffect(()=>{
    let live=true,animation;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce=>{
      if(!live||reduce)return;
      turn.setValue(0);
      animation=Animated.timing(turn,{toValue:1,duration:440,useNativeDriver:false});
      animation.start();
    }).catch(()=>{});
    return ()=>{live=false;animation?.stop();};
  },[turn]);
  return <Animated.View style={[s.face,{transform:[{perspective:800},{rotateY:turn.interpolate({inputRange:[0,1],outputRange:["78deg","0deg"]})}]}]}>
    <View style={s.front}><Image source={art[card[1]]} accessible accessibilityLabel={observations[card[1]].detail[th?0:1]} resizeMode="contain" style={s.illustration}/><Text accessibilityRole="header" style={s.name}>{card[th?0:1]}</Text></View>
  </Animated.View>;
}
const s=StyleSheet.create({
  row:{flexDirection:"row",justifyContent:"center",gap:10,paddingVertical:12},slot:{flex:1,maxWidth:106,alignItems:"center",gap:6},back:{width:"100%",aspectRatio:.66,borderWidth:2,borderColor:"#d3b476",borderRadius:8,overflow:"hidden",backgroundColor:"#1b2d42",padding:5},image:{width:"100%",height:"100%",opacity:.55},inset:{flex:1,borderWidth:1,borderColor:"#c8ac75",alignItems:"center",justifyContent:"center",borderRadius:4},seal:{width:40,height:52,alignItems:"center",justifyContent:"center",borderRadius:22,borderColor:"#dfbd80",borderWidth:1,backgroundColor:"#182b40"},star:{fontSize:28,color:"#ffe2a1"},label:{fontSize:14,color:"#eed6ad"},face:{alignSelf:"center",padding:5,width:176,backgroundColor:"#f4dfa9",borderRadius:9,borderWidth:2,borderColor:"#b49056"},front:{flex:1,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#997446",padding:4,gap:5},illustration:{width:"100%",aspectRatio:.72},name:{fontSize:20,fontFamily:"serif",textAlign:"center",color:"#30293a"}
});
