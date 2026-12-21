/* Exact primary-school problems and original illustrations for the two thinking games. */
const between=(min,max,rng)=>min+Math.floor(rng()*(max-min+1));
const signOf=mode=>mode==="plus"?"+":"−";
export const expression=(a,b,mode)=>`${a} ${signOf(mode)} ${b}`;

export function bridgeProblem(level,index,rng){
 const mode=index%2?"minus":"plus",sign=mode==="plus"?1:-1;
 const base=level===2||level===1&&index%2?100:10;
 const pivot=base*between(base===100?2:3,base===100?9:level===0?29:90,rng);
 const gap=between(1,base-1,rng);
 const rest=between(level===2?18:1,level===0?19:level===1?48:89,rng);
 return {mode,base,pivot,gap,rest,a:pivot-sign*gap,b:gap+rest,answer:pivot+sign*rest};
}

export function balanceProblem(level,index,rng){
 const mode=index%2?"minus":"plus",sign=mode==="plus"?1:-1;
 const a=level===0?between(23,55,rng)*10:between(level===1?240:410,level===1?599:699,rng);
 const b=level===0?between(4,20,rng)*10:between(level===1?40:80,219,rng);
 const shift=(level===0?between(1,3,rng)*10:between(4,level===1?18:32,rng))*(rng()<.5?-1:1);
 const difference=((index+between(0,2,rng))%3-1)*(level===0?10:between(1,level===1?5:9,rng));
 const equalA=a+shift,rightA=equalA+difference,rightB=b-sign*shift;
 const left=a+sign*b,right=rightA+sign*rightB;
 return {a,b,mode,rightA,rightB,equalA,shift,difference,left,right,answer:Math.sign(left-right)+1};
}

export function bridgeChoices(answer,aim,rng=Math.random){
 const choices=[answer];
 for(const offset of aim==="gap"?[-1,1,2,-2,3]:[-10,10,-1,1]){
  const choice=answer+offset;
  if(choice>=0&&choice<=1000)choices.push(choice);
  if(choices.length===4)break;
 }
 for(let i=choices.length-1;i>0;i--){
  const j=between(0,i,rng);[choices[i],choices[j]]=[choices[j],choices[i]];
 }
 return choices;
}

const sky=(id,label,content)=>`<svg class="ri-scene ri-thinking-scene" viewBox="0 0 720 290" role="img" aria-label="${label}">
 <defs><linearGradient id="ri-${id}-sky" x2="0" y2="1"><stop stop-color="#f6fbf0"/><stop offset="1" stop-color="#dceee5"/></linearGradient>
 <linearGradient id="ri-${id}-river" x2="0" y2="1"><stop stop-color="#9ad9d1"/><stop offset="1" stop-color="#328d99"/></linearGradient></defs>
 <rect width="720" height="290" rx="16" fill="url(#ri-${id}-sky)"/>
 ${content}</svg>`;
const number=(x,y,label,fill="#214c4c",size=28)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${size}" font-weight="750" fill="${fill}">${label}</text>`;

export function bridgeScene(turn){
 const p=turn?.p??{a:197,pivot:200,answer:224,mode:"plus"};
 const direction=p.mode==="plus"?1:-1,positions=[360-252*direction,360,360+252*direction];
 const reached=turn?.complete?2:turn?.stage??0;
 const board=(i,colour)=>{
  const mid=(positions[i]+positions[i+1])/2;
  return `<g data-ri-span="${i}"><path d="M${mid-103} 147h206v22h-206Z" fill="${colour}" stroke="#765036" stroke-width="2"/>
   <path d="M${mid-103} 143h206v11h-206Z" fill="#f2c88d" stroke="#765036" stroke-width="2"/>
   <path d="M${mid-70} 144v9m33-9v9m33-9v9m33-9v9m33-9v9m33-9v9" stroke="#af8659" stroke-width="2"/></g>`;
 };
 const trail=[p.a,p.pivot,turn&&!turn.complete?"?":p.answer];
 return sky("bridge","Zahlenbrücke mit Start, runder Zahl und Ziel",`
  <path d="M0 190q85 -35 203 -12t194 -7q140 -30 323 -1V290H0Z" fill="url(#ri-bridge-river)"/>
  <path d="M0 160l125 -14 112 34 -65 48L0 238ZM720 144l-106 12-103 31 78 45 131 -14Z" fill="#8db37c" stroke="#689066" stroke-width="2"/>
  <path d="M180 241q48 7 90 0m153 1q80 6 111 -8M261 264q111 8 202 -6" fill="none" stroke="#e2f4ec" stroke-width="3" opacity=".72"/>
  <path d="M${positions[0]} 153H${positions[2]}" stroke="#675f48" stroke-width="3" stroke-dasharray="8 8" opacity=".75"/>
  <path d="M340 166l5 65h30l5 -65Z" fill="#778a79" stroke="#496557" stroke-width="2"/>
  ${reached>=1?board(0,"#b77c49"):""}${reached===2?board(1,"#b77c49"):""}
  ${positions.map((x,i)=>`<path d="M${x-30} 151l9 -17h44l10 17-8 16h-47Z" fill="#8eaa91" stroke="#5e816c" stroke-width="2"/><rect x="${x-43}" y="64" width="86" height="46" rx="10" fill="${i===1?"#ffe5a8":"#f9fbeb"}" stroke="#6f9881" stroke-width="2"/>${number(x,96,trail[i])}`).join("")}
  <g transform="translate(${positions[reached]} 130)" data-ri-bridge-stage="${reached}">
   <path d="M-14 6h28l8 10h-44Z" fill="#38655c" opacity=".35"/><rect x="-15" y="-14" width="30" height="21" rx="6" fill="#e29046" stroke="#885229" stroke-width="2"/><circle cx="-7" cy="8" r="4" fill="#314f53"/><circle cx="8" cy="8" r="4" fill="#314f53"/><path d="M-7 -10H8v8H-7Z" fill="#fff2c7"/>
  </g>`);
}

export function balanceScene(turn){
 const tilt=turn?.complete?(turn.p.answer-1)*-9:0;
 return sky("balance","Zahlenwaage mit linker und rechter Schale",`
  <path d="M0 238H720V290H0" fill="#b8d1b9"/>
  <ellipse cx="360" cy="248" rx="253" ry="20" fill="#638875" opacity=".2"/>
  <path d="M316 229l25 -103h38l25 103Z" fill="#558f80" stroke="#305f56" stroke-width="3"/>
  <rect x="280" y="224" width="160" height="23" rx="9" fill="#497c70" stroke="#305f56" stroke-width="3"/>
  <g transform="rotate(${tilt} 360 112)" style="--ri-tilt:${tilt}deg" data-ri-balance-tilt="${tilt}">
   <path d="M117 106H603v13H117Z" fill="#d9a260" stroke="#7c5035" stroke-width="3"/>
   <circle cx="360" cy="113" r="14" fill="#fff1c1" stroke="#7c5035" stroke-width="3"/>
   <path d="M144 118l-54 77m54 -77l54 77m378 -77l-54 77m54 -77l54 77" fill="none" stroke="#426b5c" stroke-width="3"/>
   <path d="M78 192h132q-33 49 -66 42t-66 -42ZM510 192h132q-33 49 -66 42t-66 -42Z" fill="#e3af6c" stroke="#8b5e41" stroke-width="3"/>
   <path d="M94 199h99m333 0h99" stroke="#f6d59e" stroke-width="3"/>
  </g>
  ${number(144,67,"Links","#345e52",23)}${number(576,67,"Rechts","#345e52",23)}
 `);
}
