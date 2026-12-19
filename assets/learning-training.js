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

const label=(x,y,text,anchor="middle")=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
const segment=(a,b,kind="edge")=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="lt-${kind}"/>`;
const polygon=(vertices,kind="face")=>`<polygon points="${vertices.map(point=>point.join(",")).join(" ")}" class="lt-${kind}"/>`;
const art=(title,contents)=>`<svg viewBox="0 0 420 244" role="img" aria-label="${title}" class="lt-figure"><rect width="420" height="244" rx="14" class="lt-paper"/><g class="lt-drawing">${contents}</g></svg>`;

function rightTriangle(width,height,{base="",side="",diagonal="?",angle="",rectangle=false,coords=false,ladder=false}={}){
 const ratio=Math.min(245/width,148/height), w=width*ratio,h=height*ratio;
 const x=(420-w)/2+14,y=199;
 const foot=[x,y],top=[x,y-h],far=[x+w,y],corner=[x+w,y-h];
 const middle=[x+w/2,y-h/2];
 const mark=Math.min(13,w/3,h/3);
 return art(rectangle?"Rechteck mit eingezeichneter Diagonale":coords?"Rechtwinkliges Hilfsdreieck zwischen A und B":ladder?"Leiter an einer senkrechten Wand":"Rechtwinkliges Dreieck mit beschrifteten Seiten",
  (rectangle?polygon([foot,top,corner,far],"outline"):"")+
  (ladder?segment([x-15,y],[x+w+22,y],"guide")+segment([x,y+8],[x,y-h-16],"guide"):"")+
  polygon([foot,top,far])+segment(top,far,"focus")+
  `<path d="M${x} ${y-mark}h${mark}v${mark}" class="lt-angle"/>`+
  label(x+w/2,y+25,base)+label(x-13,y-h/2+5,side,"end")+
  label(middle[0]+15,middle[1]-9,diagonal,"start")+
  (angle?label(far[0]-5,y-12,angle,"end"):"")+
  (coords?label(top[0]-10,top[1]-10,"A")+label(far[0]+15,far[1]+2,"B"):""));
}

function roofFigure(width,height){
 const ratio=Math.min(280/width,138/height),w=width*ratio,h=height*ratio;
 const y=197,middle=[210,y],left=[210-w/2,y],right=[210+w/2,y],top=[210,y-h];
 return art("Symmetrisches Dach mit Breite und senkrechter Firsthöhe",
  polygon([left,top,right])+segment(left,top,"focus")+segment(top,right,"focus")+
  segment(top,middle,"guide")+label(221,y-h/2+5,height+" m","start")+
  label(210,y+25,width+" m")+label(210,y-h-12,"First"));
}

function solidFigure(width,depth,height,pyramid){
 const sx=width+.54*depth,sy=height+.38*depth,scale=Math.min(245/sx,140/sy);
 const x=(420-sx*scale)/2,y=192,project=(a,b,c)=>[x+(a+.54*b)*scale,y-(c+.38*b)*scale];
 const frontLeft=project(0,0,0),frontRight=project(width,0,0),backRight=project(width,depth,0),backLeft=project(0,depth,0);
 let content=polygon([frontLeft,frontRight,backRight,backLeft],"floor");
 if(pyramid){
  const tip=project(width/2,depth/2,height),center=project(width/2,depth/2,0);
  const edgeMiddle=project(width/2,0,0);
  content+=polygon([frontRight,backRight,tip],"side")+polygon([frontLeft,frontRight,tip]);
  content+=segment(tip,center,"guide")+segment(center,edgeMiddle,"guide")+segment(tip,edgeMiddle,"focus");
  content+=label(tip[0]+12,(tip[1]+center[1])/2+5,height+" m","start");
 }else{
  const t0=project(0,0,height),t1=project(width,0,height),t2=project(width,depth,height),t3=project(0,depth,height);
  content+=polygon([t0,t1,t2,t3],"outline")+polygon([frontRight,backRight,t2,t1],"side")+polygon([frontLeft,frontRight,t1,t0]);
  content+=segment(frontLeft,backRight,"guide")+segment(frontLeft,t2,"focus");
  content+=label(x-12,(y+t0[1])/2,height+" cm","end");
  content+=label((frontRight[0]+backRight[0])/2+19,(frontRight[1]+backRight[1])/2-2,depth+" cm","start");
 }
 content+=label((frontLeft[0]+frontRight[0])/2,y+25,width+(pyramid?" m":" cm"));
 return art(pyramid?"Pyramide mit Körperhöhe, Grundkante und markierter Seitenflächenhöhe":"Quader mit eingezeichneter Raumdiagonale",content);
}

export function trainingFigure(task){
 const [a,b,c]=task.args;
 switch(task.skill){
  case "hypotenuse":return rightTriangle(a,b,{base:a+" cm",side:b+" cm"});
  case "cathetus":return rightTriangle(b,task.answer,{base:b+" cm",side:"?",diagonal:a+" cm"});
  case "angle":return rightTriangle(1,Math.tan(a*Math.PI/180),{diagonal:"",angle:a+"°"});
  case "ladder":return rightTriangle(b,task.answer,{base:b+" m",side:"?",diagonal:a+" m",ladder:true});
  case "rectangle":return rightTriangle(a,b,{base:a+" cm",side:b+" cm",rectangle:true});
  case "coords":return rightTriangle(a,b,{base:"Δx",side:"Δy",coords:true});
  case "space":return solidFigure(a,b,c,false);
  case "roof":return roofFigure(a,b);
  case "pyramid":return solidFigure(a,a,b,true);
  default:return "";
 }
}
export function renderTraining(root,domain,{esc,store,stillHere}){
  if(!SKILLS[domain])domain="mathe-tricks";
  const isP=domain==="pythagoras",title=isP?"Pythagoras-Training":"Math-Challenge";
  document.title=title+" · Lernen";
  const saved=store.get(key(domain),{}),state={review:saved.review||{},history:saved.history||[],sessions:saved.sessions||[]};
  const labels=isP?["Dreiecke, Winkel und die Formel","Leiter, Rechteck und Koordinaten","Quader, Dach und Pyramide"]:
    ["Zehner ergänzen, mal 9 und durch 5","Mal 25, Prozente und Brüche","Mal 99, Quadrate und Zahlen nahe 100"];
  const units={hypotenuse:"cm",cathetus:"cm",angle:"°",ladder:"m",rectangle:"cm",coords:"LE",space:"cm",roof:"m",pyramid:"m²"};
  let level=Number.isInteger(saved.level)&&saved.level>=0&&saved.level<=2?saved.level:0;
  let timer=null,run=null;
  const persist=()=>store.set(key(domain),{...state,level});
  const $=selector=>root.querySelector(selector);
  const back=isP?"#/t/mathe-pythagoras/lernpfad":"#/mathe-tricks";
  const shell=content=>{
    root.innerHTML=`<a class="back" href="#/trainieren">‹ Training</a><header class="lt-head"><h1>${title}</h1></header>${content}`;
  };
  const clear=()=>{
    if(timer!==null)clearInterval(timer);
    timer=null;
    window.removeEventListener("hashchange",clear);
  };
  const home=()=>{
    clear();run=null;
    const due=dueSkills(domain,state.review),last=state.sessions.at(-1);
    shell(`<div class="lt-dashboard">
      <section class="card lt-start" aria-labelledby="lt-start-title"><h2 id="lt-start-title">Deine nächste Runde</h2>
        <label for="lt-level">Schwierigkeit</label><select id="lt-level">${LEVELS.map((label,index)=>`<option value="${index}"${index===level?" selected":""}>${label}</option>`).join("")}</select>
        <p id="lt-level-detail" class="muted">${esc(labels[level])}</p>
        <button class="btn" data-mode="level">10 Aufgaben starten</button>
        <a class="link" href="${back}">${isP?"Zum Pythagoras-Lernpfad":"Zu den Rechentricks"}</a>
      </section>
      <section class="card lt-options" aria-labelledby="lt-more"><h2 id="lt-more">Andere Runden</h2>
        <button class="btn btn--ghost" data-mode="timed">5 Minuten</button>
        <button class="btn btn--ghost" data-mode="mixed">Gemischt</button>
        <button class="btn btn--ghost" data-mode="diagnostic">Einstiegscheck</button>
        <button class="btn btn--ghost" data-mode="review"${due.length?"":" disabled"}>Wiederholen (${due.length})</button>
      </section>
    </div><details class="card lt-history"><summary>Dein Lernstand${last?": letzte Runde, "+last.correct+" von "+last.answered+" selbst richtig":""}</summary>
      <ul class="lt-skills">${SKILLS[domain].map(([id,name])=>{
        const review=state.review[id];
        const status=!review?"Noch nicht geübt":review.due<=Date.now()?"Jetzt wiederholen":"Nächste Wiederholung: "+new Date(review.due).toLocaleDateString("de-CH");
        return `<li><strong>${esc(name)}</strong> <span class="muted small">${esc(status)}</span></li>`;
      }).join("")}</ul></details>`);
    $("#lt-level").addEventListener("change",event=>{
      level=Number(event.target.value);persist();
      $("#lt-level-detail").textContent=labels[level];
    });
    root.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>start(button.dataset.mode)));
  };
  const finish=()=>{
    clear();if(!run||run.finished)return;run.finished=true;
    const results=run.results;
    const correct=results.filter(result=>result.outcome==="correct").length;
    const help=results.filter(result=>result.outcome==="assisted").length;
    if(run.mode==="diagnostic"&&results.length===run.tasks.length)level=diagnosticLevel(results,domain);
    if(results.length)state.sessions=[...state.sessions,{t:Date.now(),mode:run.mode,answered:results.length,correct,assisted:help}].slice(-60);
    persist();
    shell(`<section class="card lt-training"><h2>Deine Runde</h2>
      <dl class="lt-summary"><div><dt>Selbst richtig</dt><dd>${correct}</dd></div><div><dt>Mit Unterstützung</dt><dd>${help}</dd></div>
      <div><dt>Noch unsicher</dt><dd>${results.length-correct-help}</dd></div><div><dt>Offen</dt><dd>${run.tasks.length-results.length}</dd></div></dl>
      ${run.mode==="diagnostic"&&results.length===run.tasks.length?`<p>Empfohlenes Einstiegsniveau: <strong>${LEVELS[level]}</strong></p>`:""}
      <div class="row"><button class="btn" id="lt-home">Weitere Runde</button><a class="btn btn--ghost" href="${back}">Lernbereich öffnen</a></div>
    </section>`);
    $("#lt-home").addEventListener("click",home);
  };
  const draw=()=>{
    if(!run||run.finished)return;
    if(run.pos>=run.tasks.length){finish();return;}
    const task=run.tasks[run.pos],figure=trainingFigure(task),unit=units[task.skill];
    let usedHelp=false,answered=false,misses=0;
    shell(`<section class="card lt-training" aria-labelledby="lt-prompt">
      <div class="row lt-progress"><strong>Aufgabe ${run.pos+1} von ${run.tasks.length}</strong>${run.end?'<span id="lt-clock" aria-label="Restzeit"></span>':""}</div>
      <progress max="${run.tasks.length}" value="${run.pos}" aria-label="Trainingsfortschritt"></progress>
      <h2 class="lt-prompt" id="lt-prompt" tabindex="-1">${esc(task.q)}</h2>
      <div class="lt-question${figure?" with-figure":""}">${figure}<div class="lt-response">
        <form id="lt-answer" novalidate>
          <label for="lt-input">Deine Antwort</label><div class="lt-input-line"><input id="lt-input" inputmode="decimal" autocomplete="off"${unit?' aria-describedby="lt-unit"':""}>${unit?`<span id="lt-unit">${unit}</span>`:""}</div>
          <div class="row"><button class="btn" type="submit">Prüfen</button><button class="btn btn--ghost" type="button" id="lt-hint">Tipp</button><button class="btn btn--ghost" type="button" id="lt-solution">Lösung zeigen</button></div>
        </form>
        <p id="lt-feedback" class="lt-feedback" role="status" aria-live="polite" hidden></p>
        <div class="row lt-actions"><button class="btn" id="lt-next" hidden>${run.pos+1===run.tasks.length?"Auswertung öffnen":"Nächste Aufgabe"}</button><button class="btn btn--ghost" id="lt-end">Runde beenden</button></div>
      </div></div>
    </section>`);
    const input=$("#lt-input");
    const feedback=$("#lt-feedback");
    const say=(text,status)=>{
      feedback.hidden=false;feedback.dataset.status=status;feedback.textContent=text;
    };
    const record=(outcome,revealed=false)=>{
      if(answered)return;
      answered=true;
      const now=Date.now(),entry={t:now,skill:task.skill,outcome};
      state.review[task.skill]=reviewUpdate(state.review[task.skill],outcome,now);
      run.results.push(entry);state.history=[...state.history,entry].slice(-300);persist();
      root.querySelectorAll("#lt-answer input,#lt-answer button").forEach(element=>element.disabled=true);
      const result=revealed?"Lösungsweg. ":outcome==="wrong"?"So rechnest du es. ":outcome==="assisted"?"Richtig nach Unterstützung. ":"Richtig! ";
      say(result+task.explain,outcome==="correct"?"good":"guide");
      $("#lt-next").hidden=false;$("#lt-next").focus();
    };
    $("#lt-answer").addEventListener("submit",event=>{
      event.preventDefault();if(answered)return;
      const ok=checkAnswer(input.value,task.answer);
      if(ok===null){input.setAttribute("aria-invalid","true");say("Gib eine Zahl ein. Komma und Punkt sind erlaubt.","retry");input.focus();return;}
      if(ok){input.removeAttribute("aria-invalid");record(usedHelp?"assisted":"correct");return;}
      usedHelp=true;
      misses++;
      input.setAttribute("aria-invalid","true");
      if(misses===1){say("Noch nicht ganz. Prüfe deinen Rechenweg und versuche es nochmals.","retry");input.focus();input.select();return;}
      record("wrong");
    });
    input.addEventListener("input",()=>input.removeAttribute("aria-invalid"));
    $("#lt-hint").addEventListener("click",()=>{if(!answered){usedHelp=true;say(task.hint,"guide");input.focus();}});
    $("#lt-solution").addEventListener("click",()=>record("assisted",true));
    $("#lt-next").addEventListener("click",()=>{run.pos++;draw();});
    $("#lt-end").addEventListener("click",finish);
    $("#lt-prompt").focus();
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
    clear();
    const ids=selectSkills(domain,level,mode,state.review);
    run={mode,tasks:ids.map(id=>generateTask(id)),pos:0,results:[],end:mode==="timed"?Date.now()+300000:null,finished:false};
    if(run.end){timer=setInterval(tick,250);window.addEventListener("hashchange",clear);}
    draw();
  };
  home();
}
