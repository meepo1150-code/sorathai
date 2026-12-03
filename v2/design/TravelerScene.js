import React from "react";
import {Image,Pressable,StyleSheet,Text,useWindowDimensions,View} from "react-native";

const scenes=[
  require("../assets/traveler-room.jpg"),
  require("../assets/moon-road.jpg"),
  require("../assets/observatory.jpg")
];

export default function TravelerScene({tab,title,detail,action,onPress,ready}){
  const {height}=useWindowDimensions();
  const home=tab===0;
  return <View style={[s.frame,!home&&s.compact]}>
    <Image accessible={false} source={scenes[tab]} resizeMode="cover"
      style={home?[s.panorama,{height:Math.min(172,Math.max(84,height*.19))}]:s.thumbnail}/>
    <View style={[s.caption,!home&&s.side]}>
      <View style={s.text}>
        <Text style={s.detail}>{detail}</Text>
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
      </View>
      {action&&<Pressable accessibilityRole="button" disabled={!ready} accessibilityLabel={action}
        onPress={onPress} style={({pressed})=>[s.button,pressed&&s.pressed]}>
        <Text accessible={false} style={s.glyph}>✧</Text><Text style={s.action}>{action}</Text>
      </Pressable>}
    </View>
  </View>;
}
const s=StyleSheet.create({
  frame:{borderWidth:1,borderColor:"#897556",backgroundColor:"#202b39",borderRadius:16,overflow:"hidden"},
  panorama:{width:"100%"},compact:{flexDirection:"row-reverse",alignItems:"stretch"},thumbnail:{width:"28%",minHeight:78,alignSelf:"stretch"},
  caption:{paddingHorizontal:15,paddingVertical:11,flexDirection:"row",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:9,borderTopWidth:1,borderColor:"#806f54"},
  side:{flex:1,borderTopWidth:0},text:{flexGrow:1,flexShrink:1,minWidth:135,gap:2},detail:{fontSize:14,color:"#e4c899"},title:{fontSize:24,color:"#fff6dc",fontFamily:"serif"},
  button:{paddingHorizontal:13,minHeight:44,borderRadius:9,backgroundColor:"#f2d29a",flexDirection:"row",gap:7,alignItems:"center"},
  glyph:{color:"#47301e",fontSize:21},action:{fontSize:16,color:"#312b30",fontWeight:"700"},pressed:{opacity:.82}
});
