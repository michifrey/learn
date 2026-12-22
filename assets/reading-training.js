import {READING_KEY,READING_UNITS,freshReading,validReading,validMarks,ghostProgress,formatReadingTime,startReadingClock,readingChoices} from "./reading-model.js?v=1";
import {createReadingPlayer} from "./reading-audio.js?v=1";

export function renderReadingTraining(root,{esc,store,stillHere}){
 document.title="Lesetraining · Learn";
 const saved=store.get(READING_KEY,null),state=validReading(saved)?structuredClone(saved):freshReading();
 const audio=createReadingPlayer();
 let unit=null,timed=false,carpet=null,interval=null,listenToken=0,screen="overview";
 root.innerHTML=`
  <div class="read-app" data-reading-size="${state.size}" data-reading-spacing="${state.spacing}">
   <a class="back" href="#/trainieren">‹ Training</a>
   <header class="experiment-heading"><h1>Lesetraining</h1><p>Kurze Einheiten zum lauten Lesen und Zuhören.</p></header>
   <details class="read-settings"><summary>Leseansicht einstellen</summary><div class="read-setting-options">
    <label>Schriftgrösse<select data-reading-pref="size"><option value="normal">Standard</option><option value="large"${state.size==="large"?" selected":""}>Grösser</option></select></label>
    <label>Abstände<select data-reading-pref="spacing"><option value="normal">Standard</option><option value="wide"${state.spacing==="wide"?" selected":""}>Weiter</option></select></label>
   </div></details>
   <div data-reading-content></div>
  </div>`;
 const app=root.querySelector(".read-app"),body=app.querySelector("[data-reading-content]"),$=selector=>body.querySelector(selector);
 const live=()=>app.isConnected&&stillHere();
 const save=()=>store.set(READING_KEY,state);
 const complete=part=>{
  state.completed[unit.id]={...state.completed[unit.id],[part]:true};save();
 };
 const stopClock=()=>{clearInterval(interval);interval=null;};
 function stopVoice(){listenToken++;audio.stop();}
 function changeScreen(name,html){
  stopClock();stopVoice();
  screen=name;
  body.innerHTML=html;
 }
 function on(id,fn){$(id)?.addEventListener("click",fn);}
 function focusHeading(){$("[data-reading-heading]")?.focus();}
 app.querySelectorAll("[data-reading-pref]").forEach(select=>select.onchange=()=>{
  const name=select.dataset.readingPref;
  const values=name==="size"?["normal","large"]:["normal","wide"];
  if(!values.includes(select.value))return;
  state[name]=select.value;
  if(name==="size")app.dataset.readingSize=select.value;
  else app.dataset.readingSpacing=select.value;
  save();
 });
 function overview(moveFocus=false){
  carpet=null;
  changeScreen("overview",`<section aria-labelledby="reading-series-title">
   <h2 id="reading-series-title" tabindex="-1" data-reading-heading>Deine Leseserie</h2>
   <ol class="read-units">${READING_UNITS.map((entry,i)=>{
    const done=state.completed[entry.id]??{};
    const count=Number(!!done.syllables)+Number(!!done.listening);
    return `<li class="card"><div><p class="small">Einheit ${i+1} · ${count} von 2 Teilen</p>
     <h3>${esc(entry.name)}</h3></div><button class="btn btn--ghost" data-reading-unit="${entry.id}" aria-label="${esc(entry.name)} öffnen">Einheit öffnen</button></li>`;
   }).join("")}</ol>
   <p class="muted small">Die Übungen kannst du wiederholen. Dein Stand wird in deinem Lernprofil gespeichert.</p>
  </section>`);
  body.querySelectorAll("[data-reading-unit]").forEach(button=>button.onclick=()=>{
   unit=READING_UNITS.find(entry=>entry.id===button.dataset.readingUnit);
   timed=false;
   unitMenu();
  });
  if(moveFocus)focusHeading();
 }
 function unitMenu(){
  carpet=null;
  const prior=state.ghosts[unit.id];
  changeScreen("unit",`<section class="card read-panel">
   <button class="link read-back" type="button" id="reading-overview">‹ Alle Einheiten</button>
   <h2 tabindex="-1" data-reading-heading>${esc(unit.name)}</h2>
   <div class="read-unit-parts">
    <section aria-labelledby="reading-carpet-label"><h3 id="reading-carpet-label">Silbenteppich</h3>
     <p>Lies von links nach rechts. Tippe nach jedem Feld auf «Gelesen».</p>
     <label class="read-switch"><input type="checkbox" id="reading-timed"${timed?" checked":""}> Zeit und Ghost anzeigen</label>
     <p class="muted small" id="reading-ghost-info"${timed?"":" hidden"}>${prior?"Letzte gemessene Runde auf diesem Teppich "+formatReadingTime(prior.at(-1))+".":"Nach deiner ersten gemessenen Runde kann der Ghost dein letztes Tempo zeigen."}</p>
     <button class="btn" id="reading-start">Silbenteppich starten</button>
    </section>
    <section aria-labelledby="reading-listen-label"><h3 id="reading-listen-label">Hörlücken</h3>
     <p>Hör dir den Satz an. Wo es piept, fehlt ein Wort. Tippe auf das Wort, das passt.</p>
     <button class="btn btn--ghost" id="reading-listening">Hörlücken starten</button>
    </section>
   </div></section>`);
  $("#reading-timed").onchange=event=>{timed=event.target.checked;$("#reading-ghost-info").hidden=!timed;};
  on("#reading-overview",()=>overview(true));on("#reading-start",startCarpet);
  on("#reading-listening",startListening);
  focusHeading();
 }
 function cell(text,i){
  const segments=text.split("|");
  return `<li data-reading-cell="${i}" aria-label="${esc(segments.join(""))}">
   ${segments.map((segment,j)=>`<span aria-hidden="true" class="${j%2?"read-second-syllable":""}">${esc(segment)}</span>`).join("")}
  </li>`;
 }
 function startCarpet(){
  carpet={index:0,paused:false,marks:[],clock:timed?startReadingClock():null,ghost:timed?state.ghosts[unit.id]:null};
  changeScreen("carpet",`<section class="card read-panel">
   <button class="link read-back" type="button" id="reading-unit-menu">‹ Zur Einheit</button>
   <h2>Silbenteppich</h2>
   <div class="read-progress"><span id="reading-count"></span>
    ${carpet.clock?'<span>Deine Zeit <strong id="reading-clock">0:00,0</strong></span>':""}
    ${carpet.ghost?'<span class="read-ghost-key" id="reading-ghost-count">Ghost</span>':""}</div>
   <ol class="read-carpet" id="reading-carpet" aria-label="Silbenteppich">${unit.items.map(cell).join("")}</ol>
   <p id="reading-paused" hidden>Die Runde ist pausiert.</p>
   <div class="row read-actions read-carpet-actions"><button class="btn" id="reading-next">Gelesen</button>
    ${carpet.clock?'<button class="btn btn--ghost" id="reading-pause">Pause</button>':""}
   </div>
   <p class="read-sr" id="reading-current" role="status"></p>
  </section>`);
  carpet.cells=[...body.querySelectorAll("[data-reading-cell]")];
  on("#reading-unit-menu",unitMenu);on("#reading-next",markRead);
  on("#reading-pause",()=>setPaused(!carpet.paused));
  drawProgress();startClock();$("#reading-next").focus({preventScroll:true});
 }
 function drawProgress(){
  const current=carpet.index;
  carpet.cells.forEach((tile,i)=>{
   tile.dataset.read=i===current?"current":i<current?"done":"next";
   if(i===current)tile.setAttribute("aria-current","step");
   else tile.removeAttribute("aria-current");
  });
  $("#reading-count").textContent=(current+1)+" von "+unit.items.length;
  $("#reading-current").textContent="Lies "+unit.items[current].replaceAll("|","");
  tick();
 }
 function tick(){
  if(!live()||screen!=="carpet"){stopClock();return;}
  if(!carpet.clock)return;
  const elapsed=carpet.clock.read();
  $("#reading-clock").textContent=formatReadingTime(elapsed);
  if(!carpet.ghost)return;
  const i=ghostProgress(carpet.ghost,elapsed);
  if(carpet.ghostIndex===i)return;
  carpet.cells[carpet.ghostIndex]?.removeAttribute("data-ghost");
  carpet.cells[i]?.setAttribute("data-ghost","true");
  carpet.ghostIndex=i;
  $("#reading-ghost-count").textContent="Ghost "+i+" von "+unit.items.length+" gelesen";
 }
 function startClock(){if(carpet.clock&&!carpet.paused)interval=setInterval(tick,95);}
 function setPaused(paused){
  if(screen!=="carpet"||!carpet?.clock||paused===carpet.paused)return;
  carpet.paused=paused;
  if(paused){carpet.clock.pause();stopClock();tick();}
  else{carpet.clock.resume();startClock();}
  $("#reading-carpet").hidden=paused;$("#reading-paused").hidden=!paused;
  $("#reading-next").disabled=paused;
  $("#reading-pause").textContent=paused?"Weiterlesen":"Pause";
 }
 function markRead(){
  if(!live()||screen!=="carpet"||carpet.paused)return;
  if(carpet.clock)carpet.marks.push(carpet.clock.read());
  carpet.index++;
  if(carpet.index<unit.items.length){
   drawProgress();carpet.cells[carpet.index].scrollIntoView({block:"nearest",inline:"nearest"});return;
  }
  const duration=carpet.marks.at(-1),previous=carpet.ghost?.at(-1);
  if(timed&&validMarks(carpet.marks,unit.items.length))state.ghosts[unit.id]=carpet.marks;
  complete("syllables");
  changeScreen("carpet-done",`<section class="card read-panel">
   <h2 tabindex="-1" data-reading-heading>Silbenteppich gelesen</h2>
   <p>${unit.items.length} Felder geschafft.</p>
   ${timed?`<dl class="read-times"><div><dt>Deine Zeit</dt><dd>${formatReadingTime(duration)}</dd></div>
    ${previous===undefined?"":`<div><dt>Letzte Runde</dt><dd>${formatReadingTime(previous)}</dd></div>`}</dl>`:""}
   <div class="row read-actions"><button class="btn" id="reading-continue">Weiter zu den Hörlücken</button>
    <button class="btn btn--ghost" id="reading-repeat">Teppich wiederholen</button>
    <button class="btn btn--ghost" id="reading-unit-menu">Zur Einheit</button></div>
  </section>`);
  on("#reading-continue",startListening);on("#reading-repeat",startCarpet);on("#reading-unit-menu",unitMenu);focusHeading();
 }
 function startListening(){listeningQuestion(0);}
 function listeningQuestion(index){
  const exercise=unit.gaps[index],[before,answer,after]=exercise,suffix=after.startsWith(".")?after:" "+after;
  let solved=false,showText=!audio.available(),heard=false,playing=false;
  changeScreen("listening",`<section class="card read-panel">
   <button class="link read-back" type="button" id="reading-unit-menu">‹ Zur Einheit</button>
   <h2 tabindex="-1" data-reading-heading>Hörlücken</h2><p class="small">Satz ${index+1} von ${unit.gaps.length}</p>
   <div class="row read-actions">
    <button class="btn" id="reading-audio"${audio.available()?"":" hidden"}>Satz anhören</button>
    <button class="btn btn--ghost" id="reading-show"${showText?" hidden":""}>Satz anzeigen</button>
    <span class="read-beep" id="reading-beep" hidden>Piep</span>
   </div>
   <p class="read-sentence" id="reading-sentence"${showText?"":" hidden"}>${esc(before)} <span id="reading-gap" aria-label="fehlendes Wort">___</span>${esc(suffix)}</p>
   <fieldset class="read-answers" id="reading-answers"${showText?"":" disabled"}><legend>Welches Wort passt?</legend>
    ${readingChoices(exercise).map(option=>`<button type="button" class="btn btn--ghost" data-reading-word="${esc(option)}">${esc(option)}</button>`).join("")}
   </fieldset>
   <p id="reading-feedback" role="status">${showText?"Du kannst den Satz lesen und das passende Wort wählen.":""}</p>
   <button class="btn" id="reading-listen-next" hidden>${index+1===unit.gaps.length?"Teil abschliessen":"Nächster Satz"}</button>
  </section>`);
  function revealText(){
   showText=true;$("#reading-sentence").hidden=false;$("#reading-show").hidden=true;
   if(!solved)$("#reading-answers").disabled=false;
  }
  on("#reading-show",revealText);
  on("#reading-unit-menu",unitMenu);
  on("#reading-audio",async()=>{
   const button=$("#reading-audio");
   if(playing){
    stopVoice();playing=false;button.textContent=solved?"Ganzen Satz anhören":"Satz nochmals anhören";
    $("#reading-beep").hidden=true;return;
   }
   const token=++listenToken,full=before+" "+answer+suffix;
   playing=true;button.textContent="Stopp";
   const spoken=await audio.play(solved?[full]:[before,null,after==="."?"":after],cue=>{
    if(token===listenToken&&live())$("#reading-beep").hidden=cue!=="gap";
   });
   if(token!==listenToken||!live())return;
   playing=false;button.textContent=solved?"Ganzen Satz anhören":"Satz nochmals anhören";
   $("#reading-beep").hidden=true;
   if(spoken){heard=true;if(!solved)$("#reading-answers").disabled=false;}
   else{revealText();$("#reading-feedback").textContent="Auf diesem Gerät konnte der Satz gerade nicht vorgelesen werden. Du kannst ihn lesen.";}
  });
  body.querySelectorAll("[data-reading-word]").forEach(button=>button.onclick=()=>{
   if(solved||!showText&&!heard)return;
   if(button.dataset.readingWord!==answer){$("#reading-feedback").textContent="Lies oder hör den Satz nochmals. Welches Wort passt?";return;}
   solved=true;playing=false;stopVoice();
   $("#reading-beep").hidden=true;
   $("#reading-audio").textContent="Ganzen Satz anhören";
   revealText();
   const gap=$("#reading-gap");gap.textContent=answer;gap.removeAttribute("aria-label");
   $("#reading-feedback").textContent="Das Wort passt.";
   $("#reading-answers").disabled=true;
   $("#reading-listen-next").hidden=false;$("#reading-listen-next").focus();
  });
  on("#reading-listen-next",()=>{
   if(!solved)return;
   if(index+1<unit.gaps.length){listeningQuestion(index+1);return;}
   complete("listening");
   changeScreen("listening-done",`<section class="card read-panel">
    <h2 tabindex="-1" data-reading-heading>${state.completed[unit.id].syllables?"Einheit abgeschlossen":"Hörlücken abgeschlossen"}</h2>
    <p>Du hast alle ${unit.gaps.length} Wörter eingesetzt.</p>
    <button class="btn" id="reading-overview">Zur Leseserie</button>
    <button class="btn btn--ghost" id="reading-unit-menu">Einheit wiederholen</button>
   </section>`);
   on("#reading-overview",()=>overview(true));on("#reading-unit-menu",unitMenu);focusHeading();
  });
  focusHeading();
 }
 const visibility=()=>{if(document.hidden)setPaused(true);};
 document.addEventListener("visibilitychange",visibility);
 overview();
 return ()=>{
  document.removeEventListener("visibilitychange",visibility);
  stopClock();listenToken++;audio.close();
 };
}
