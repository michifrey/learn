/* Learn 2.0 pilot: generated numerical tasks, local history, review schedule.
   No runtime AI. An assisted answer does not count as an independent success. */
const DAY=86400000;
export const LEVELS=["Start","Aufbau","Knobel"];
export const SKILLS={
  "mathe-tricks":[
    ["add","Zehner ergänzen",0],["times9","Mal 9",0],["divide5","Durch 5 teilen",0],
    ["times25","Mal 25",1],["percent","Prozentbausteine",1],["fraction","Bruchteile",1],
    ["times99","Mal 99",2],["square5","Quadrate mit Endziffer 5",2],["near100","Nahe bei 100",2]],
  "pythagoras":[
    ["hypotenuse","Hypotenuse",0],["cathetus","Kathete",0],["angle","Dreieckswinkel",0],
    ["ladder","Leiter und Wand",1],["rectangle","Rechteckdiagonale",1],["coords","Koordinaten",1],
    ["space","Raumdiagonale",2],["roof","Symmetrisches Dach",2],["pyramid","Pyramidenmantel",2]]
};
const int=(rng,min,max)=>min+Math.floor(rng()*(max-min+1));
const pick=(rng,x)=>x[int(rng,0,x.length-1)];
const round2=x=>Math.round(x*100)/100;
const fmt=x=>String(x).replace(".",",");
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[9,40,41],[20,21,29]];
export function generateTask(skill,rng=Math.random) {
  const n=(a,b)=>int(rng,a,b);
  const k=n(1,4), triple=pick(rng,triples), [a,b,c]=triple.map(x=>x*k);
  let q,answer,hint,explain,args;
  switch(skill){
    case "add": {const x=n(2,8)*10+n(6,9),y=n(5,9),d=10-x%10; args=[x,y];q=x+" + "+y;answer=x+y;hint="Fülle zuerst den Zehner auf: "+d+" fehlen.";explain=x+" + "+d+" + "+(y-d)+" = "+answer;break;}
    case "times9": {const x=n(3,30);args=[x];q=x+" × 9";answer=x*9;hint="Mal 10, dann einmal die Zahl abziehen.";explain=x*10+" − "+x+" = "+answer;break;}
    case "divide5": {const x=n(10,180);args=[x];q=x+" : 5";answer=x/5;hint="Verdoppeln und durch 10 teilen.";explain=x*2+" : 10 = "+fmt(answer);break;}
    case "times25": {const x=n(4,80);args=[x];q=x+" × 25";answer=x*25;hint="Mal 100 und durch 4 teilen.";explain=x*100+" : 4 = "+answer;break;}
    case "percent": {const p=pick(rng,[5,10,15,20,25,35,50,75]),x=n(2,25)*20;args=[p,x];q=p+" % von "+x;answer=x*p/100;hint="10 % sind ein Zehntel, 5 % die Hälfte davon. Alternativ: p · Grundzahl : 100.";explain=p+" · "+x+" : 100 = "+answer;break;}
    case "fraction": {const d=pick(rng,[3,4,5,8]),z=n(1,d-1),x=d*n(3,18);args=[z,d,x];q=z+"/"+d+" von "+x;answer=x/d*z;hint="Durch den Nenner teilen, dann mal den Zähler.";explain=x+" : "+d+" · "+z+" = "+answer;break;}
    case "times99": {const x=n(12,89);args=[x];q=x+" × 99";answer=x*99;hint="Mal 100 minus einmal die Zahl.";explain=x*100+" − "+x+" = "+answer;break;}
    case "square5": {const x=n(1,19);args=[x];q=(10*x+5)+"²";answer=(10*x+5)**2;hint="Multipliziere die Zahl vor der 5 mit ihrem Nachfolger; hänge 25 an.";explain=x+" · "+(x+1)+" = "+x*(x+1)+", dann 25 anhängen: "+answer;break;}
    case "near100": {const x=n(1,15),y=n(1,15);args=[x,y];q=(100-x)+" × "+(100-y);answer=(100-x)*(100-y);hint="Abstände zu 100 bestimmen. Dann (100 − beide Abstände) · 100 + Produkt der Abstände.";explain=(100-x-y)+" · 100 + "+x+" · "+y+" = "+answer;break;}
    case "hypotenuse": args=[a,b];q="Katheten "+a+" cm und "+b+" cm. Wie lang ist die Hypotenuse (cm)?";answer=c;hint="c = √(a² + b²).";explain="√("+a+"² + "+b+"²) = "+c+" cm";break;
    case "cathetus": args=[c,a];q="Hypotenuse "+c+" cm, eine Kathete "+a+" cm. Wie lang ist die andere Kathete (cm)?";answer=b;hint="b = √(c² − a²).";explain="√("+c+"² − "+a+"²) = "+b+" cm";break;
    case "angle": {const x=n(15,75);args=[x];q="Rechtwinkliges Dreieck: Ein spitzer Winkel misst "+x+"°. Wie gross ist der andere (°)?";answer=90-x;hint="Die beiden spitzen Winkel ergeben 90°.";explain="90 − "+x+" = "+answer+"°";break;}
    case "ladder": {const [x,y,z]=pick(rng,[[3,4,5],[6,8,10],[5,12,13]]);args=[z,x];q="Eine "+z+" m lange Leiter steht "+x+" m von einer senkrechten Wand entfernt. Wie hoch reicht sie (m)?";answer=y;hint="Leiter = Hypotenuse. Ziehe den waagrechten Abstand im Quadrat ab.";explain="√("+z+"² − "+x+"²) = "+y+" m";break;}
    case "rectangle": {const x=n(3,20),y=n(3,20);args=[x,y];q="Rechteck "+x+" cm × "+y+" cm. Berechne die Diagonale (cm), auf zwei Dezimalstellen.";answer=round2(Math.hypot(x,y));hint="Die Rechteckseiten sind Katheten.";explain="√("+x+"² + "+y+"²) ≈ "+fmt(answer)+" cm";break;}
    case "coords": {const x=n(-5,5),y=n(-5,5),dx=n(1,10),dy=n(1,10);args=[dx,dy];q="A("+x+" | "+y+"), B("+(x+dx)+" | "+(y-dy)+"). Berechne AB (LE), auf zwei Dezimalstellen.";answer=round2(Math.hypot(dx,dy));hint="Bestimme zuerst die waagrechte und senkrechte Differenz.";explain="√("+dx+"² + "+dy+"²) ≈ "+fmt(answer)+" LE";break;}
    case "space": {const x=n(2,15),y=n(2,15),z=n(2,15);args=[x,y,z];q="Quader: "+x+" cm × "+y+" cm × "+z+" cm. Berechne die Raumdiagonale (cm), auf zwei Dezimalstellen.";answer=round2(Math.hypot(x,y,z));hint="Erst die Bodendiagonale, dann Pythagoras mit der Höhe. Erst am Schluss runden.";explain="√("+x+"² + "+y+"² + "+z+"²) ≈ "+fmt(answer)+" cm";break;}
    case "roof": {const w=n(3,12)*2,h=n(2,9);args=[w,h];q="Symmetrisches Dach: "+w+" m breit, First "+h+" m über der Grundlinie. Berechne die Gesamtlänge beider schrägen Dachseiten (m), auf zwei Dezimalstellen.";answer=round2(2*Math.hypot(w/2,h));hint="Halbiere die Breite. Berechne eine Dachseite, dann verdopple ohne Zwischenrundung.";explain="2 · √("+w/2+"² + "+h+"²) ≈ "+fmt(answer)+" m";break;}
    case "pyramid": {const w=n(3,12)*2,h=n(2,10);args=[w,h];q="Quadratische Pyramide: Grundkante "+w+" m, Körperhöhe "+h+" m. Berechne die Mantelfläche (m²), auf zwei Dezimalstellen.";answer=round2(2*w*Math.hypot(w/2,h));hint="Seitenflächenhöhe aus halber Grundkante und Körperhöhe berechnen. Vier Dreiecke, ohne Boden.";explain="4 · ½ · "+w+" · √("+w/2+"² + "+h+"²) ≈ "+fmt(answer)+" m²";break;}
    default:throw new Error("Unbekannter Aufgabentyp");
  }
  return {skill,q,answer,hint,explain,args};
}
export function checkAnswer(raw,expected){
  const x=String(raw).trim().replace(",",".");
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)||!Number.isFinite(Number(x)))return null;
  return Math.abs(Number(x)-expected)<1e-8;
}
export function reviewUpdate(old,outcome,now=Date.now()){
  const early=outcome==="correct" && old?.streak>0 && old.due>now;
  const streak=outcome==="correct"?(early?old.streak:Math.min(4,(old?.streak||0)+1)):0;
  return {streak,due:early?old.due:now+(streak?[1,3,7,14][streak-1]*DAY:0),last:outcome,t:now,attempts:(old?.attempts||0)+1};
}
export function dueSkills(domain,review,now=Date.now()){
  return (SKILLS[domain]||[]).filter(([id])=>review?.[id]&&review[id].due<=now).map(([id])=>id);
}
export function selectSkills(domain,level,mode,review,now=Date.now(),rng=Math.random){
  const skills=SKILLS[domain];
  if(!skills)return [];
  if(mode==="diagnostic")return skills.flatMap(([id],i)=>i%3!==2?[id]:[]);
  const pool=skills.filter(x=>x[2]===level).map(x=>x[0]);
  const due=dueSkills(domain,review,now);
  const choices=mode==="review"&&due.length?due:mode==="mixed"?skills.map(x=>x[0]):pool;
  return Array.from({length:10},(_,i)=>i<choices.length?choices[i]:pick(rng,choices));
}
export function diagnosticLevel(results,domain){
  const skills=SKILLS[domain]||[];
  for(let l=0;l<3;l++){
    const ids=skills.filter(x=>x[2]===l).map(x=>x[0]),r=results.filter(x=>ids.includes(x.skill));
    if(r.length<2||r.some(x=>x.outcome!=="correct"))return l;
  }
  return 2;
}
const key=domain=>"training:v1:"+domain;
export function renderTraining(root,domain,{esc,store,stillHere}){
  if(!SKILLS[domain])domain="mathe-tricks";
  const isP=domain==="pythagoras",title=isP?"Pythagoras-Training":"Math-Challenge";
  document.title=title+" · Lernen";
  const saved=store.get(key(domain),{}),state={review:saved.review||{},history:saved.history||[],sessions:saved.sessions||[]};
  let level=Number.isInteger(saved.level)&&saved.level>=0&&saved.level<=2?saved.level:0;
  let timer=null,run=null;
  const persist=()=>store.set(key(domain),{...state,level});
  const $=s=>root.querySelector(s);
  const back=isP?"#/t/mathe-pythagoras/lernpfad":"#/mathe-tricks";
  const shell=content=>{root.innerHTML='<a class="back" href="'+back+'">‹ Zurück zum Lernbereich</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Lerntraining</p><h1>'+title+'</h1><p class="hero-banner__lead">Verstehen, rechnen, gezielt wiederholen.</p></div></header><section class="card lt-training">'+content+'</section>';};
  const clear=()=>{if(timer!==null)clearInterval(timer);timer=null;window.removeEventListener("hashchange",clear);};
  const home=()=>{
    clear();run=null;
    const due=dueSkills(domain,state.review),last=state.sessions.at(-1);
    shell('<h2>Wähle dein Training</h2><p>Alle Aufgaben werden neu berechnet. Du kannst ohne Zeitdruck üben oder die freiwillige 5-Minuten-Runde wählen. Tipps sind erlaubt, zählen aber als Hilfe.</p><label>Anspruchsniveau <select id="lt-level">'+LEVELS.map((l,i)=>'<option value="'+i+'" '+(i===level?'selected':'')+'>'+l+'</option>').join("")+'</select></label><p class="muted small">'+esc(isP?["Grundlagen: Dreieck, Winkel, Formel","Anwenden: Alltag und Koordinaten","Transfer: Raum, Dach und Pyramide"][level]:["Grundlagen: Plus, Mal 9, durch 5","Aufbau: Mal 25, Prozente, Brüche","Knobel: Mal 99, Quadrate, nahe 100"][level])+'</p><div class="row"><button class="btn" data-mode="level">10 Aufgaben</button><button class="btn btn--ghost" data-mode="timed">5 Minuten</button><button class="btn btn--ghost" data-mode="mixed">Gemischt</button><button class="btn btn--ghost" data-mode="diagnostic">Einstiegscheck</button><button class="btn btn--ghost" data-mode="review" '+(due.length?'':'disabled')+'>Wiederholen ('+due.length+')</button></div><h3>Dein Lernstand</h3><p>'+state.history.length+' gespeicherte letzte Versuche · '+due.length+' Rechenarten jetzt zur Wiederholung fällig.</p>'+ (last?'<p>Letzte Runde: '+last.correct+' selbst richtig von '+last.answered+' beantworteten Aufgaben.</p>':'<p>Noch keine Trainingsrunde abgeschlossen.</p>')+'<ul class="lt-skills">'+SKILLS[domain].map(([id,name])=>{const r=state.review[id];return '<li><strong>'+esc(name)+'</strong> <span class="muted small">'+(!r?'Noch nicht geübt':r.due<=Date.now()?'Jetzt wiederholen':'Nächste Wiederholung: '+esc(new Date(r.due).toLocaleDateString("de-CH")))+'</span></li>';}).join("")+'</ul><p class="muted small">Die Wiederholungsplanung ist eine Übungsempfehlung, keine Schulnote oder Kompetenzmessung.</p>');
    $("#lt-level").addEventListener("change",e=>{level=Number(e.target.value);persist();home();});
    root.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>start(b.dataset.mode)));
  };
  const finish=()=>{
    clear();if(!run||run.finished)return;run.finished=true;
    const r=run.results,correct=r.filter(x=>x.outcome==="correct").length,help=r.filter(x=>x.outcome==="assisted").length;
    if(run.mode==="diagnostic"&&r.length===run.tasks.length)level=diagnosticLevel(r,domain);
    state.sessions=[...state.sessions,{t:Date.now(),mode:run.mode,answered:r.length,correct,assisted:help}].slice(-60);persist();
    shell('<h2>Deine Runde</h2><p><strong>'+correct+' / '+r.length+' selbst richtig</strong> · '+help+' mit Hilfe · '+(run.tasks.length-r.length)+' nicht beantwortet</p>'+(run.mode==="diagnostic"&&r.length===run.tasks.length?'<p>Empfohlenes Einstiegsniveau: <strong>'+LEVELS[level]+'</strong>. Du kannst es selbst ändern.</p>':'')+'<p>Falsche oder mit Hilfe gelöste Rechenarten werden zur Wiederholung vorgeschlagen.</p><div class="row"><button class="btn" id="lt-home">Weitere Runde</button><a class="btn btn--ghost" href="'+back+'">Lernbereich öffnen</a></div>');
    $("#lt-home").addEventListener("click",home);
  };
  const draw=()=>{
    if(!run||run.finished)return;
    if(run.pos>=run.tasks.length){finish();return;}
    const task=run.tasks[run.pos];let assisted=false,answered=false;
    shell('<div class="row"><p class="eyebrow">Aufgabe '+(run.pos+1)+' / '+run.tasks.length+'</p>'+(run.end?'<span id="lt-clock" aria-label="Restzeit"></span>':'')+'</div><progress max="'+run.tasks.length+'" value="'+run.pos+'" aria-label="Trainingsfortschritt"></progress><h2>'+esc(task.q)+'</h2><form id="lt-answer" novalidate><label>Deine Antwort <input id="lt-input" inputmode="decimal" autocomplete="off" aria-label="Deine Antwort"></label><div class="row"><button class="btn" type="submit">Prüfen</button><button class="btn btn--ghost" type="button" id="lt-hint">Tipp</button><button class="btn btn--ghost" type="button" id="lt-solution">Lösung zeigen</button></div></form><p id="lt-feedback" role="status" aria-live="polite"></p><div class="row"><button class="btn" id="lt-next" hidden>Weiter</button><button class="btn btn--ghost" id="lt-end">Runde beenden</button></div>');
    const record=outcome=>{
      if(answered)return;answered=true;
      const now=Date.now();state.review[task.skill]=reviewUpdate(state.review[task.skill],outcome,now);
      const r={t:now,skill:task.skill,outcome};run.results.push(r);state.history=[...state.history,r].slice(-300);persist();
      root.querySelectorAll("#lt-answer input,#lt-answer button").forEach(e=>e.disabled=true);
      $("#lt-feedback").textContent=(outcome==="correct"?"Richtig! ":outcome==="assisted"?"Mit Hilfe gelöst bzw. aufgedeckt. ":"Noch nicht richtig. ")+task.explain;
      $("#lt-next").hidden=false;$("#lt-next").focus();
    };
    $("#lt-answer").addEventListener("submit",e=>{e.preventDefault();const ok=checkAnswer($("#lt-input").value,task.answer);if(ok===null){$("#lt-feedback").textContent="Gib eine Zahl ein. Komma und Punkt sind erlaubt.";return;}record(ok?(assisted?"assisted":"correct"):"wrong");});
    $("#lt-hint").addEventListener("click",()=>{assisted=true;$("#lt-feedback").textContent=task.hint;});
    $("#lt-solution").addEventListener("click",()=>record("assisted"));
    $("#lt-next").addEventListener("click",()=>{run.pos++;draw();});
    $("#lt-end").addEventListener("click",finish);
    tick();
  };
  const tick=()=>{
    if(!stillHere()){clear();return;}
    if(!run?.end||run.finished)return;
    const remain=Math.max(0,Math.ceil((run.end-Date.now())/1000)),clock=$("#lt-clock");
    if(clock)clock.textContent=Math.floor(remain/60)+":"+String(remain%60).padStart(2,"0");
    if(remain===0)finish();
  };
  const start=mode=>{
    clear();const ids=selectSkills(domain,level,mode,state.review);
    run={mode,tasks:ids.map(id=>generateTask(id)),pos:0,results:[],end:mode==="timed"?Date.now()+300000:null,finished:false};
    if(run.end){timer=setInterval(tick,250);window.addEventListener("hashchange",clear);}
    draw();
  };
  home();
}
