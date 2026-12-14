/* Content Studio v1: structured, local drafts. No repository writes or HTML execution. */
const arr=x=>Array.isArray(x)?x:[];
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const str=x=>typeof x==="string"&&x.trim().length>0;
const clone=x=>JSON.parse(JSON.stringify(x));
const refList=x=>Array.isArray(x)?x:x==null?[]:[x];
const TYPES=["mc","zahl","luecke","zuordnen","reihenfolge","offen"];
const BLOCKS=["p","h","merke","achtung","formel","liste","schritte","tabelle","beispiel","bild","svg","spalten"];
const TEXT_BLOCKS=["p","h","merke","achtung","formel"];
export const SECTIONS=[["lernziele","Lernziele"],["lernen","Lernkapitel"],["karten","Lernkarten"],["uebungen","Übungen"],["pruefungen","Probeprüfungen"]];
export function nextId(list,prefix){
 let n=1;while(list.some(x=>String(x.id)===prefix+n))n++;
 return prefix+n;
}
export function validateDraft(draft,baseline={}){
 const errors=[],warnings=[],err=(path,message)=>errors.push(path+": "+message);
 if(!obj(draft))return {errors:["Lernpaket muss ein Objekt sein."],warnings};
 for(const [key] of SECTIONS)if(!Array.isArray(draft[key]))err(key,"Liste erforderlich");
 const goals=arr(draft.lernziele),goalIds=new Set(goals.map(g=>g?.id));
 const references=(path,values)=>{for(const id of refList(values))if(!goalIds.has(id))err(path,"Unbekanntes Lernziel "+String(id));};
 const checkIds=(key,list,required=true)=>{
  const seen=new Set();
  list.forEach((x,i)=>{const p=key+"/"+(i+1);if(!obj(x)){err(p,"Objekt erforderlich");return;}
   if(required&&!str(x.id))err(p,"ID fehlt");
   if(x.id!=null){if(seen.has(x.id))err(p,"Doppelte ID "+x.id);seen.add(x.id);}
  });
 };
 for(const [k] of SECTIONS){
  const list=arr(draft[k]),old=arr(baseline[k]);checkIds(k,list,k!=="karten");
  if(list.length<old.length)err(k,"Vorhandene Einträge dürfen im Studio nicht entfernt werden.");
  old.forEach((x,i)=>{if(!list[i]||list[i].id!==x.id)err(k+"/"+(i+1),"Bestehende IDs und Reihenfolge müssen erhalten bleiben.");});
 }
 goals.forEach((g,i)=>{if(!obj(g))return;if(!str(g.text))err("Lernziel "+(i+1),"Lernzieltext fehlt");if(!str(g.antwort))err("Lernziel "+(i+1),"Antwort fehlt");});
 const block=(b,p)=>{
  if(!obj(b)||!BLOCKS.includes(b.t)){err(p,"Unbekannter Lernblock");return;}
  if(TEXT_BLOCKS.includes(b.t)&&!str(b.text))err(p,"Text fehlt");
  if(["liste","schritte"].includes(b.t)&&(!Array.isArray(b.items)||!b.items.length))err(p,"Einträge fehlen");
  if(["tabelle","beispiel"].includes(b.t)&&!Array.isArray(b.zeilen))err(p,"Zeilen fehlen");
  if(b.t==="bild"&&!str(b.src))err(p,"Bildpfad fehlt");
  if(b.t==="spalten")arr(b.spalten).forEach((c,i)=>arr(c).forEach((x,j)=>block(x,p+"/"+i+"/"+j)));
 };
 arr(draft.lernen).forEach((k,i)=>{if(!obj(k))return;const p="Kapitel "+(i+1);if(!str(k.titel))err(p,"Titel fehlt");references(p,k.lernziele);if(!Array.isArray(k.bloecke))err(p,"Lernblöcke fehlen");else k.bloecke.forEach((b,j)=>block(b,p+"/"+(j+1)));});
 const cardIds=new Set(goals.filter(g=>g?.karte!==false).map(g=>"lz-"+g.id));
 arr(draft.karten).forEach((k,i)=>{if(!obj(k))return;const p="Lernkarte "+(i+1),id=k.id??"k"+i;if(cardIds.has(id))err(p,"Doppelte effektive Karten-ID "+id);cardIds.add(id);if(!str(k.vorne)||!str(k.hinten))err(p,"Frage und Antwort erforderlich");references(p,k.lernziel);});
 const task=(a,p)=>{
  if(!obj(a)||!TYPES.includes(a.typ)){err(p,"Unbekannter Aufgabentyp");return;}
  if(!str(a.frage))err(p,"Frage fehlt");references(p,a.lernziel);
  if(a.typ==="mc"){const opts=arr(a.optionen),right=refList(a.richtig);if(opts.length<2||opts.some(x=>!str(x))||!right.length||new Set(right).size!==right.length||right.some(i=>!Number.isInteger(i)||i<0||i>=opts.length))err(p,"Antwortoptionen oder Lösungsindizes ungültig");}
  if(a.typ==="zahl"&&(!Number.isFinite(a.antwort)||(a.toleranz!=null&&(!Number.isFinite(a.toleranz)||a.toleranz<0))))err(p,"Zahl oder Toleranz ungültig");
  if(a.typ==="luecke"){const holes=[...String(a.text??"").matchAll(/\{\{(\d+)\}\}/g)].map(m=>Number(m[1]));if(!holes.length||holes.length!==arr(a.luecken).length||holes.some(i=>i<0||i>=a.luecken.length)||arr(a.luecken).some(x=>!Array.isArray(x)||!x.length))err(p,"Lückentext oder Lösungen ungültig");}
  if(a.typ==="zuordnen"&&arr(a.paare).length<2)err(p,"Mindestens zwei Paare erforderlich");
  if(a.typ==="reihenfolge"&&arr(a.items).length<2)err(p,"Mindestens zwei Elemente erforderlich");
  if(a.typ==="offen"&&!a.musterloesung)err(p,"Musterlösung fehlt");
 };
 arr(draft.uebungen).forEach((a,i)=>task(a,"Übung "+(i+1)));
 arr(draft.pruefungen).forEach((e,i)=>{if(!obj(e))return;const p="Prüfung "+(i+1);if(!str(e.titel)||!Number.isFinite(e.richtzeit)||e.richtzeit<=0)err(p,"Titel und positive Richtzeit erforderlich");checkIds(p,arr(e.aufgaben));arr(e.aufgaben).forEach((a,j)=>task(a,p+"/"+(j+1)));});
 if(draft.aktiv?.typ==="pythagoras")for(const id of goalIds)if(!draft.aktiv.zielRouten?.[id])err("Simulator","Zuordnung zu Lernziel "+id+" fehlt");
 for(const [k] of SECTIONS)arr(baseline[k]).forEach((x,i)=>{if(JSON.stringify(x)!==JSON.stringify(arr(draft[k])[i]))warnings.push(k+"/"+(x.id??i+1)+": Bestehender Inhalt verändert; fachlich prüfen und bei veränderter Aufgabenlösung ggf. neue ID / Fortschrittsmigration vorsehen.");});
 warnings.push("Browserprüfung ersetzt weder fachliche Freigabe noch Repository-CI (Dateien, Medien, Spezialmodule und Curriculum-Zuordnungen).");
 return {errors,warnings};
}
export function appendEntry(draft,section,type="zahl"){
 const list=draft[section]??(draft[section]=[]),goal=draft.lernziele?.[0]?.id;
 let x;
 if(section==="lernziele"){if(draft.aktiv?.typ==="pythagoras")return null;x={id:nextId(list,"studio-lz-"),text:"",antwort:""};}
 else if(section==="lernen")x={id:nextId(list,"studio-kapitel-"),titel:"",lernziele:goal?[goal]:[],bloecke:[{t:"p",text:""}]};
 else if(section==="karten")x={id:nextId(list,"studio-karte-"),vorne:"",hinten:""};
 else if(section==="uebungen"){x={id:nextId(list,"studio-aufgabe-"),typ:type==="mc"?"mc":"zahl",frage:"",...(goal?{lernziel:goal}:{}),...(type==="mc"?{optionen:["",""],richtig:0}:{antwort:0,toleranz:0}),erklaerung:""};}
 else return null;
 list.push(x);return list.length-1;
}
export function updateFields(entry,section,fields){
 const x=clone(entry),f=fields;
 if(section==="lernziele"){x.text=f.text;x.antwort=f.antwort;if(f.kurz||"kurz" in x)x.kurz=f.kurz;}
 if(section==="karten"){x.vorne=f.vorne;x.hinten=f.hinten;}
 if(section==="lernen"){x.titel=f.titel;x.intro=f.intro;x.lernziele=f.goals;for(const [i,v] of Object.entries(f.blocks||{}))if(TEXT_BLOCKS.includes(x.bloecke[i]?.t))x.bloecke[i].text=v;}
 if(section==="uebungen"){x.frage=f.frage;x.erklaerung=f.erklaerung;if(f.goals.length||"lernziel" in x)x.lernziel=f.goals.length===1?f.goals[0]:f.goals;if(x.typ==="zahl"){x.antwort=Number(f.antwort);x.toleranz=Number(f.toleranz);}if(x.typ==="mc"){x.optionen=f.optionen.split("\n");const right=f.richtig.split(",").map(s=>s.trim()).filter(Boolean).map(Number);x.richtig=right.length===1?right[0]:right;}}
 if(section==="pruefungen"){x.titel=f.titel;x.richtzeit=Number(f.richtzeit);x.hinweis=f.hinweis;}
 return x;
}
const STORE="contentStudio:v1:";
export async function renderStudio(root,{esc,store,topics,preselect,stillHere}){
 document.title="Content Studio · Lernen";
 const meta=topics.filter(t=>t.status!=="geplant"&&t.datei);
 let selected=meta.find(t=>t.id===preselect)||meta[0],draft=null,baseline=null,section="lernziele",position=0,dirty=false,loadToken=0;
 const $=s=>root.querySelector(s);
 root.innerHTML='<a class="back" href="#/curriculum">‹ Curriculum</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Redaktion</p><h1>Content Studio</h1><p class="hero-banner__lead">Lernpakete bearbeiten, prüfen und als Entwurf exportieren.</p></div></header><section class="card cs-intro"><p>Entwürfe bleiben lokal im aktiven Lernprofil. Keine automatische Veröffentlichung. Bestehende IDs, Medien, Spezialmodule und nicht bearbeitete Felder bleiben erhalten. Fachliche Prüfung und GitHub-CI sind vor der Übernahme erforderlich.</p><label>Lernpaket <select id="cs-topic">'+meta.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?.id?"selected":"")+'>'+esc(t.titel)+' · '+esc(t.klasse?t.klasse+". Klasse":t.bildungsweg||"")+'</option>').join("")+'</select></label><p id="cs-path" class="muted small"></p><p><a class="link" id="cs-designer" href="#/designer">Lernpfad gestalten</a></p><p id="cs-status" role="status"></p></section><div id="cs-editor"></div><div id="cs-validation"></div>';
 const status=t=>{$("#cs-status").textContent=t;};
 const persist=()=>store.set(STORE+selected.datei,{data:draft,base:baseline});
 const guard=()=>!dirty||confirm("Nicht gespeicherte Änderungen verwerfen?");
 const formLabel=(label,name,value,area=true,extra="")=>'<label>'+esc(label)+(area?'<textarea name="'+name+'" rows="3" '+extra+'>'+esc(value??"")+'</textarea>':'<input name="'+name+'" value="'+esc(value??"")+'" '+extra+'>')+'</label>';
 const goalSelect=values=>'<fieldset><legend>Lernzielbezug</legend><div class="cs-goals">'+arr(draft.lernziele).map(g=>'<label><input type="checkbox" name="goals" value="'+esc(g.id)+'" '+(refList(values).includes(g.id)?"checked":"")+'> '+esc(g.kurz||g.text||g.id)+'</label>').join("")+'</div></fieldset>';
 const fieldHTML=(x)=>{
  if(section==="lernziele")return formLabel("Kurzbezeichnung","kurz",x.kurz,false)+formLabel("Lernziel","text",x.text,true,"required")+formLabel("Erklärung / Antwort","antwort",x.antwort,true,"required");
  if(section==="karten")return formLabel("Vorderseite","vorne",x.vorne,true,"required")+formLabel("Rückseite","hinten",x.hinten,true,"required");
  if(section==="lernen")return formLabel("Kapiteltitel","titel",x.titel,false,"required")+formLabel("Einleitung","intro",x.intro)+goalSelect(x.lernziele)+arr(x.bloecke).map((b,i)=>TEXT_BLOCKS.includes(b.t)?formLabel("Block "+(i+1)+" · "+b.t,"block:"+i,b.text,true,"required"):'<p class="muted small">Block '+(i+1)+' · '+esc(b.t)+' (unverändert)</p>').join("")+'<button class="btn btn--ghost" type="button" id="cs-add-block">Textblock hinzufügen</button>';
  if(section==="uebungen")return formLabel("Frage","frage",x.frage,true,"required")+goalSelect(x.lernziel)+(x.typ==="zahl"?formLabel("Zahlenlösung","antwort",x.antwort,false,'type="number" step="any" required')+formLabel("Toleranz","toleranz",x.toleranz??0.05,false,'type="number" step="any" min="0" required'):x.typ==="mc"?formLabel("Antwortoptionen (eine pro Zeile)","optionen",arr(x.optionen).join("\n"),true,"required")+formLabel("Richtige Indizes (0 = erste Option; Komma für mehrere)","richtig",refList(x.richtig).join(","),false,"required"):'<p class="muted small">Lösung dieses Aufgabentyps bleibt unverändert.</p>')+formLabel("Erklärung","erklaerung",x.erklaerung);
  return formLabel("Prüfungstitel","titel",x.titel,false,"required")+formLabel("Richtzeit (Min.)","richtzeit",x.richtzeit,false,'type="number" min="1" required')+formLabel("Hinweise","hinweis",x.hinweis)+'<p class="muted small">'+arr(x.aufgaben).length+' Prüfungsaufgaben bleiben unverändert.</p>';
 };
 const validate=()=>{
  const v=validateDraft(draft,baseline);
  $("#cs-validation").innerHTML='<section class="card cs-intro"><h2>Entwurf prüfen und exportieren</h2><p><strong>'+v.errors.length+' Fehler · '+v.warnings.length+' Hinweise</strong></p>'+(v.errors.length?'<ul>'+v.errors.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul>':'<p>Strukturprüfung bestanden. Keine fachliche Freigabe.</p>')+'<details><summary>Hinweise ansehen</summary><ul>'+v.warnings.map(w=>'<li>'+esc(w)+'</li>').join("")+'</ul></details><div class="row"><button class="btn" id="cs-export" '+(v.errors.length?"disabled":"")+'>JSON exportieren</button><button class="btn btn--ghost" id="cs-reset">Entwurf zurücksetzen</button></div><p class="muted small">Zieldatei: content/'+esc(selected.datei)+'. Bei neuen Einträgen muss der Index mit tools/validate.py --fix aktualisiert werden. Prüfe Änderungen im Git-Diff und starte CI.</p></section>';
  $("#cs-export").addEventListener("click",()=>{if(dirty){status("Speichere zuerst den Eintrag.");return;}if(validateDraft(draft,baseline).errors.length)return;const blob=new Blob([JSON.stringify(draft,null,2)+"\n"],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=selected.datei.split("/").at(-1);a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("JSON-Entwurf exportiert. Veröffentlichung erfolgt erst über GitHub.");});
  $("#cs-reset").addEventListener("click",()=>{if(!confirm("Lokalen Entwurf verwerfen und veröffentlichten Stand wieder laden?"))return;draft=clone(baseline);dirty=false;position=0;persist();draw();status("Entwurf zurückgesetzt.");});
 };
 const draw=()=>{
  if(!draft)return;const list=arr(draft[section]);position=Math.max(0,Math.min(position,list.length-1));const x=list[position];
  $("#cs-editor").innerHTML='<section class="card cs-intro"><div class="row cs-sections">'+SECTIONS.map(([id,t])=>'<button class="btn btn--ghost" data-section="'+id+'" aria-pressed="'+(section===id)+'">'+t+' ('+arr(draft[id]).length+')</button>').join("")+'</div><div class="cs-layout"><aside><label>Eintrag<select id="cs-entry" size="8">'+list.map((a,i)=>'<option value="'+i+'" '+(i===position?"selected":"")+'>'+esc((a.id||String(i+1))+" · "+String(a.kurz||a.titel||a.text||a.vorne||a.frage||"Neuer Eintrag").slice(0,80))+'</option>').join("")+'</select></label><div class="row">'+(section==="pruefungen"||section==="lernziele"&&draft.aktiv?.typ==="pythagoras"?"":'<button class="btn btn--ghost" id="cs-add">'+(section==="uebungen"?"Zahlenaufgabe hinzufügen":"Hinzufügen")+'</button>')+(section==="uebungen"?'<button class="btn btn--ghost" id="cs-add-mc">Multiple Choice hinzufügen</button>':'')+'</div></aside><div>'+(x?'<form id="cs-fields"><p class="eyebrow">ID: '+esc(x.id??"k"+position)+(x.typ?" · "+esc(x.typ):"")+'</p>'+fieldHTML(x)+'<button class="btn" type="submit">Eintrag speichern</button></form>':'<p>Keine Einträge vorhanden.</p>')+'</div></div></section>';
  root.querySelectorAll("[data-section]").forEach(b=>b.addEventListener("click",()=>{if(!guard())return;dirty=false;section=b.dataset.section;position=0;draw();}));
  $("#cs-entry").addEventListener("change",e=>{if(!guard()){e.target.value=String(position);return;}dirty=false;position=Number(e.target.value);draw();});
  const add=type=>{if(!guard())return;const i=appendEntry(draft,section,type);if(i!==null){dirty=false;position=i;persist();draw();status("Neuer Eintrag im Entwurf. Bitte ausfüllen und speichern.");}};
  $("#cs-add")?.addEventListener("click",()=>add("zahl"));$("#cs-add-mc")?.addEventListener("click",()=>add("mc"));
  const form=$("#cs-fields");
  const saveForm=()=>{const f=Object.fromEntries(new FormData(form)),goals=[...form.querySelectorAll('input[name="goals"]:checked')].map(e=>e.value),blocks=Object.fromEntries(Object.entries(f).filter(([k])=>k.startsWith("block:")).map(([k,v])=>[k.slice(6),v]));draft[section][position]=updateFields(x,section,{...f,goals,blocks});dirty=false;persist();};
  form?.addEventListener("input",()=>{dirty=true;status("Ungespeicherte Änderungen im Eintrag.");});
  form?.addEventListener("submit",e=>{e.preventDefault();saveForm();draw();status("Eintrag lokal gespeichert.");});
  $("#cs-add-block")?.addEventListener("click",()=>{if(!form.reportValidity())return;saveForm();draft[section][position].bloecke.push({t:"p",text:""});persist();draw();});
  validate();
 };
 const load=async()=>{
  const token=++loadToken;$("#cs-editor").textContent="Lernpaket wird geladen …";$("#cs-validation").textContent="";draft=null;dirty=false;position=0;
  if(!selected){status("Keine fertigen Lernpakete vorhanden.");return;}
  $("#cs-path").textContent="content/"+selected.datei;$("#cs-designer").href="#/designer/"+encodeURIComponent(selected.id);
  try{const res=await fetch("content/"+selected.datei,{cache:"no-cache"});if(!res.ok)throw Error("Datei nicht verfügbar");const raw=await res.json();if(!stillHere()||token!==loadToken)return;
   baseline=clone(raw);for(const [k] of SECTIONS)baseline[k]??=[];
   const old=store.get(STORE+selected.datei,null);
   if(old&&JSON.stringify(old.base)!==JSON.stringify(baseline)){status("Der veröffentlichte Stand wurde seit dem Entwurf geändert. Alter Entwurf bleibt lokal gespeichert; zur Vermeidung von Überschreibungen ist er hier gesperrt.");$("#cs-editor").innerHTML='<button class="btn btn--ghost" id="cs-stale-download">Alten Entwurf separat sichern</button> <button class="btn" id="cs-stale-reset">Neuen Entwurf starten</button>';$("#cs-stale-download").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(old.data,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="alter-entwurf-"+selected.datei.split("/").at(-1);a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};$("#cs-stale-reset").onclick=()=>{if(confirm("Alten Entwurf ersetzen?")){draft=clone(baseline);persist();draw();status("Neuer Entwurf gestartet.");}};return;}
   draft=old?clone(old.data):clone(baseline);status(old?"Lokaler Entwurf geladen.":"Veröffentlichter Stand geladen.");draw();
  }catch(e){if(stillHere()&&token===loadToken){status("Lernpaket konnte nicht geladen werden: "+e.message);$("#cs-editor").textContent="";}}
 };
 $("#cs-topic").addEventListener("change",e=>{if(!guard()){e.target.value=selected.id;return;}selected=meta.find(t=>t.id===e.target.value);load();});
 await load();
}
