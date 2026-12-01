function threshold(level){if(!Number.isInteger(level)||level<1||level>100)throw Error("invalid level");const n=level-1;return 40*n+4*n*(n-1)}

function levelForXP(xp){if(!Number.isSafeInteger(xp)||xp<0)throw Error("invalid xp");let l=1;while(l<100&&xp>=threshold(l+1))l++;return l}

function awardFor(event){const rules={daily_reading:10,daily_tarot:15,daily_quest:20,daily_reflection:15,lesson_first:25,challenge_first:50,chapter_first:100,weekly_quest:150};if(!event||!Object.hasOwn(rules,event.kind)||typeof event.subject!=="string"||!/^[a-z0-9][a-z0-9._-]{0,95}$/.test(event.subject))throw Error("invalid event");const daily=event.kind.startsWith("daily_"),weekly=event.kind==="weekly_quest";if(daily||weekly){if(typeof event.period!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(event.period))throw Error("invalid period");const d=new Date(event.period+"T00:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==event.period)throw Error("invalid date");if(weekly&&d.getUTCDay()!==1)throw Error("week must start Monday");}else if(event.period!==undefined)throw Error("unexpected period");return {key:[event.kind,daily||weekly?event.period:event.subject].join(":"),xp:rules[event.kind]}}

function applyAward(state,event){if(!state||!Number.isSafeInteger(state.xp)||state.xp<0||!Array.isArray(state.keys))throw Error("invalid state");const a=awardFor(event);if(state.keys.includes(a.key))return {state,awarded:0};if(!Number.isSafeInteger(state.xp+a.xp))throw Error("xp overflow");return {state:{xp:state.xp+a.xp,keys:[...state.keys,a.key]},awarded:a.xp}}

export { threshold, levelForXP, awardFor, applyAward };
