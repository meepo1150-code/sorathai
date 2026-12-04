import "react-native-url-polyfill/auto";
import {createAccountClient,readProgress,submitAnswer} from "./account/client.mjs";
import AccountPanel from "./account/AccountPanel";
import React, {useEffect, useState} from "react";
import {AppState, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";
import Storage from "expo-sqlite/kv-store";
import {foundations, dailySky} from "./engine/reading.mjs";
import {lessons, available, complete, nextQuestion} from "./content/atlas.mjs";
import {awardFor,levelForXP} from "./progression/progression.mjs";

import {DailyOracle} from "./design/DailyOracle";
import {QuestGate,Relic,Vault} from "./design/Observatory";
import TravelerScene from "./design/TravelerScene";
import MoonTower from "./design/MoonTower";
import MoonRoad from "./design/MoonRoad";
import JadeWorkshop from "./design/JadeWorkshop";
import TarotEpisode,{ReadingJournal} from "./design/TarotEpisode";
import {StarJourney} from "./design/StarJourney";
import {colors,Entrance,LessonTile,SkyCard} from "./design/Almanac";
const palette={paper:colors.paper,ink:colors.ink,green:colors.navy,soft:"#eae5db",line:colors.line};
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
function Sections({labels,selected,onSelect}){
  return <View style={s.sections}>{labels.map((label,i)=><Pressable key={i} accessibilityRole="button"
    accessibilityState={{selected:selected===i}} onPress={()=>onSelect(i)} style={[s.sectionButton,selected===i&&s.sectionActive]}>
    <Text style={[s.sectionText,selected===i&&s.sectionSelected]}>{label}</Text></Pressable>)}</View>;
}
const accountClient=createAccountClient();
import {copyGuestJournal,hasJourney} from "./content/chapter.mjs";

function Screen({user}){
  const journalKey="v2.tarot.journal."+(user?.id || "guest");
  const [book,setBook]=useState(()=>{
    try {const data=JSON.parse(Storage.getItemSync(journalKey)||"null");if(data && typeof data.days==="object" && data.days)return data;}catch{}
    return {days:{},seen:null};
  });
  const [guestJournal]=useState(()=>{
    if(!user)return null;
    try{return JSON.parse(Storage.getItemSync("v2.tarot.journal.guest"));}catch{return null;}
  });
  const journal=React.useRef(book);
  const [episode,setEpisode]=useState(null);
  function saveJournal(change){
    const now=new Date();
    if(now.toLocaleDateString("sv-SE",{timeZone:zone})!==date){tick(now.toISOString());return;}
    const updated=change(journal.current);
    if(updated===journal.current)return;
    journal.current=updated;setBook(updated);
    try{Storage.setItemSync(journalKey,JSON.stringify(updated));}catch{diskOK(false);}
  }
  const [homeSection,setHomeSection]=useState(0);
  const [stop,setStop]=useState("market");
  const [tower,setTower]=useState(false);
  const [jade,setJade]=useState(false);
  const [atlasSection,setAtlasSection]=useState(0);
  const [profileSection,setProfileSection]=useState(0);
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
  const [reward,setReward]=useState(null);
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
  const {sky,date}=React.useMemo(()=>dailySky(instant,zone),[instant,zone]);
  useEffect(()=>{setEpisode(null);},[date]);
  const phase=sky && Math.floor(((sky.lunarPhaseAngle+45)%360)/90);
  const dailyXp=Object.values(book.days).filter(entry=>entry.read).length*10;
  const lessonXp=user ? accountXp : done.reduce((sum,subject)=>sum+awardFor({kind:"lesson_first",subject}).xp,0);
  const xp=lessonXp+dailyXp;
  const lesson=lessons.find(l=>l.id===open);
  const next=lesson && nextQuestion(lesson.id,done);
  const passed=lessons.filter(item=>done.includes(item.id)).length;
  function continueQuiz(){
    if(jade && open==="numerology.digits"){select(null);feedback("");setReward(null);return;}
    feedback("");setReward(null);
    if(next) select(next.id);
    else {select(null);setProfileSection(0);navigate(2);}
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
          const amount=awardFor({kind:"lesson_first",subject:open}).xp;
          if(i===lesson.correct && snapshot.completedLessons.includes(open) && snapshot.lessonXp-lessonXp===amount) setReward({id:open,before:xp,amount});
          progress(snapshot.completedLessons);setAccountXp(snapshot.lessonXp);setCloudError(false);
          feedback(snapshot.completedLessons.includes(open)?"saved":"retry");
        }else if (accountClient && version<sequence.current){await refreshAccount();}
      }catch{setCloudError(true);}finally{submitting.current=false;}
      return;
    }
    const next=complete(open,i,done);
    if(next===done){feedback("retry");return;}
    try{Storage.setItemSync("v2.guest.lessons",JSON.stringify(next));}catch{diskOK(false);}
    setReward({id:open,before:xp,amount:awardFor({kind:"lesson_first",subject:open}).xp});
    progress(next);feedback("saved");
  }
  async function claimTwilight(){
    const id="tarot.observation";
    if(done.includes(id))return;
    if(user){
      const version=++sequence.current;
      const snapshot=await submitAnswer(accountClient,id,0);
      if(!snapshot.completedLessons.includes(id))throw Error("Lesson incomplete");
      if(version===sequence.current){progress(snapshot.completedLessons);setAccountXp(snapshot.lessonXp);}
      else await refreshAccount();
    }else{
      const ids=complete(id,0,done);
      try{Storage.setItemSync("v2.guest.lessons",JSON.stringify(ids));}catch{diskOK(false);}
      progress(ids);
    }
  }
  function explore(){
    try{if(!/^\d{4}-/.test(dob) || Number(dob.slice(0,4))<1900 || Number(dob.slice(0,4))>2100) throw Error();
      result(foundations({date:dob}));invalid(false);
    }catch{result(null);invalid(true);}
  }
  const navigation=<View style={s.nav}>{t.tabs.map((name,i)=>
    <Pressable key={i} accessibilityRole="button" accessibilityState={{selected:tab===i}} accessibilityLabel={name} onPress={()=>{if(i===1 && tab===1)select(null);navigate(i);}}
      style={({pressed})=>[s.navItem,tab===i && s.selectedNav,pressed&&{opacity:.7}]}>
      <Text accessible={false} style={[s.navIcon,tab===i&&s.selectedText]}>{["☀","✧","◈"][i]}</Text><Text style={[s.navText,tab===i&&s.selectedText]}>{name}</Text></Pressable>)}</View>;
  function openLesson(item){setTower(false);setJade(false);setReward(null);select(item.id);feedback("");navigate(1);}
  function tile(item){
    const prerequisite=lessons.find(l=>l.id===item.requires[0]);
    return <LessonTile key={item.id} lesson={item} locale={locale} done={done.includes(item.id)} locked={!available(item,done)}
      hint={prerequisite ? t.requires+" · "+prerequisite[locale][0] : ""} width="100%" onPress={()=>openLesson(item)}/>;
  }
  function travelTo(stop){
    setTower(stop==="tower");
    select(null);
    if(stop==="journal"){setProfileSection(0);navigate(2);return;}
    setStop(stop);
    setJade(stop==="jade");
    setAtlasSection(0);
    navigate(1);
  }
  const atGate=book.days[date]?.stage==="end";
  const onward=book.lanterns?.[date]!=null?"journal":Object.values(book.jade||{}).some(Boolean)?"camp":"jade";
  const onwardLabel={journal:["เปิดสมุดเดินทาง","Open travel journal"],camp:["ไปค่ายโคมดาว","Travel to lantern camp"],jade:["ไปหาเมฆ","Visit Mek"]}[onward];
  const journey={xp,done,locale,openLesson};
  return <SafeAreaView style={s.screen}><StatusBar barStyle="light-content"/><View style={s.shell}>
    <View style={s.headerLine}><View style={s.header}><View style={s.wordmark}><Text accessible={false} style={s.brandMark}>✦</Text><View><Text style={s.brand}>SORATHAI</Text><Text style={s.rank}>{t.level} {levelForXP(xp)}  ·  {xp} XP</Text></View></View>
    <Button label={locale==="en"?"ภาษาไทย":"English"} onPress={()=>{
      const next=locale==="en"?"th":"en";language(next);try{Storage.setItemSync("v2.language",next);}catch{diskOK(false);}
    }}/></View></View>
    <ScrollView key={tab===1 ? "atlas-"+(open || "list") : tab} contentContainerStyle={s.page} style={{flex:1}} keyboardShouldPersistTaps="handled">
    <Entrance key={String(tab)+"-"+open} style={s.content}>
    <TravelerScene tab={tab} title={[t.today,t.atlas,t.me][tab]}
      detail={tab===0?new Intl.DateTimeFormat(locale,{dateStyle:"full"}).format(new Date(instant)):tab===1?t.passed+" · "+passed+"/"+lessons.length:xp+" XP"}
      action={tab===0&&homeSection===0?(atGate?onwardLabel[locale==="th"?0:1]:book.days[date]?.read?(locale==="th"?"เดินทางต่อ":"Continue my journey"):(locale==="th"?"เปิดไพ่ของฉัน":"Draw my card")):null}
      ready={ready} onPress={()=>atGate?travelTo(onward):setEpisode(true)}/>
    {cloudError && <Text accessibilityRole="alert">{locale==="th"?"ซิงก์ไม่สำเร็จ ลองโหลดความก้าวหน้าอีกครั้งที่หน้า ฉัน":"Sync failed. Retry from Me."}</Text>}
    {!disk && <Text accessibilityRole="alert">{t.storage}</Text>}
    <TarotEpisode key={date} active={episode} setActive={setEpisode} date={date} locale={locale} book={book} save={saveJournal} ready={ready}
      owned={done.includes("tarot.observation")} claim={claimTwilight}
      onTravel={travelTo}/>
    {tab===0 && <><Sections selected={homeSection} onSelect={setHomeSection} labels={locale==="th"?["ดวงวันนี้","ภารกิจ","ท้องฟ้า"]:["Horoscope","Quest","Sky"]}/>
      {homeSection===0 && book.days[date]?.read && book.days[date].stage!=="reading" && <Button label={locale==="th"?"ดูผลไพ่วันนี้":"View today’s card"} onPress={()=>setEpisode("result")}/>}
      {homeSection===0 && <DailyOracle key={date} ownsDial={Object.keys(book.moonStudies||{}).length>0} date={date} sky={sky} locale={locale}/>}
      {homeSection===1 && (ready?<QuestGate {...journey} onVault={()=>{setProfileSection(0);navigate(2);}}/>:<Text>{t.loading}</Text>)}
      {homeSection===2 && <>{sky && <SkyCard sky={sky} t={t} locale={locale}/>}
      <View style={s.reflect}><Text style={s.meta}>{t.reflection}</Text>
      <Entrance key={locale+"-"+focus}><Text style={s.quote}>{sky ? prompts[locale][focus][phase] : (locale==="th"?"วันนี้คุณให้ความสำคัญกับเรื่องอะไร":"What matters to you today?")}</Text></Entrance>
      <View style={s.row}>{t.focus.map((name,i)=><Button key={i} label={name} active={focus===i} onPress={()=>choose(i)}/>)}</View></View></>}
    </>}
    {tab===1 && (!ready?<Text>{t.loading}</Text>:lesson?<><Button label={jade && open==="numerology.digits"?(locale==="th"?"กลับไปหาเมฆ":"Back to Mek"):"‹  "+t.atlas} onPress={()=>select(null)}/>
      <StarJourney {...journey} compact reward={reward?.id===open?reward:null}/>
      <View style={s.quizProgress}>
        <Text style={s.meta}>{t.passed} · {passed}/{lessons.length}</Text>
        <View style={s.progressTrack} accessibilityRole="progressbar" accessibilityLabel={t.passed} accessibilityValue={{min:0,max:lessons.length,now:passed}}>
          <View style={[s.progressFill,{width:(100*passed/lessons.length)+"%"}]}/>
        </View>
      </View>
      <Relic lesson={lesson} locale={locale} earned={done.includes(open)}/><Text style={s.h2}>{lesson[locale][0]}</Text><Text style={s.body}>{lesson[locale][1]}</Text><Panel><Text style={s.h2}>{lesson[locale][2]}</Text>
      {lesson[locale].slice(3).map((name,i)=><Button key={i} label={name} disabled={done.includes(open)} active={done.includes(open)&&lesson.correct===i} onPress={()=>answer(i)}/>)}
      {message || done.includes(open) ? <Entrance key={message||"done"}><Text accessibilityLiveRegion="polite" style={done.includes(open)?s.success:s.meta}>{done.includes(open)?"✓  ":""}{t[message || "done"]}</Text></Entrance>:null}
      {done.includes(open) && <Pressable accessibilityRole="button" onPress={continueQuiz} style={[s.button,s.active]}>
        <Text style={[s.action,s.white]}>{jade && open==="numerology.digits"?(locale==="th"?"กลับโรงกลึงหยก":"Return to jade workshop"):next ? t.next : t.finish}</Text>
      </Pressable>}</Panel></>:
      <><Sections selected={atlasSection} onSelect={setAtlasSection} labels={locale==="th"?["แผนที่ดาว","บทเรียน"]:["Star map","Lessons"]}/>{atlasSection===0?(tower?<MoonTower key={date} date={date} sky={sky} book={book} save={saveJournal} locale={locale} Button={Button} onHome={()=>{setHomeSection(0);navigate(0);}} onBack={()=>setTower(false)}/>:jade?<JadeWorkshop key={date} date={date} book={book} save={saveJournal} level={levelForXP(xp)} locale={locale} Button={Button} owned={done.includes("numerology.digits")} onLesson={()=>{openLesson(lessons.find(item=>item.id==="numerology.digits"));setJade(true);}} onTravel={travelTo} onBack={()=>setJade(false)}/>:<><MoonRoad locale={locale} date={date} book={book} save={saveJournal} stop={stop} setStop={setStop} onTower={()=>travelTo("tower")} onJournal={()=>travelTo("journal")} onMarket={()=>setEpisode(true)} onJade={()=>setJade(true)}/><StarJourney {...journey}/></>):<View style={s.tiles}>{lessons.map(tile)}</View>}</>)}
    {tab===2 && <><Sections selected={profileSection} onSelect={setProfileSection} labels={locale==="th"?["นักสำรวจ","วันเกิด","บัญชี"]:["Explorer","Birth date","Account"]}/>
      {profileSection===0 && (ready?<><StarJourney {...journey} compact/><ReadingJournal book={book} locale={locale}/><Vault {...journey}/></>:<Text>{t.loading}</Text>)}
      {profileSection===2 && user && hasJourney(guestJournal) && !hasJourney(book) &&
        <Panel><Text>{locale==="th"?"คัดลอกไพ่ โคม ตรา และ XP จากไพ่ไปยังสมุดบัญชีบนเครื่องนี้ สมุดเดิมยังอยู่ บทเรียนในบัญชีแยกต่างหาก":"Copy cards, lanterns, seals and reading XP into this account’s journal on this device. Your guest copy stays here. Account lessons are separate."}</Text>
        <Button label={locale==="th"?"คัดลอกสมุดผู้เล่นทั่วไป":"Copy my guest journal"} onPress={()=>saveJournal(prev=>copyGuestJournal(prev,guestJournal))}/></Panel>}
      {profileSection===2 && <AccountPanel client={accountClient} user={user} locale={locale} refresh={refreshAccount} Button={Button} styles={s}/>}
      {profileSection===1 && <View style={s.panel}>
      <Text style={s.h2}>{t.birth}</Text><TextInput style={s.input} accessibilityLabel={t.birth} placeholder="1994-03-20" value={dob} maxLength={10} onChangeText={value=>{birth(value);result(null);invalid(false);}}/>
      <Text style={s.meta}>{t.privacy}</Text><Button label={t.calculate} onPress={explore}/>{bad && <Text accessibilityRole="alert">{t.invalid}</Text>}
      {profile && <Panel><Text>{t.weekday} · {new Intl.DateTimeFormat(locale,{weekday:"long",timeZone:"UTC"}).format(new Date(dob+"T00:00:00Z"))}</Text><Text>{t.number} · {profile.numerology.lifePath}</Text></Panel>}
      </View>}</>}
    </Entrance></ScrollView>{navigation}</View></SafeAreaView>;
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
 content:{gap:14},headingRow:{gap:6},spread:{flexDirection:"row",alignItems:"baseline",justifyContent:"space-between"},rank:{fontSize:13,color:"#ddc69d"},headerLine:{backgroundColor:"#182335",borderBottomWidth:1,borderColor:colors.line},wordmark:{flexDirection:"row",alignItems:"center",gap:10},brandMark:{fontSize:29,color:"#efce86",borderWidth:1,borderColor:"#9f8358",borderRadius:21,width:42,height:42,textAlign:"center",lineHeight:39},
 desktopNav:{flexDirection:"row",gap:8},navItem:{flex:1,alignItems:"center",paddingVertical:4,borderRadius:14,minHeight:52,justifyContent:"center"},selectedNav:{backgroundColor:"#384256",borderBottomWidth:2,borderColor:"#dbbb7d"},navText:{fontSize:14,color:"#c6c6ce",fontWeight:"600"},selectedText:{color:"#ffe1a2"},
 heroGrid:{gap:16},columns:{flexDirection:"row"},reflect:{borderWidth:1,borderColor:"#d9cdbb",backgroundColor:"#efe8db",borderRadius:20,padding:23,justifyContent:"space-between",gap:18},tiles:{flexDirection:"row",gap:12,flexWrap:"wrap"},
 sectionHead:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},levelCard:{backgroundColor:colors.navy,borderRadius:18,padding:22,gap:4},levelName:{color:colors.gold,fontWeight:"600"},levelXp:{fontFamily:"serif",fontSize:36,color:colors.cream},levelCaption:{color:"#e1dacd"},success:{backgroundColor:"#e4eee3",padding:12,borderRadius:10,color:"#2b523a",fontWeight:"600"},quizProgress:{gap:7},progressTrack:{height:5,borderRadius:3,backgroundColor:palette.soft,overflow:"hidden"},progressFill:{height:"100%",backgroundColor:palette.green},
 screen:{flex:1,backgroundColor:"#182735"},shell:{flex:1,width:"100%",maxWidth:540,alignSelf:"center",backgroundColor:palette.paper},sections:{flexDirection:"row",borderRadius:15,padding:4,backgroundColor:"#e5e0d5",gap:3},sectionButton:{flex:1,minHeight:44,alignItems:"center",justifyContent:"center",paddingHorizontal:2,borderRadius:11},sectionActive:{backgroundColor:"#fffaf0"},sectionText:{fontSize:15,color:"#585464"},sectionSelected:{fontWeight:"700",color:"#282a41"},banner:{backgroundColor:"#182238",borderRadius:18,overflow:"hidden",padding:18,minHeight:99,justifyContent:"center",gap:4},bannerTitle:{fontSize:30,color:"#fff7df",fontFamily:"serif"},bannerMeta:{color:"#e8cd93",fontSize:14},navIcon:{fontSize:22,color:"#c0c2d0"},header:{maxWidth:1152,width:"100%",alignSelf:"center",paddingHorizontal:22,paddingVertical:8,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
 brand:{fontSize:17,letterSpacing:4,fontWeight:"700",color:"#fff4da"},page:{paddingTop:14,paddingHorizontal:14,paddingBottom:24,maxWidth:1152,width:"100%",alignSelf:"center"},
 title:{fontFamily:"serif",fontSize:39,color:palette.ink},meta:{color:"#485952",fontSize:14},h2:{fontSize:21,fontWeight:"600",color:palette.ink},
 panel:{backgroundColor:colors.cream,borderWidth:1,borderColor:palette.line,borderRadius:18,padding:22,gap:15},dark:{backgroundColor:palette.green},big:{fontFamily:"serif",fontSize:52,color:palette.paper},white:{color:palette.paper},
 rule:{color:palette.paper,borderTopWidth:1,borderColor:"#92A79C",paddingTop:12},row:{flexDirection:"row",flexWrap:"wrap",gap:8},
 quote:{fontFamily:"serif",fontSize:30,lineHeight:41,color:palette.ink},body:{fontSize:18,lineHeight:29,color:palette.ink},
 button:{paddingHorizontal:15,paddingVertical:12,minHeight:46,borderRadius:10,justifyContent:"center",backgroundColor:palette.soft},active:{backgroundColor:palette.green},action:{color:palette.ink,fontWeight:"600"},
 input:{minHeight:48,paddingHorizontal:12,borderWidth:1,borderColor:palette.line,borderRadius:8,color:palette.ink},nav:{backgroundColor:"#182335",flexDirection:"row",justifyContent:"space-evenly",padding:10,borderTopWidth:1,borderColor:palette.line}
});
