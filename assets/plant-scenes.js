/* Original diagrams for the qualitative plant models. All labels and positions use SVG units. */
const ink="#25474b",blue="#136389",violet="#65518e",gold="#8c6118";
const colours={water:blue,co2:"#535986",air:violet,sugar:"#a05b25",light:gold};
const text=(x,y,label,{size=23,anchor="start",colour=ink}={})=>
 `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="650" fill="${colour}">${label}</text>`;
const badge=(x,y,width,label,colour=ink)=>
 `<rect x="${x}" y="${y}" width="${width}" height="40" rx="9" fill="#f8fcfc" stroke="#aec9c5" stroke-width="1.5"/>`+
 text(x+width/2,y+27,label,{size:22,anchor:"middle",colour});
const direction=(path,kind,{width=3.5,opacity=1,moving=false}={})=>
 `<path d="${path}" fill="none" stroke="${colours[kind]}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" marker-end="url(#plant-tip-${kind})"${moving?' class="plant-moving"':""}/>`;
const scene=(label,body,exposure="day")=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="${label}" data-plant-exposure="${exposure}">
 <defs>
  <linearGradient id="plant-back" x2="0" y2="1"><stop stop-color="#f7faf6"/><stop offset="1" stop-color="#e1efed"/></linearGradient>
  <linearGradient id="plant-night" x2="0" y2="1"><stop stop-color="#ccd7df"/><stop offset="1" stop-color="#e3edec"/></linearGradient>
  <linearGradient id="plant-leaf" x2="0" y2="1"><stop stop-color="#a9c978"/><stop offset=".57" stop-color="#62935b"/><stop offset="1" stop-color="#346746"/></linearGradient>
  <linearGradient id="plant-soil" x2="0" y2="1"><stop stop-color="#a98461"/><stop offset="1" stop-color="#775748"/></linearGradient>
  <linearGradient id="plant-glass" x2="0" y2="1"><stop stop-color="#effbfb"/><stop offset="1" stop-color="#adcac9"/></linearGradient>
  <linearGradient id="plant-liquid" x2="0" y2="1"><stop stop-color="#b5e4e6"/><stop offset="1" stop-color="#66b0c1"/></linearGradient>
  <linearGradient id="plant-beam" x2="0" y2="1"><stop stop-color="#ffed9e" stop-opacity=".85"/><stop offset="1" stop-color="#ffed9e" stop-opacity=".09"/></linearGradient>
  ${Object.entries(colours).map(([kind,colour])=>`<marker id="plant-tip-${kind}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5 0 10 2 5Z" fill="${colour}"/></marker>`).join("")}
 </defs>
 <rect width="640" height="360" rx="13" fill="url(#plant-${exposure==="night"?"night":"back"})"/>
 <g font-family="system-ui,sans-serif">${body}</g>
 </svg>`;

function leaf(x,y,angle,scale){
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
  <path d="M0 0C23 -22 46 -42 76 -34C88 -32 100 -26 112 -27C104 -15 92 1 73 10C52 20 25 14 0 0Z" fill="url(#plant-leaf)" stroke="#3c6d48" stroke-width="2"/>
  <path d="M0 0C33 -4 61 -18 105 -26M26 -7l11 -16m4 12l19 13m0 -20l16 -11m-7 8l18 9" stroke="#e2e8a6" stroke-width="1.4" fill="none" opacity=".76"/>
 </g>`;
}
function shoot(x,y,scale=1){
 return `<g transform="translate(${x} ${y}) scale(${scale})">
  <path d="M0 0C8 -30 -3 -102 2 -155" stroke="#476d47" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M0 -1C5 -33 -3 -106 1 -149" stroke="#a4bd6c" stroke-width="3.3" fill="none"/>
  ${leaf(0,-42,-166,.86)}
  ${leaf(2,-76,-26,1)}
  ${leaf(0,-116,-151,.61)}
  ${leaf(2,-143,-39,.48)}
 </g>`;
}
function rootPot(x,y,moisture,rootScale=1){
 const drops=[[12,29],[-46,20],[28,49],[-20,53],[45,14],[-32,38],[6,57],[37,32],[-10,20]];
 return `<g transform="translate(${x} ${y})">
  <ellipse cx="0" cy="74" rx="78" ry="12" fill="#64827b" opacity=".2"/>
  <path d="M-74 -6H74L59 68Q54 77 0 77T-59 68Z" fill="url(#plant-glass)" stroke="#698784" stroke-width="2"/>
  <path d="M-68 5H68L54 65Q51 71 0 71T-54 65Z" fill="url(#plant-soil)"/>
  <ellipse cx="0" cy="2" rx="69" ry="12" fill="#98724d" stroke="#7a6851" stroke-width="2"/>
  <path d="M-60 17L-51 61M61 17L51 61" stroke="#eef9f0" stroke-width="3" opacity=".45"/>
  <g transform="scale(${rootScale})">
   <path d="M0 2Q-4 35 -3 61m2 -48q-15 9 -36 18m34 -3q12 11 35 20m-34 -8q-11 4 -23 13m26 -37q17 2 39 11" stroke="#f0d5a0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
   <path d="M-12 18l-3 -7m-8 13l-10 -3m3 7l-1 9m44 -1l5 -9m1 13l12 -1m-12 -21l5 -6m4 11l11 -3m-51 27l-7 -4" stroke="#f0d5a0" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  </g>
  <g data-plant-moisture="${moisture}">${drops.slice(0,moisture*3).map(([dx,dy])=>`<ellipse cx="${dx}" cy="${dy}" rx="3.7" ry="2.9" fill="#96dcea" opacity=".82"/>`).join("")}</g>
 </g>`;
}

