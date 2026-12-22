/* Versioned syllable sequences keep timing comparisons tied to the same text and order. */
export const READING_KEY="lesen:v1";
export const READING_UNITS=[
 {id:"silben-v1",name:"Kurze Silben",items:["ma","le","so","mi","lo","sa","me","su","la","mo","se","li","sa","mu","le","so"],
  gaps:[
   ["Auf dem Teller liegt ein","Apfel",".",["Stuhl","Heft"]],
   ["Nachts siehst du den","Mond","am Himmel.",["Tisch","Ball"]],
   ["Zum Malen nehme ich einen","Stift",".",["Schuh","Löffel"]],
   ["Fische leben im","Wasser",".",["Schrank","Ranzen"]]
  ]},
 {id:"anlaute-v1",name:"Silben mit zwei oder drei Anfangsbuchstaben",items:["bra","pla","tri","schu","bre","gle","pro","fla","schi","blo","tra","klu","pre","scho","gru","ble"],
  gaps:[
   ["Zum Aufschliessen der Tür brauche ich einen","Schlüssel",".",["Apfel","Schal"]],
   ["Der Schnee ist so kalt, weil er aus","Eis","besteht.",["Holz","Sand"]],
   ["Mit der Schere kann ich Papier","schneiden",".",["giessen","trinken"]],
   ["Auf der Wiese blühen bunte","Blumen",".",["Bücher","Gläser"]]
  ]},
 {id:"woerter-v1",name:"Silben in Wörtern",items:["So|fa","Blu|me","La|ter|ne","Re|gen","Som|mer","Na|se","To|ma|te","Pa|pier","Schu|le","Me|lo|ne","Win|ter","Ta|fel"],
  gaps:[
   ["Mit einem","Regenschirm","bleibe ich im Regen trocken.",["Fussball","Bleistift"]],
   ["Die","Bibliothek","hat viele Bücher zum Ausleihen.",["Bäckerei","Bushaltestelle"]],
   ["Vor dem Zähneputzen kommt Zahnpasta auf die","Zahnbürste",".",["Treppe","Sonnenbrille"]],
   ["Auf der Landkarte suche ich den","Weg","zu unserem Ziel.",["Duft","Lärm"]]
  ]}
];

export function freshReading(){
 return {size:"normal",spacing:"normal",completed:{},ghosts:{}};
}
const maxTime=24*60*60*1000;
export function validMarks(marks,length){
 return Array.isArray(marks)&&marks.length===length&&Array.from(marks).every((n,i)=>
  Number.isSafeInteger(n)&&n>=0&&n<=maxTime&&(i===0||n>=marks[i-1]));
}
export function validReading(state){
 const object=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
 if(!object(state)||!["normal","large"].includes(state.size)||!["normal","wide"].includes(state.spacing)||
  !object(state.completed)||!object(state.ghosts))return false;
 return Object.entries(state.completed).every(([id,status])=>READING_UNITS.some(unit=>unit.id===id)&&
  object(status)&&Object.keys(status).every(key=>["syllables","listening"].includes(key)&&status[key]===true))&&
 Object.entries(state.ghosts).every(([id,marks])=>{
  const unit=READING_UNITS.find(item=>item.id===id);
  return !!unit&&validMarks(marks,unit.items.length);
 });
}
export function ghostProgress(marks,elapsed){
 const ahead=marks.findIndex(mark=>mark>elapsed);
 return ahead<0?marks.length:ahead;
}
export function formatReadingTime(ms){
 const tenths=Math.floor(ms/100);
 return Math.floor(tenths/600)+":"+String(Math.floor(tenths/10)%60).padStart(2,"0")+","+tenths%10;
}
export function startReadingClock(now=()=>performance.now()){
 let since=now(),stored=0;
 return {
  read:()=>Math.min(maxTime,stored+(since===null?0:Math.max(0,Math.round(now()-since)))),
  pause(){stored=this.read();since=null;},
  resume(){if(since===null)since=now();}
 };
}
export function readingChoices([,answer,,others],rng=Math.random){
 const options=[answer,...others];
 for(let i=options.length-1;i>0;i--){
  const j=Math.floor(rng()*(i+1));[options[i],options[j]]=[options[j],options[i]];
 }
 return options;
}
