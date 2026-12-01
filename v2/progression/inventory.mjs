import {lessons,available,complete} from "../content/atlas.mjs";
import {awardFor,levelForXP} from "./progression.mjs";
// Scenario assumptions only. Count solely activities wired to rewards in the mobile slice.
const scenarios = [["casual",7,1],["regular",3,1],["dedicated",1,1],["hardcore",1,3]];
for (const [user,interval,perVisit] of scenarios) {
  let done=[],xp=0,finishedDay;
  for(let day=1;day<=365;day++) {
    if ((day-1)%interval===0) for(let slot=0;slot<perVisit;slot++) {
      const lesson=lessons.find(l=>!done.includes(l.id) && available(l,done));
      if (!lesson) break;
      done=complete(lesson.id,lesson.correct,done);
      xp+=awardFor({kind:"lesson_first",subject:lesson.id}).xp;
      if(done.length===lessons.length) finishedDay=day;
    }
    if ([7,30,365].includes(day)) console.log({user,day,earned:xp,level:levelForXP(xp),finishedDay});
  }
}
