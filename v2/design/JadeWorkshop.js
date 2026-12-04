import React,{useState} from "react";
import {Image,StyleSheet,Text,View} from "react-native";
import {jadePuzzle} from "../content/jade.mjs";
import {carveSeal} from "../content/chapter.mjs";
import {Entrance} from "./Almanac";

export default function JadeWorkshop({date,locale,owned,book,level,save,onLesson,onBack,onTravel,Button}){
  const hint=Boolean(book.jadeHints?.[date]);
  const askHint=()=>save(prev=>({...prev,jadeHints:{...prev.jadeHints,[date]:true}}));
  const started=book.workbench===date;
  const th=locale==="th",say=(a,b)=>th?a:b;
  const puzzle=jadePuzzle(date);
  const entries=book.jade||{},finished=Boolean(entries[date]);
  const count=Object.keys(entries).length;
  function answer(value){
    if(value!==puzzle.answer){askHint();return;}
    save(prev=>carveSeal(prev,date,value));
  }
  return <Entrance style={s.room}><Text style={s.gold}>{say("ย่านช่างริมคลอง","Canalside artisans")}</Text>
    <Text accessibilityRole="header" style={s.title}>{say("โรงกลึงหยก","Jade workshop")}</Text>
    <Image style={s.image} source={require("../assets/relic-2.jpg")}/>
    <Text style={s.body}>{finished?say("เสียงกริ๊กดังจากแม่พิมพ์ ช่างเมฆยื่นตราที่ฉันแกะเองให้ หมายเลขของวันนี้ติดอยู่กลางวงหยก","The mould clicks. Mek hands me the seal I carved, today’s number set into its jade ring."):say("ช่างเมฆหมุนวงหยกเข้าหาฉัน “แต่ละวันมีรหัสคนละชุด ช่วยข้าตั้งแม่พิมพ์ให้ตรงที”","Mek turns a jade ring toward me. “A different code each day. Will you set the mould?”")}</Text>
    {!finished && Object.keys(book.jadeHints||{}).some(day=>day<date) && <Text style={s.gold}>{say("เมฆจำได้ว่าคราวก่อนฉันขอดูร่องตัวเลข เขาเลื่อนแท่นเข้ามาใกล้","Mek remembers showing me the digit grooves. He slides the workbench closer.")}</Text>}
    {!finished && !owned && <Button label={say("ฝึกรับลูกนับหยก","Train for the jade charm")} onPress={onLesson}/>}
    {!finished && owned && !started && <Button label={say("วางลูกนับหยกบนแท่น","Place my charm on the workbench")} onPress={()=>save(prev=>({...prev,workbench:date}))}/>}
    {!finished && owned && started && <><Text style={s.title}>{puzzle.seal}</Text><Text style={s.body}>{say("บวกเลขแต่ละหลักซ้ำจนเหลือหลักเดียว ถ้าได้ 11 หรือ 22 ให้เก็บค่านั้น ฉันจะตั้งวงหยกไว้ที่เลขใด","Keep adding the digits until one remains, keeping 11 and 22 intact. Which number sets the ring?")}</Text>
    {(count>0 || level>=2) && !hint && <Button label={count>0?say("ใช้ตราหยกทาบร่องตัวเลข","Use my seal to reveal the digit grooves"):say("เลเวล 2 · ให้เมฆชี้ร่องแรก","Level 2 · Ask Mek to trace the first groove")} onPress={askHint}/>}
    {puzzle.choices.map(n=><Button key={n} label={String(n)} onPress={()=>answer(n)}/>)}
    {hint&&<Text accessibilityLiveRegion="polite" style={s.gold}>{say("เมฆกระซิบว่า ลองเริ่มจาก ","Mek hints: start with ")+String(puzzle.seal).split("").join(" + ")}</Text>}</>}
    {finished && <Text style={s.gold}>{date} · {puzzle.steps.join(" → ")}{"\n"}{say("เก็บตรานี้ไว้ ครั้งหน้าลองทาบลงบนแท่นเพื่อขอคำใบ้","Keep your seal. At the next puzzle, press it into the grooves for a hint.")}</Text>}
    <Text style={s.body}>{count>=3?say("✦ ได้รับฉายา ช่างสลักหยก","✦ Jade engraver title earned"):say("ฉายาช่างสลักหยก · ","Jade engraver title · ")+count+"/3 "+say("วัน","days")}</Text>
    {finished && Object.values(book.days).some(entry=>entry?.courtyard || entry?.stage==="end") && book.lanterns?.[date]==null &&
      <View style={s.invitation}><Text style={s.body}>{say("เมฆร้อยตราหยกเข้ากับสายโคม “เอาไปที่ค่ายสิ คืนนี้เจ้าจะฝากแสงอะไรไว้ที่นั่น?”","Mek threads my seal onto a lantern cord. “Take it to camp. What light will you leave there tonight?”")}</Text>
      <Button label={say("ไปแขวนโคมที่ค่าย","Travel to lantern camp")} onPress={()=>onTravel("camp")}/></View>}
    <Button label={say("กลับแผนที่ดาว","Return to star map")} onPress={onBack}/></Entrance>;
}
const s=StyleSheet.create({invitation:{borderLeftWidth:2,borderColor:"#debd7a",paddingLeft:14,gap:10},room:{gap:12,padding:20,borderRadius:18,backgroundColor:"#193631"},image:{width:100,height:100,alignSelf:"center",borderRadius:14},title:{fontSize:27,color:"#fff2cf",fontFamily:"serif"},gold:{fontSize:15,color:"#f4ce88"},body:{fontSize:17,lineHeight:26,color:"#eef4e8"}});
