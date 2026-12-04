import React,{useRef,useState} from "react";
import {Text,TextInput,View} from "react-native";

const labels={
  en:{heading:"Account sync",email:"Email",password:"Password",enter:"Sign in",join:"Create account",leave:"Sign out",sync:"Refresh progress",verify:"Check your email to confirm, then sign in.",error:"Could not complete the request. Check your connection and account details.",guest:"Guest progress stays here when you sign in. Each profile keeps its own cards, lanterns and seals on this device. Only signed-in lessons and their XP sync.",session:"Sign-in lasts until you close the app.",wait:"Please wait…"},
  th:{heading:"ซิงก์บัญชี",email:"อีเมล",password:"รหัสผ่าน",enter:"เข้าสู่ระบบ",join:"สร้างบัญชี",leave:"ออกจากระบบ",sync:"โหลดความก้าวหน้าล่าสุด",verify:"เปิดอีเมลเพื่อยืนยันบัญชี แล้วกลับมาเข้าสู่ระบบ",error:"ทำรายการไม่สำเร็จ กรุณาตรวจอินเทอร์เน็ตและข้อมูลบัญชี",guest:"เมื่อเข้าสู่ระบบ สมุดผู้เล่นทั่วไปยังอยู่ในเครื่อง ไพ่ โคม และตราแยกตามโปรไฟล์ ซิงก์เฉพาะบทเรียนและ XP ที่ได้ตอนเข้าบัญชี",session:"เมื่อปิดแอปแล้วเปิดใหม่ ต้องเข้าสู่ระบบอีกครั้ง",wait:"กำลังดำเนินการ…"}
};
export default function AccountPanel({client,user,locale,refresh,Button,styles}){
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false),lock=useRef(false);
  const t=labels[locale];
  async function run(action){
    if(lock.current) return;
    lock.current=true;setBusy(true);setNotice("");
    try {
      if(action==="sync"){await refresh();return;}
      if(action==="leave"){
        const {error}=await client.auth.signOut({scope:"local"});if(error) throw error;
        return;
      }
      const credentials={email:email.trim(),password};
      const result=action==="enter" ? await client.auth.signInWithPassword(credentials) : await client.auth.signUp(credentials);
      if(result.error) throw result.error;
      setPassword("");
      if(action==="join" && !result.data.session) setNotice("verify");
    }catch{setNotice("error");}finally{lock.current=false;setBusy(false);}
  }
  return <View style={styles.panel}><Text style={styles.h2}>{t.heading}</Text>
    <Text>{user ? user.email : t.guest}</Text>
    {!user && <>
      <TextInput style={styles.input} accessibilityLabel={t.email} placeholder={t.email} autoCapitalize="none" keyboardType="email-address" autoComplete="email" value={email} onChangeText={setEmail}/>
      <TextInput style={styles.input} accessibilityLabel={t.password} placeholder={t.password} autoCapitalize="none" secureTextEntry value={password} onChangeText={setPassword}/>
      <Text style={styles.meta}>{t.session}</Text></>}
    {(user?["sync","leave"]:["enter","join"]).map(action=><Button key={action} label={t[action]} disabled={busy || (!user && (!email.trim() || !password))} onPress={()=>run(action)}/>)}
    {(busy || notice) && <Text accessibilityLiveRegion="polite">{busy?t.wait:t[notice]}</Text>}
  </View>;
}
