/* Local profile backup: authenticated encryption, no server. Restore only as a new profile. */
import {READING_KEY,validReading} from "./reading-model.js?v=1";

const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const text=x=>typeof x==="string";
const mapOf=(x,fn)=>object(x)&&Object.values(x).every(fn);
const validStamp=x=>finite(x)&&x>=0&&x<=8640000000000000;
const validReview=r=>object(r)&&["correct","wrong","assisted","self"].includes(r.outcome??r.last)&&Number.isInteger(r.streak)&&r.streak>=0&&r.streak<=4&&validStamp(r.due)&&validStamp(r.t);
const validAttempt=r=>object(r)&&typeof r.ok==="boolean"&&validStamp(r.t)&&(r.review===undefined||validReview(r.review)&&Array.isArray(r.review.history)&&r.review.history.length<=12&&r.review.history.every(h=>object(h)&&validStamp(h.t)&&["correct","wrong","assisted","self"].includes(h.outcome)));
const validProgress=p=>object(p)&&mapOf(p.aufgaben,validAttempt)&&mapOf(p.karten,x=>Number.isInteger(x)&&x>=0&&x<=3)&&mapOf(p.pruefungen,rs=>Array.isArray(rs)&&rs.every(r=>object(r)&&validStamp(r.id)&&finite(r.punkte)&&finite(r.max)&&finite(r.note)&&finite(r.min)));
export function backupKey(k){
 return ["profile","mathTricks","examPlanner:v1","uebenModus","homeFilter","missions:v1","games:v1",READING_KEY].includes(k)||/^(p:|migration:topic:|lp:(marks|custom|mode):|training:v1:)[a-zA-Z0-9_.:-]+$/.test(k);
}
function safeTree(x,depth=0){
 if(depth>35)return false;
 if(x===null||typeof x==="boolean"||text(x)||finite(x))return true;
 if(Array.isArray(x))return x.every(v=>safeTree(v,depth+1));
 return object(x)&&Object.keys(x).every(k=>!["__proto__","prototype","constructor"].includes(k)&&safeTree(x[k],depth+1));
}
const validEducation=p=>p===null||object(p)&&((p.bildungsweg===undefined||p.bildungsweg==="volksschule")?Number.isInteger(p.klasse)&&p.klasse>=1&&p.klasse<=9:["bm","kanti"].includes(p.bildungsweg)&&(p.jahr==null||Number.isInteger(p.jahr)&&p.jahr>=1&&p.jahr<=4))&&["stufe","ausrichtung","modell","schwerpunkt"].every(k=>p[k]==null||text(p[k]));
const validPlan=p=>object(p)&&Number.isInteger(p.budget)&&p.budget>=5&&p.budget<=120&&mapOf(p.spent,x=>finite(x)&&x>=0)&&Array.isArray(p.exams)&&p.exams.length<=50&&p.exams.every(e=>object(e)&&text(e.id)&&text(e.topic)&&text(e.title)&&e.title.length<=100&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&!Number.isNaN(Date.parse(e.date))&&Array.isArray(e.goals)&&e.goals.every(text)&&validStamp(e.created)&&mapOf(e.done??{},x=>typeof x==="boolean"));
const validTraining=p=>object(p)&&Number.isInteger(p.level)&&p.level>=0&&p.level<=2&&mapOf(p.review,validReview)&&Array.isArray(p.history)&&p.history.length<=300&&p.history.every(h=>object(h)&&validStamp(h.t)&&text(h.skill)&&["correct","wrong","assisted"].includes(h.outcome))&&Array.isArray(p.sessions)&&p.sessions.length<=60&&p.sessions.every(s=>object(s)&&validStamp(s.t)&&text(s.mode)&&finite(s.answered)&&finite(s.correct)&&finite(s.assisted));
export function validateBackup(payload){
 if(!object(payload)||payload.version!==1||payload.kind!=="learn-profile"||!text(payload.name)||!payload.name.trim()||payload.name.length>40||!validStamp(payload.created)||!object(payload.data)||!safeTree(payload))throw Error("Ungültiges oder nicht unterstütztes Profilformat.");
 for(const [k,v] of Object.entries(payload.data)){
  if(!backupKey(k))throw Error("Nicht erlaubter Profilschlüssel: "+k);
  let ok=true;
  if(k==="profile")ok=validEducation(v);
  else if(k.startsWith("p:"))ok=validProgress(v);
  else if(k==="mathTricks"||k.startsWith("lp:marks:"))ok=mapOf(v,x=>typeof x==="boolean");
  else if(k.startsWith("migration:"))ok=typeof v==="boolean";
  else if(k.startsWith("lp:mode:"))ok=["auto","published","local"].includes(v);
  else if(k.startsWith("lp:custom:"))ok=object(v)&&v.version===1&&v.topic===k.slice(10)&&text(v.title)&&Array.isArray(v.stations)&&v.stations.every(s=>object(s)&&text(s.blockId)&&Array.isArray(s.requires)&&s.requires.every(text)&&finite(s.minutes)&&text(s.level)&&(s.taskIds===undefined||Array.isArray(s.taskIds)&&s.taskIds.every(text)));
  else if(k==="examPlanner:v1")ok=validPlan(v);
  else if(k===READING_KEY)ok=validReading(v);
  else if(k.startsWith("training:v1:"))ok=validTraining(v);
  else if(k==="games:v1")ok=Array.isArray(v)&&v.length<=100&&v.every(r=>object(r)&&validStamp(r.t)&&text(r.topic)&&r.topic.length<=150&&["match","memory","quiz","word","timeline","science","chemistry","space","plant","physics","geo"].includes(r.mode)&&Number.isInteger(r.total)&&r.total>=3&&(r.mode!=="science"||r.total===5&&r.topic==="prisma-atombau-periodensystem")&&(r.mode!=="geo"||r.total===5&&["geo-grundlagen","rzg-sonnensystem-erde-9","nmg-aarau"].includes(r.topic))&&(r.mode!=="physics"||r.total===5&&r.topic==="prisma-nervensystem-akustik-optik")&&(r.mode!=="plant"||r.total===5&&r.topic==="bio-wachstum-pflanzen")&&(r.mode!=="space"||r.total===5&&r.topic==="nmg-mission-weltraum")&&(r.mode!=="chemistry"||r.total===5&&r.topic==="prisma-chemische-reaktionen")&&r.total<=(["quiz","word"].includes(r.mode)?8:r.mode==="timeline"?6:["match","science","chemistry","space","plant","physics","geo"].includes(r.mode)?5:4)&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total&&Number.isSafeInteger(r.attempts)&&r.attempts>=r.total&&(["quiz","word"].includes(r.mode)?r.attempts===r.total:r.correct===r.total));
  else if(k==="missions:v1")ok=object(v)&&Object.keys(v).length===1&&[3,5,8].includes(v.target);
  else if(k==="uebenModus")ok=["alle","offen","mix"].includes(v);
  else if(k==="homeFilter")ok=object(v)&&["fach","stand","ansicht"].every(k=>text(v[k]))&&typeof v.geplant==="boolean";
  if(!ok)throw Error("Ungültige Profildaten: "+k);
 }
 return payload;
}
const ITER=310000,MAX=8*1024*1024,encoder=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true});
const encode=bytes=>{let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);};
const decode=s=>{if(!text(s)||s.length>MAX||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error("Ungültige Sicherungsdatei.");return Uint8Array.from(atob(s),c=>c.charCodeAt(0));};
async function key(password,salt){
 if(!text(password)||password.length<12||password.length>256)throw Error("Passwort muss 12–256 Zeichen haben.");
 const raw=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITER,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
const aad=encoder.encode("Learn profile backup v1");
export async function encryptBackup(payload,password){
 validateBackup(payload);
 const bytes=encoder.encode(JSON.stringify(payload));if(bytes.length>MAX/2)throw Error("Profil ist zu gross für dieses Sicherungsformat.");
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},await key(password,salt),bytes);
 return {format:"learn-encrypted-profile",version:1,kdf:"PBKDF2-SHA256",iterations:ITER,cipher:"AES-256-GCM",salt:encode(salt),iv:encode(iv),data:encode(new Uint8Array(cipher))};
}
export async function decryptBackup(envelope,password){
 if(!object(envelope)||envelope.format!=="learn-encrypted-profile"||envelope.version!==1||envelope.kdf!=="PBKDF2-SHA256"||envelope.iterations!==ITER||envelope.cipher!=="AES-256-GCM")throw Error("Nicht unterstütztes Sicherungsformat.");
 const salt=decode(envelope.salt),iv=decode(envelope.iv),bytes=decode(envelope.data);
 if(salt.length!==16||iv.length!==12||bytes.length<16)throw Error("Ungültige Sicherungsdatei.");
 let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad},await key(password,salt),bytes);}catch{throw Error("Entschlüsselung fehlgeschlagen: Passwort falsch oder Datei beschädigt.");}
 return validateBackup(JSON.parse(decoder.decode(plain)));
}
export function makeBackup(name,data,now=Date.now()){
 return validateBackup({kind:"learn-profile",version:1,name,created:now,data:Object.fromEntries(Object.entries(data).filter(([k])=>backupKey(k)))});
}
export function renderBackup(root,{esc,store,stillHere}){
 document.title="Profilsicherung · Lernen";
 root.innerHTML='<a class="back" href="#/eltern">‹ Elternübersicht</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Datensicherung</p><h1>Profile sichern und wiederherstellen</h1><p class="hero-banner__lead">Passwortgeschützte Sicherung direkt in diesem Browser.</p></div></header><section class="card fb-section"><h2>Profil exportieren</h2><p>Enthält Bildungsprofil, Übungsergebnisse, Karten, Prüfungen, Lernpläne, Wiederholungen und eigene Lernpfade. Redaktionelle Entwürfe, gemeinsame Einstellungen und andere Profile sind ausgeschlossen. Passwort separat sicher aufbewahren; es kann nicht zurückgesetzt werden.</p><form id="fb-export"><label>Lernprofil<select name="person">'+store.learners().map(p=>'<option value="'+esc(p.id)+'" '+(p.id===store.active()?"selected":"")+'>'+esc(p.name)+'</option>').join("")+'</select></label><label>Passwort (mindestens 12 Zeichen)<input type="password" name="password" minlength="12" maxlength="256" autocomplete="new-password" required></label><label>Passwort wiederholen<input type="password" name="repeat" minlength="12" maxlength="256" autocomplete="new-password" required></label><button class="btn" type="submit">Verschlüsselte Datei exportieren</button></form></section><section class="card fb-section"><h2>Profil importieren</h2><p>Die Datei wird lokal entschlüsselt und geprüft. Ein neues Lernprofil wird erstellt; vorhandene Profile werden nicht überschrieben. Keine Synchronisation.</p><form id="fb-import"><label>Sicherungsdatei<input type="file" name="file" accept=".json,application/json" required></label><label>Passwort<input type="password" name="password" minlength="12" maxlength="256" autocomplete="off" required></label><button class="btn" type="submit">Sicherung prüfen und importieren</button></form></section><p id="fb-status" role="status"></p>';
 const status=s=>{const e=root.querySelector("#fb-status");if(stillHere()&&e)e.textContent=s;};
 const run=async(form,work)=>{const b=form.querySelector("button");b.disabled=true;status("Sicherung wird verarbeitet …");try{await work(new FormData(form));}catch(e){status(e.message);}finally{b.disabled=false;}};
 root.querySelector("#fb-export").addEventListener("submit",e=>{e.preventDefault();const form=e.currentTarget;run(form,async f=>{
  if(f.get("password")!==f.get("repeat"))throw Error("Passwörter stimmen nicht überein.");
  const person=store.learners().find(p=>p.id===f.get("person"));if(!person)throw Error("Profil fehlt.");
  const envelope=await encryptBackup(makeBackup(person.name,store.snapshot(person.id)),f.get("password"));
  if(!stillHere())return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(envelope)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="learn-profil-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Verschlüsselte Sicherungsdatei erstellt.");form.reset();
 });});
 root.querySelector("#fb-import").addEventListener("submit",e=>{e.preventDefault();const form=e.currentTarget;run(form,async f=>{
  const file=f.get("file");if(!file||file.size>MAX)throw Error("Datei fehlt oder ist zu gross.");
  const payload=await decryptBackup(JSON.parse(await file.text()),f.get("password"));
  if(!stillHere())return;
  if(!confirm("Profil «"+payload.name+"» als neues Lernprofil importieren?")){status("Import abgebrochen.");return;}
  const id=store.restoreNew(payload.name,payload.data,backupKey);if(!id)throw Error("Import nicht gespeichert. Prüfe freien Browserspeicher und Profilanzahl.");
  form.reset();status("Neues Profil importiert. Bestehende Profile unverändert.");location.hash="#/eltern";location.reload();
 });});
}
