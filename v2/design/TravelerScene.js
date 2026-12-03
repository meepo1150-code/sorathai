import React from "react";
import {ImageBackground,Pressable,StyleSheet,Text,View} from "react-native";

const scenes=[
  require("../assets/traveler-room.jpg"),
  require("../assets/moon-road.jpg"),
  require("../assets/observatory.jpg")
];

export default function TravelerScene({tab,title,detail,action,onPress,ready}){
  return <View style={s.frame}>
    <ImageBackground imageStyle={{width:"100%",height:"100%"}} source={scenes[tab]} resizeMode="cover" style={[s.scene,tab===0&&s.room]}>
      <View pointerEvents="none" style={s.inlay}/>
      <View style={s.legend}>
        <Text style={s.detail}>{detail}</Text>
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
        {action&&<Pressable accessibilityRole="button" disabled={!ready} accessibilityLabel={action}
          onPress={onPress} style={({pressed})=>[s.button,pressed&&s.pressed]}>
          <Text style={s.glyph} accessible={false}>✧</Text><Text style={s.action}>{action}</Text>
        </Pressable>}
      </View>
    </ImageBackground>
  </View>;
}
const s=StyleSheet.create({
  frame:{borderWidth:1,borderColor:"#917351",backgroundColor:"#191e32",borderRadius:20,overflow:"hidden"},
  scene:{minHeight:155,justifyContent:"flex-end",paddingTop:66},room:{minHeight:286,paddingTop:132},
  inlay:{position:"absolute",top:7,left:7,right:7,bottom:7,borderWidth:1,borderColor:"rgba(244,211,147,.54)",borderRadius:13},
  legend:{margin:8,paddingVertical:12,paddingHorizontal:16,gap:4,backgroundColor:"rgba(18,22,36,.89)",borderRadius:11,alignItems:"flex-start"},
  detail:{fontSize:14,color:"#edcd8d"},title:{fontSize:30,color:"#fff6dc",fontFamily:"serif"},
  button:{marginTop:5,paddingHorizontal:17,minHeight:44,borderRadius:9,backgroundColor:"#f2d29a",flexDirection:"row",gap:10,alignItems:"center",borderWidth:1,borderColor:"#ffe9ba"},
  glyph:{color:"#47301e",fontSize:23},action:{fontSize:16,color:"#312b30",fontWeight:"700"},pressed:{opacity:.82}
});