export function photoScene(state,rate){
 const lit=state.light>0,producing=rate>0;
 const description=producing?"Beleuchtete Pflanze. Im Blatt entsteht Glukose. Das Blatt gibt Sauerstoff aus der Fotosynthese ab.":
  "Pflanze im Versuch. Die Fotosynthese liefert in dieser Einstellung weder Glukose noch Sauerstoff.";
 return scene(description,`
  ${lit?`<path d="M153 64L201 64 403 232 163 232Z" fill="url(#plant-beam)" opacity="${.22+state.light*.25}" data-plant-light="on"/>`:""}
  <path d="M90 269V52Q90 37 105 37H164" fill="none" stroke="#698481" stroke-width="7" stroke-linecap="round"/>
  <path d="M149 41Q169 21 194 38L207 67H137Z" fill="#64857d" stroke="#36595b" stroke-width="2"/>
  <ellipse cx="172" cy="67" rx="34" ry="7" fill="${lit?"#ffe39a":"#839499"}" stroke="#42635f" stroke-width="2"/>
  <path d="M64 274q26 -12 54 0l-5 9H69Z" fill="#8aa39d"/>
  ${rootPot(280,260,state.water)}
  ${shoot(280,255,1.06)}
  ${state.water?direction("M280 293Q275 250 282 225L281 179","water",{width:2+state.water*.8,moving:true}):""}
  ${state.co2?direction("M123 170Q155 167 194 194","co2",{width:2+state.co2*.7}):""}
  ${producing?direction("M368 143Q420 114 460 115","air",{width:2+rate*.7,moving:true}):""}
  ${producing?`<path d="M454 203L346 163" fill="none" stroke="#a05b25" stroke-width="2" stroke-dasharray="4 4"/><circle cx="346" cy="163" r="${5+rate}" fill="#f8d38b" stroke="#8d5425" stroke-width="2" data-plant-sugar="${rate}"/>`:""}
  ${badge(20,93,141,lit?"Licht":"Licht aus",gold)}
  ${badge(25,149,91,"CO₂",colours.co2)}
  ${badge(131,286,79,"H₂O",blue)}
  ${badge(466,94,141,"Sauerstoff",violet)}
  ${badge(457,182,150,"Glukose",colours.sugar)}
  ${!producing?text(532,252,"Bildung pausiert",{size:17,anchor:"middle"}):""}
 `,lit?"day":"night");
}

export function osmosisScene(left,right,directionState,difference){
 const solute=(count,x)=>Array.from({length:count*4},(_,i)=>{
  const dx=(i%4)*39+(i%2)*4,dy=Math.floor(i/4)*29+(i%3)*3;
  return `<circle cx="${x+dx}" cy="${133+dy}" r="6" fill="#b7774b" stroke="#794926" stroke-width="1.3"/>`;
 }).join("");
 const arrowWidth=side=>directionState===side?3.4+difference*1.25:3;
 return scene("Zwei Kammern mit gleichem anfänglichem Wasserstand. Die Membran lässt Wasser durch und hält den gezeigten gelösten Stoff zurück.",`
  <ellipse cx="320" cy="284" rx="263" ry="16" fill="#64847c" opacity=".2"/>
  <rect x="61" y="79" width="518" height="199" rx="15" fill="url(#plant-glass)" stroke="#5e8584" stroke-width="2"/>
  <path d="M67 119H573V255Q573 272 559 272H81Q67 272 67 255Z" fill="url(#plant-liquid)" stroke="#68a9b4" stroke-width="1.8"/>
  <path d="M75 126H565" stroke="#e1fbfc" stroke-width="2.5"/>
  <path d="M320 77V274" stroke="#485d66" stroke-width="13" opacity=".85"/>
  <path d="M320 80V270" stroke="#d3ecec" stroke-width="4" stroke-dasharray="3 10"/>
  <g data-plant-solute="left">${solute(left,105)}</g>
  <g data-plant-solute="right">${solute(right,395)}</g>
  <g data-plant-osmosis="${directionState}">
   ${direction("M254 228H386","water",{width:arrowWidth("right"),moving:true})}
   ${direction("M386 251H254","water",{width:arrowWidth("left"),moving:true})}
  </g>
  ${badge(88,28,142,"Links")}${badge(410,28,142,"Rechts")}
  ${badge(249,28,142,"Membran")}
  <circle cx="164" cy="321" r="6.5" fill="#b7774b" stroke="#794926" stroke-width="1.2"/>
  ${text(179,328,"Gelöster Stoff",{size:21})}
  ${direction("M361 320H395","water")}
  ${text(409,328,"Wasser",{size:21})}
 `);
}

