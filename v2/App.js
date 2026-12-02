import "react-native-url-polyfill/auto";
import {createAccountClient,readProgress,submitAnswer} from "./account/client.mjs";
import AccountPanel from "./account/AccountPanel";
import React, {useEffect, useState} from "react";
import {AppState, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";
import Storage from "expo-sqlite/kv-store";
import {foundations, dailySky} from "./engine/reading.mjs";
import {lessons, available, complete, nextQuestion} from "./content/atlas.mjs";
import {levelForXP,awardFor} from "./progression/progression.mjs";

const palette = {paper:"#F8F5EC",ink:"#202E2B",green:"#224C40",soft:"#E3E9DE",line:"#C5C8B9"};
const copy = {
  en:{next:"Next question", finish:"View my collection", passed:"Questions completed", tabs:["Today","Atlas","Me"],today:"The daily sky",sky:"The sky at local noon",sun:"Solar longitude",moon:"Lunar phase angle",reflection:"Your reflection",focus:["Clarity","Connection"],atlas:"Wisdom Atlas",me:"Destiny profile",birth:"Birth date · YYYY-MM-DD",calculate:"Explore my date",invalid:"Enter a valid Gregorian date between 1900 and 2100.",weekday:"Birth weekday",number:"Life path · 11/22 convention",lessons:"Lessons completed",level:"Level",done:"Completed",requires:"First complete",retry:"Take another look at the lesson and try again.",saved:"Added to your collection.",storage:"Device storage unavailable. Progress is temporary.", collection:"Your collection",empty:"Complete an Atlas lesson to collect it.",change:"Change language",fraction:"of 6",privacy:"Your date stays in memory for this session.",loading:"Loading your collection…"},
  th:{next:"คำถามถัดไป", finish:"ดูคอลเลกชันของฉัน", passed:"ตอบผ่านแล้ว", tabs:["วันนี้","แอตลาส","ฉัน"],today:"ท้องฟ้าวันนี้",sky:"ตำแหน่ง ณ เที่ยงวันตามเวลาท้องถิ่น",sun:"ลองจิจูดดวงอาทิตย์",moon:"มุมข้างขึ้นข้างแรม",reflection:"คำถามชวนทบทวน",focus:["ความชัดเจน","ความสัมพันธ์"],atlas:"แผนที่แห่งศาสตร์",me:"โปรไฟล์ของฉัน",birth:"วันเกิด ค.ศ. · YYYY-MM-DD",calculate:"สำรวจวันเกิด",invalid:"กรอกวันที่ ค.ศ. ที่มีอยู่จริง ระหว่างปี 1900 ถึง 2100",weekday:"วันเกิดในสัปดาห์",number:"เลขเส้นทางชีวิต · เกณฑ์ 11/22",lessons:"บทเรียนที่ผ่าน",level:"เลเวล",done:"เรียนจบแล้ว",requires:"เรียนบทนี้ก่อน",retry:"ลองอ่านบทเรียนอีกครั้ง แล้วเลือกคำตอบใหม่",saved:"เพิ่มในคอลเลกชันแล้ว",storage:"บันทึกในอุปกรณ์ไม่ได้ ความก้าวหน้าจะอยู่เฉพาะรอบนี้",collection:"คอลเลกชันของฉัน",empty:"เรียนจบบทแรกเพื่อเก็บเข้าคอลเลกชัน",change:"เปลี่ยนภาษา",fraction:"จาก 6",privacy:"วันเกิดอยู่ในหน่วยความจำเฉพาะรอบการใช้งานนี้",loading:"กำลังเปิดคอลเลกชัน…"}
};
const prompts = {
  en:[["What would you like to begin today?","Which small step deserves your attention?","What feels clearer after a second look?","What can you set aside for now?"],["Who would you like to hear from today?","What question would help you listen more closely?","Which shared moment is worth acknowledging?","Which expectation could you let go of?"]],
  th:[["วันนี้คุณอยากเริ่มลงมือทำอะไร","ก้าวเล็ก ๆ ก้าวไหนที่คุณอยากตั้งใจทำ","เมื่อมองอีกครั้ง เรื่องไหนชัดขึ้นบ้าง","วันนี้มีเรื่องไหนที่พักไว้ก่อนได้"],["วันนี้คุณอยากได้ยินเสียงใคร","คำถามอะไรจะช่วยให้คุณฟังอีกฝ่ายได้ดีขึ้น","ช่วงเวลาดี ๆ ที่มีร่วมกันครั้งไหนที่คุณอยากขอบคุณ","ความคาดหวังเรื่องไหนที่คุณวางลงได้"]]
};

function Button({label,onPress,active=false,disabled=false}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled,selected:active}} disabled={disabled} onPress={onPress} style={[s.button,active && s.active]}>
    <Text style={[s.action,active && s.white]}>{label}</Text></Pressable>;
}
function Panel({children,dark=false}) {return <View style={[s.panel,dark && s.dark]}>{children}</View>;}
const accountClient=createAccountClient();
function Screen({user}){
  const [accountXp,setAccountXp]=useState(0),[cloudError,setCloudError]=useState(false);
  const sequence=React.useRef(0);
  const submitting=React.useRef(false);
  async function refreshAccount(){
    const version=++sequence.current;
    try {
      const snapshot=await readProgress(accountClient);
      if(version===sequence.current){
        progress(snapshot.completedLessons);setAccountXp(snapshot.lessonXp);loaded(true);setCloudError(false);
      }
    }catch(e){if(version===sequence.current)setCloudError(true);throw e;}
  }
  const [locale,language]=useState("en"), [tab,navigate]=useState(0), [focus,choose]=useState(0);
  const [done,progress]=useState([]), [ready,loaded]=useState(false), [disk,diskOK]=useState(true);
  const [open,select]=useState(null), [message,feedback]=useState("");
  const [dob,birth]=useState(""), [profile,result]=useState(null), [bad,invalid]=useState(false);
  const [instant,tick]=useState(()=>new Date().toISOString());
  useEffect(()=>{
    const refresh=()=>tick(new Date().toISOString());
    const timer=setInterval(refresh,60000), sub=AppState.addEventListener("change",state=>{if(state==="active"){refresh();if(user)refreshAccount().catch(()=>{});}});
    try {
      if(!user){
      const ids=JSON.parse(Storage.getItemSync("v2.guest.lessons") || "[]");
      if (!Array.isArray(ids)) throw Error("invalid collection");
      progress(lessons.filter(l=>ids.includes(l.id) && available(l,ids)).map(l=>l.id));
      }
      if(Storage.getItemSync("v2.language")==="th") language("th");
    } catch {diskOK(false);}
    if(user)refreshAccount().catch(()=>{});else loaded(true);
    return ()=>{sequence.current++;clearInterval(timer);sub.remove();};
  },[]);
  const t=copy[locale], zone=new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const {sky}=React.useMemo(()=>dailySky(instant,zone),[instant,zone]);
  const phase=sky && Math.floor(((sky.lunarPhaseAngle+45)%360)/90);
  const xp=user ? accountXp : done.reduce((sum,subject)=>sum+awardFor({kind:"lesson_first",subject}).xp,0);
  const lesson=lessons.find(l=>l.id===open);
  const next=lesson && nextQuestion(lesson.id,done);
  const passed=lessons.filter(item=>done.includes(item.id)).length;
  function continueQuiz(){
    feedback("");
    if(next) select(next.id);
    else {select(null);navigate(2);}
  }
  async function answer(i){
    if(done.includes(open)) return;
    if(user){
      if(submitting.current || !ready) return;
      submitting.current=true;
      const version=++sequence.current;
      try {
        const snapshot=await submitAnswer(accountClient,open,i);
        if(version===sequence.current){
          progress(snapshot.completedLessons);setAccountXp(snapshot.lessonXp);setCloudError(false);
          feedback(snapshot.completedLessons.includes(open)?"saved":"retry");
        }else if (accountClient && version<sequence.current){await refreshAccount();}
      }catch{setCloudError(true);}finally{submitting.current=false;}
      return;
    }
    const next=complete(open,i,done);
    if(next===done){feedback("retry");return;}
    try{Storage.setItemSync("v2.guest.lessons",JSON.stringify(next));}catch{diskOK(false);}
    progress(next);feedback("saved");
  }
  function explore(){
    try{if(!/^\d{4}-/.test(dob) || Number(dob.slice(0,4))<1900 || Number(dob.slice(0,4))>2100) throw Error();
      result(foundations({date:dob}));invalid(false);
    }catch{result(null);invalid(true);}
  }
  return <SafeAreaView style={s.screen}><StatusBar barStyle="dark-content"/>
    <View style={s.header}><Text style={s.brand}>SORATHAI</Text><Button label={locale==="en"?"ภาษาไทย":"English"} onPress={()=>{
      const next=locale==="en"?"th":"en"; language(next);try{Storage.setItemSync("v2.language",next);}catch{diskOK(false);}
    }}/></View>
    <ScrollView key={tab===1 ? "atlas-"+(open || "list") : tab} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Text accessibilityRole="header" style={s.title}>{[t.today,t.atlas,t.me][tab]}</Text>
    {cloudError && <Text accessibilityRole="alert">{locale==="th"?"ซิงก์ไม่สำเร็จ ลองโหลดความก้าวหน้าอีกครั้งที่หน้า ฉัน":"Sync failed. Retry from Me."}</Text>}
    {!disk && <Text accessibilityRole="alert">{t.storage}</Text>}
    {tab===0 && <>
      <Text style={s.meta}>{new Intl.DateTimeFormat(locale,{dateStyle:"full"}).format(new Date(instant))}</Text>
      {sky && <Panel dark><Text style={s.white}>{t.sky}</Text><Text style={s.big}>{sky.lunarPhaseAngle.toFixed(1)}°</Text>
      <Text style={s.white}>{t.moon}</Text><Text style={s.rule}>{t.sun}   {sky.sunLongitude.toFixed(2)}°</Text></Panel>}
      <Text style={s.h2}>{t.reflection}</Text><View style={s.row}>{t.focus.map((name,i)=><Button key={i} label={name} active={focus===i} onPress={()=>choose(i)}/>)}</View>
      <Text style={s.quote}>{sky ? prompts[locale][focus][phase] : (locale==="th"?"วันนี้คุณให้ความสำคัญกับเรื่องอะไร":"What matters to you today?")}</Text></>}
    {tab===1 && (!ready?<Text>{t.loading}</Text>:lesson?<><Button label={"‹  "+t.atlas} onPress={()=>select(null)}/>
      <View style={s.quizProgress}>
        <Text style={s.meta}>{t.passed} · {passed}/{lessons.length}</Text>
        <View style={s.progressTrack} accessibilityRole="progressbar" accessibilityLabel={t.passed} accessibilityValue={{min:0,max:lessons.length,now:passed}}>
          <View style={[s.progressFill,{width:(100*passed/lessons.length)+"%"}]}/>
        </View>
      </View>
      <Text style={s.h2}>{lesson[locale][0]}</Text><Text style={s.body}>{lesson[locale][1]}</Text><Panel><Text style={s.h2}>{lesson[locale][2]}</Text>
      {lesson[locale].slice(3).map((name,i)=><Button key={i} label={name} disabled={done.includes(open)} active={done.includes(open)&&lesson.correct===i} onPress={()=>answer(i)}/>)}
      {message || done.includes(open) ? <Text accessibilityLiveRegion="polite">{t[message || "done"]}</Text>:null}
      {done.includes(open) && <Pressable accessibilityRole="button" onPress={continueQuiz} style={[s.button,s.active]}>
        <Text style={[s.action,s.white]}>{next ? t.next : t.finish}</Text>
      </Pressable>}</Panel></>:
      lessons.map(l=><Panel key={l.id}><Text style={s.meta}>{l.discipline.toUpperCase()}</Text><Button label={l[locale][0]} disabled={!available(l,done)} onPress={()=>{select(l.id);feedback("");}}/>
      {done.includes(l.id)?<Text>{t.done}</Text>:!available(l,done)?<Text>{t.requires} · {lessons.find(x=>x.id===l.requires[0])[locale][0]}</Text>:null}</Panel>))}
    {tab===2 && <><AccountPanel client={accountClient} user={user} locale={locale} refresh={refreshAccount} Button={Button} styles={s}/><Panel><Text style={s.h2}>{t.level} {levelForXP(xp)} · {xp} XP</Text><Text>{done.length} {t.fraction} · {t.lessons}</Text></Panel>
      <Text style={s.h2}>{t.birth}</Text><TextInput style={s.input} accessibilityLabel={t.birth} placeholder="1994-03-20" value={dob} maxLength={10} onChangeText={value=>{birth(value);result(null);invalid(false);}}/>
      <Text style={s.meta}>{t.privacy}</Text><Button label={t.calculate} onPress={explore}/>{bad && <Text accessibilityRole="alert">{t.invalid}</Text>}
      {profile && <Panel><Text>{t.weekday} · {new Intl.DateTimeFormat(locale,{weekday:"long",timeZone:"UTC"}).format(new Date(dob+"T00:00:00Z"))}</Text><Text>{t.number} · {profile.numerology.lifePath}</Text></Panel>}
      <Text style={s.h2}>{t.collection}</Text>{done.length?lessons.filter(l=>done.includes(l.id)).map(l=><Text key={l.id} style={s.body}>{l[locale][0]}</Text>):<Text>{t.empty}</Text>}</>}
    </ScrollView><View style={s.nav}>{t.tabs.map((name,i)=><Button key={i} active={tab===i} label={name} onPress={()=>navigate(i)}/>)}</View></SafeAreaView>;
}
export default function App(){
  const [user,setUser]=useState(null);
  useEffect(()=>{
    const {data}=accountClient.auth.onAuthStateChange((_event,session)=>setUser(session?.user ?? null));
    const toggle=state=>{if(state==="active") accountClient.auth.startAutoRefresh();else accountClient.auth.stopAutoRefresh();};
    toggle(AppState.currentState);
    const listener=AppState.addEventListener("change",toggle);
    return ()=>{data.subscription.unsubscribe();listener.remove();accountClient.auth.stopAutoRefresh();};
  },[]);
  return <SafeAreaProvider><Screen key={user?.id || "guest"} user={user}/></SafeAreaProvider>;
}
const s=StyleSheet.create({
 quizProgress:{gap:7},progressTrack:{height:5,borderRadius:3,backgroundColor:palette.soft,overflow:"hidden"},progressFill:{height:"100%",backgroundColor:palette.green},
 screen:{flex:1,backgroundColor:palette.paper},header:{paddingHorizontal:20,paddingVertical:6,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
 brand:{fontSize:17,letterSpacing:4,fontWeight:"700",color:palette.ink},page:{padding:24,gap:15,paddingBottom:48,maxWidth:720,width:"100%",alignSelf:"center"},
 title:{fontFamily:"serif",fontSize:39,color:palette.ink},meta:{color:"#485952",fontSize:14},h2:{fontSize:21,fontWeight:"600",color:palette.ink},
 panel:{borderWidth:1,borderColor:palette.line,borderRadius:14,padding:20,gap:12},dark:{backgroundColor:palette.green},big:{fontFamily:"serif",fontSize:52,color:palette.paper},white:{color:palette.paper},
 rule:{color:palette.paper,borderTopWidth:1,borderColor:"#92A79C",paddingTop:12},row:{flexDirection:"row",flexWrap:"wrap",gap:8},
 quote:{fontFamily:"serif",fontSize:25,lineHeight:35,color:palette.ink},body:{fontSize:18,lineHeight:29,color:palette.ink},
 button:{paddingHorizontal:15,paddingVertical:12,minHeight:46,borderRadius:10,justifyContent:"center",backgroundColor:palette.soft},active:{backgroundColor:palette.green},action:{color:palette.ink,fontWeight:"600"},
 input:{minHeight:48,paddingHorizontal:12,borderWidth:1,borderColor:palette.line,borderRadius:8,color:palette.ink},nav:{flexDirection:"row",justifyContent:"space-evenly",padding:10,borderTopWidth:1,borderColor:palette.line}
});
