export function jadePuzzle(date){
  const seal=100+Math.floor(Date.parse(date+"T00:00:00Z")/86400000)%899;
  let answer=seal;
  const steps=[seal];
  while(answer>9 && answer!==11 && answer!==22){
    answer=String(answer).split("").reduce((total,digit)=>total+Number(digit),0);
    steps.push(answer);
  }
  const other=answer===9?8:answer%9+1;
  const choices=[answer,other,other===7?6:other===6?5:7];
  if(choices[2]===answer)choices[2]=10;
  const pivot=seal%3;
  return {seal,answer,steps,choices:choices.slice(pivot).concat(choices.slice(0,pivot))};
}