export function waterScene(state,transport){
 const opening=state.stomata*5;
 return scene("Wasser im Boden, Wurzelhaare, ein Xylemgefäss im Stängel und eine vergrösserte Spaltöffnung am Blatt.",`
  ${rootPot(270,249,state.soil)}
  ${shoot(270,244,1.03)}
  <path d="M269 277Q274 248 272 213Q272 177 270 142L335 107" stroke="#b7dde4" stroke-width="5" fill="none"/>
  <g data-plant-transport="${transport}">
   ${transport?
    direction("M214 278Q244 270 265 268","water",{width:1.9+transport*.6,moving:true})+
    direction("M270 273Q274 247 272 213Q272 177 270 142L335 107","water",{width:2+transport*.9,moving:true})+
    direction("M357 97Q369 76 384 63","water",{width:1.7+transport*.55,moving:true}):""}
  </g>
  <path d="M144 168H264M173 290L231 268M369 111L453 148" fill="none" stroke="#527e7e" stroke-width="1.8" stroke-dasharray="4 4"/>
  <circle cx="355" cy="105" r="13" fill="none" stroke="#345954" stroke-width="2"/>
  <circle cx="518" cy="153" r="71" fill="#eef6e0" stroke="#749892" stroke-width="3"/>
  <path d="M458 131Q480 111 478 92M465 189Q479 214 495 218M549 90Q568 109 581 119M561 186L579 197" stroke="#b0c49c" stroke-width="2" fill="none"/>
  <g data-plant-stomata="${opening}">
   ${opening?`<ellipse cx="518" cy="153" rx="${opening+3}" ry="26" fill="#285347"/>`:""}
   <path d="M518 114C${470-opening} 121 ${470-opening} 181 518 192C${503-opening} 172 ${503-opening} 134 518 114Z" fill="#79a866" stroke="#466b45" stroke-width="2"/>
   <path d="M518 114C${566+opening} 121 ${566+opening} 181 518 192C${533+opening} 172 ${533+opening} 134 518 114Z" fill="#79a866" stroke="#466b45" stroke-width="2"/>
   ${!opening?'<path d="M518 124V182" stroke="#446c48" stroke-width="2"/>':""}
  </g>
  ${badge(26,147,117,"Xylem",blue)}
  ${badge(23,270,169,"Wurzelhaare")}
  ${badge(399,28,211,"Wasserdampf",blue)}
  ${badge(418,237,194,"Spaltöffnung")}
 `);
}

export function growthScene(a,b){
 const sample=(x,id,points)=>`
  ${rootPot(x,256,0,.55+points/42*.45)}
  <g data-plant-sample="${id}" data-plant-points="${points}" data-plant-size="${.36+points/42*.76}">
   ${shoot(x,251,.36+points/42*.76)}
  </g>
  ${badge(x-83,24,166,"Pflanze "+id)}`;
 return scene("Pflanze A und Pflanze B im Vergleich. Die dargestellte Grösse entspricht den modellierten Zuwachspunkten.",`
  <path d="M320 32V318" stroke="#a2bcb7" stroke-width="2" stroke-dasharray="5 8"/>
  <path d="M65 334H575" stroke="#89a9a5" stroke-width="2"/>
  ${sample(168,"A",a)}${sample(472,"B",b)}
 `);
}

export function growthChart(a,b,days){
 const x=i=>72+i*37,y=points=>238-points*4.1;
 const curve=(series,colour,dash)=>`<polyline points="${series.map((v,i)=>x(i)+","+y(v)).join(" ")}" stroke="${colour}" stroke-width="4" stroke-dasharray="${dash}" fill="none"/>`;
 return scene("Zuwachspunkte von Pflanze A und Pflanze B nach Modelltagen.",`
  ${text(72,45,"Zuwachspunkte",{size:21})}
  ${[0,14,28,42].map(points=>`<path d="M72 ${y(points)}H590" fill="none" stroke="#a9bfba" stroke-width="1.5"/>`+text(61,y(points)+7,points,{size:18,anchor:"end"})).join("")}
  ${[0,7,14].map(day=>text(x(day),264,day,{size:18,anchor:"middle"})).join("")}
  ${text(590,288,"Modelltage",{size:19,anchor:"end"})}
  <path d="M72 61V238H590" fill="none" stroke="#5a7a78" stroke-width="2.3"/>
  ${curve(a.series,"#376d4f","")}${curve(b.series,blue,"9 7")}
  <circle cx="${x(days)}" cy="${y(a.points)}" r="6" fill="#376d4f"/>
  <circle cx="${x(days)}" cy="${y(b.points)}" r="4" fill="${blue}"/>
  <path d="M92 322H125" stroke="#376d4f" stroke-width="4"/>
  ${text(140,329,"Pflanze A",{size:19})}
  <path d="M336 322H371" stroke="${blue}" stroke-width="4" stroke-dasharray="9 7"/>
  ${text(382,329,"Pflanze B",{size:19})}
 `);
}
