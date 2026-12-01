import {createClient} from "@supabase/supabase-js";
import {catalogRelease,projectUrl,publishableKey} from "./staging.mjs";

export function createAccountClient(){
  return createClient(projectUrl,publishableKey,{auth:{
    persistSession:false, detectSessionInUrl:false, autoRefreshToken:true
  }});
}

export async function readProgress(client){
  const {data,error}=await client.rpc("sorathai_progress");
  if(error) throw error;
  if(!Number.isSafeInteger(data?.lessonXp) || data.lessonXp<0 ||
    !Array.isArray(data.completedLessons) || !data.completedLessons.every(id=>typeof id==="string"))
    throw Error("Invalid progress snapshot");
  return data;
}

export async function submitAnswer(client,lesson,choice){
  const {error}=await client.rpc("sorathai_answer",{release:catalogRelease,lesson,choice});
  if(error) throw error;
  return readProgress(client);
}
