import {READING_KEY,READING_UNITS,freshReading,validReading,validMarks,ghostProgress,formatReadingTime,startReadingClock,readingChoices} from "./reading-model.js?v=3";
import {createReadingPlayer} from "./reading-audio.js?v=3";
import {READING_RECORDINGS} from "./reading-recordings.js?v=2";
import {READING_STORIES,READING_BOOK_TIPS,HORSE_STORIES,HORSE_BOOK_TIPS,HORSE_COLORING_PDF} from "./reading-stories.js?v=2";

const libraryRoute="#/training/lesen/bibliothek";
const coloringRoute=libraryRoute+"/ausmalbilder";
const coloringDirectory="content/lesen/ausmalbilder/";
const coloringPictures=[
 {id:"gemeinsamer-sprung",title:"Yara und Amélie springen gemeinsam",group:"yara amelie"},
 {id:"yara-sprung",title:"Yara springt über die Stangen",group:"yara"},
 {id:"amelie-sprung",title:"Amélie springt über das Kreuz",group:"amelie"},
 {id:"reiterhof",title:"Yara und Amélie auf dem Reiterhof",group:"yara amelie"},
 {id:"ausritt",title:"Yara und Amélie beim Ausritt",group:"yara amelie"},
 {id:"pony-mohn-einfach",title:"Ein Pony namens Mohn",group:"birkenhof",detail:"Einfach"},
 {id:"schal-am-zaun-einfach",title:"Der Schal am Zaun",group:"birkenhof",detail:"Einfach"},
 {id:"pony-mohn-detail",title:"Pony Mohn im Stall",group:"birkenhof",detail:"Detailreich"},
 {id:"schal-am-zaun-detail",title:"Eren findet den Schal",group:"birkenhof",detail:"Detailreich"},
 {id:"klappern-am-stall",title:"Das Klappern am Stall",group:"birkenhof",detail:"Detailreich"}
];
const coloringPacks=[
 {
  title:"Einfach ausmalen",
  description:"Zwei Pferdemotive mit kräftigen Linien und grossen Flächen.",
  pdf:"content/lesen/Birkenhof-Ausmalbilder-einfach.pdf",
  download:"Einfache Ausmalbilder herunterladen",pages:2
 },
 {
  title:"Mit mehr Details",
  description:"Drei Pferdemotive mit feineren Linien und mehr Details an Fell, Stall und Umgebung.",
  pdf:HORSE_COLORING_PDF,
  download:"Detailreiche Ausmalbilder herunterladen",pages:3
 }
];

export function renderReadingTraining(root,{esc,store,stillHere,library=false,storyId}){
 const coloring=library&&storyId==="ausmalbilder";
 const story=library?READING_STORIES.find(entry=>entry.id===storyId):null;
 const title=coloring?"Ausmalbilder":library?"Lesebibliothek":"Lesetraining";
 document.title=title+" · Learn";
 const saved=store.get(READING_KEY,null),state=validReading(saved)?structuredClone(saved):freshReading();
 const audio=createReadingPlayer();
 state.storyPages??={};
 let unit=null,selection=null,timed=false,carpet=null,interval=null,listenToken=0,screen="overview";
 let storyRate=.85;
 root.innerHTML=`
  <div class="read-app" data-reading-size="${state.size}" data-reading-spacing="${state.spacing}">
   ${library?'<a class="back" href="#/training/lesen">‹ Leseserie</a>':'<a class="back" href="#/trainieren">‹ Training</a>'}
   <header class="experiment-heading"><h1>${title}</h1>
    ${coloring?"":`<p>${library?"Lies eine Geschichte oder lass sie dir vorlesen.":"Kurze Einheiten zum lauten Lesen und Zuhören."}</p>`}</header>
   ${library&&!story?`<nav class="row read-actions read-library-nav" aria-label="Lesebibliothek">
    <a class="btn${coloring?" btn--ghost":""}" href="${libraryRoute}"${coloring?"":' aria-current="page"'}>Geschichten</a>
    <a class="btn${coloring?"":" btn--ghost"}" href="${coloringRoute}"${coloring?' aria-current="page"':""}>Ausmalbilder</a>
   </nav>`:""}
   ${coloring?"":`<details class="read-settings"><summary>Leseansicht einstellen</summary><div class="read-setting-options">
    <label>Schriftgrösse<select data-reading-pref="size"><option value="normal">Standard</option><option value="large"${state.size==="large"?" selected":""}>Grösser</option></select></label>
    <label>Abstände<select data-reading-pref="spacing"><option value="normal">Standard</option><option value="wide"${state.spacing==="wide"?" selected":""}>Weiter</option></select></label>
   </div></details>`}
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
   <div class="read-section-heading"><h2 id="reading-series-title" tabindex="-1" data-reading-heading>Deine Leseserie</h2>
    <a class="btn btn--ghost" href="${libraryRoute}">Lesebibliothek</a></div>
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
   selection=unit.carpets[0];
   timed=false;
   unitMenu();
  });
  if(moveFocus)focusHeading();
 }
 function unitMenu(){
  carpet=null;
  changeScreen("unit",`<section class="card read-panel">
   <button class="link read-back" type="button" id="reading-overview">‹ Alle Einheiten</button>
   <h2 tabindex="-1" data-reading-heading>${esc(unit.name)}</h2>
   <div class="read-unit-parts">
    <section aria-labelledby="reading-carpet-label"><h3 id="reading-carpet-label">Silbenteppich</h3>
     <p>Lies von links nach rechts. Tippe nach jedem Feld auf «Gelesen».</p>
     <label class="read-picker">Teppich wählen
      <select id="reading-carpet-select">${unit.carpets.map(entry=>
       `<option value="${entry.id}"${entry===selection?" selected":""}>${esc(entry.title)}</option>`).join("")}</select>
     </label>
     <label class="read-switch"><input type="checkbox" id="reading-timed"${timed?" checked":""}> Zeit und Ghost anzeigen</label>
     <p class="muted small" id="reading-ghost-info" hidden></p>
     <button class="btn" id="reading-start">Silbenteppich starten</button>
    </section>
    <section aria-labelledby="reading-listen-label"><h3 id="reading-listen-label">Hörlücken</h3>
     <p>Hör dir den Satz an. Wo es piept, fehlt ein Wort. Tippe auf das Wort, das passt.</p>
     <button class="btn btn--ghost" id="reading-listening">Hörlücken starten</button>
    </section>
   </div></section>`);
  function showGhostInfo(){
   const info=$("#reading-ghost-info"),prior=state.ghosts[selection.id];
   info.hidden=!timed;
   info.textContent=prior?"Letzte gemessene Runde auf diesem Teppich "+formatReadingTime(prior.at(-1))+"."
    :"Nach deiner ersten gemessenen Runde kann der Ghost dein letztes Tempo zeigen.";
  }
  $("#reading-carpet-select").onchange=event=>{
   selection=unit.carpets.find(entry=>entry.id===event.target.value)??unit.carpets[0];
   showGhostInfo();
  };
  $("#reading-timed").onchange=event=>{timed=event.target.checked;showGhostInfo();};
  showGhostInfo();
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
  carpet={index:0,paused:false,marks:[],clock:timed?startReadingClock():null,ghost:timed?state.ghosts[selection.id]:null};
  changeScreen("carpet",`<section class="card read-panel">
   <button class="link read-back" type="button" id="reading-unit-menu">‹ Zur Einheit</button>
   <h2>Silbenteppich</h2><p class="read-carpet-title">${esc(selection.title)}</p>
   <div class="read-progress"><span id="reading-count"></span>
    ${carpet.clock?'<span>Deine Zeit <strong id="reading-clock">0:00,0</strong></span>':""}
    ${carpet.ghost?'<span class="read-ghost-key" id="reading-ghost-count">Ghost</span>':""}</div>
   <ol class="read-carpet" id="reading-carpet" aria-label="Silbenteppich">${selection.items.map(cell).join("")}</ol>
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
  $("#reading-count").textContent=(current+1)+" von "+selection.items.length;
  $("#reading-current").textContent="Lies "+selection.items[current].replaceAll("|","");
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
  $("#reading-ghost-count").textContent="Ghost "+i+" von "+selection.items.length+" gelesen";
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
  if(carpet.index<selection.items.length){
   drawProgress();carpet.cells[carpet.index].scrollIntoView({block:"nearest",inline:"nearest"});return;
  }
  const duration=carpet.marks.at(-1),previous=carpet.ghost?.at(-1);
  if(timed&&validMarks(carpet.marks,selection.items.length))state.ghosts[selection.id]=carpet.marks;
  complete("syllables");
  changeScreen("carpet-done",`<section class="card read-panel">
   <h2 tabindex="-1" data-reading-heading>Silbenteppich gelesen</h2>
   <p>${esc(selection.title)} · ${selection.items.length} Felder geschafft.</p>
   ${timed?`<dl class="read-times"><div><dt>Deine Zeit</dt><dd>${formatReadingTime(duration)}</dd></div>
    ${previous===undefined?"":`<div><dt>Letzte Runde</dt><dd>${formatReadingTime(previous)}</dd></div>`}</dl>`:""}
   <div class="row read-actions"><button class="btn" id="reading-continue">Weiter zu den Hörlücken</button>
    <button class="btn btn--ghost" id="reading-repeat">Teppich wiederholen</button>
    <button class="btn btn--ghost" id="reading-unit-menu">Anderen Teppich wählen</button></div>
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
 function storyCards(stories){
  return `<ul class="read-shelf">${stories.map(story=>{
     const resume=state.storyPages[story.id]??0;
     const action=resume>0?"Weiterlesen auf Seite "+(resume+1):"Geschichte öffnen";
     return `<li class="card">
      <p class="small muted">${esc(story.level)}</p><h3>${esc(story.title)}</h3><p>${esc(story.description)}</p>
      <a class="btn btn--ghost" href="${libraryRoute}/${story.id}" aria-label="${esc(action+", "+story.title)}">${esc(action)}</a>
     </li>`;
    }).join("")}</ul>`;
 }
 function bookLinks(books){
  return `<ul>${books.map(book=>`<li>
     <a href="${esc(book.url)}" target="_blank" rel="noopener noreferrer">${esc(book.title)}</a>
     <span class="small muted">${esc(book.note)}</span>
    </li>`).join("")}</ul>`;
 }
 function libraryShelf(){
  changeScreen("shelf",`
   <section aria-labelledby="reading-horse-title">
    <h2 id="reading-horse-title" tabindex="-1" data-reading-heading>Pferdegeschichten vom Birkenhof</h2>
    ${storyCards(HORSE_STORIES)}
   </section>
   <section class="card read-panel read-book-tips" aria-labelledby="reading-horse-tips-title">
    <h2 id="reading-horse-tips-title">Pferdebücher mit Antolin-Quiz</h2>
    ${bookLinks(HORSE_BOOK_TIPS)}
   </section>
   <section aria-labelledby="reading-shelf-title">
    <h2 id="reading-shelf-title">Weitere Geschichten</h2>
    ${storyCards(READING_STORIES.filter(entry=>!HORSE_STORIES.includes(entry)))}
   </section>
   <section class="card read-panel read-book-tips" aria-labelledby="reading-tips-title">
    <h2 id="reading-tips-title">Buchtipps</h2>
    ${bookLinks(READING_BOOK_TIPS)}
    <p class="small">Bei <a href="https://www.amira-lesen.de/" target="_blank" rel="noopener noreferrer">AMIRA</a> findest du Geschichten zum Lesen und Zuhören.
     Auf <a href="https://antolin.westermann.de/" target="_blank" rel="noopener noreferrer">Antolin</a> findest du Buchquiz und kannst dein bestehendes Konto nutzen.</p>
   </section>`);
  focusHeading();
 }
 function coloringShelf(){
  changeScreen("coloring",`
   <section aria-labelledby="reading-gallery-title" class="read-coloring-gallery">
    <div class="read-section-heading">
     <h2 id="reading-gallery-title" tabindex="-1" data-reading-heading>Pferde-Ausmalbilder</h2>
     <a class="btn" href="content/lesen/Pferde-Ausmalbilder-alle.pdf" download>Alle 10 als PDF herunterladen</a>
    </div>
    <div class="row read-actions read-coloring-filters" role="group" aria-label="Ausmalbilder filtern">
     ${[["all","Alle"],["yara","Yara"],["amelie","Amélie"],["birkenhof","Birkenhof"]].map(([key,label])=>
      `<button type="button" class="btn btn--ghost" data-coloring-filter="${key}" aria-pressed="${key==="all"}">${label}</button>`).join("")}
    </div>
    <p class="small muted" id="reading-coloring-count" role="status">10 Ausmalbilder</p>
    <ul class="read-coloring-grid">${coloringPictures.map(picture=>`
     <li class="card read-coloring-picture" data-coloring-group="${picture.group}">
      <img src="${coloringDirectory+picture.id}.webp" alt="" loading="lazy">
      <div>
       <h3>${esc(picture.title)}</h3>
       ${picture.detail?`<p class="small muted">${picture.detail}</p>`:""}
       <a class="btn btn--ghost" href="${coloringDirectory+picture.id}.pdf" aria-label="${esc(picture.title)} als PDF herunterladen" download>PDF herunterladen</a>
      </div>
     </li>`).join("")}</ul>
   </section>
   <section aria-labelledby="reading-coloring-title">
    <h2 id="reading-coloring-title">Birkenhof-Pakete</h2>
    <div class="read-coloring-packs">${coloringPacks.map(pack=>`
     <article class="card read-panel read-coloring">
      <img src="${pack.pdf.replace(/\.pdf$/, ".webp")}" width="360" height="509" alt="">
      <div>
       <h3>${pack.title}</h3>
       <p>${pack.description}</p>
       <a class="btn" href="${pack.pdf}" download>${pack.download}</a>
       <p class="small muted">PDF · ${pack.pages} Seiten im A4-Format</p>
      </div>
     </article>`).join("")}</div>
   </section>`);
  const buttons=[...body.querySelectorAll("[data-coloring-filter]")];
  const cards=[...body.querySelectorAll("[data-coloring-group]")];
  for(const button of buttons)button.onclick=()=>{
   for(const other of buttons)other.setAttribute("aria-pressed",String(other===button));
   const filter=button.dataset.coloringFilter;
   let visible=0;
   for(const card of cards){
    card.hidden=filter!=="all"&&!card.dataset.coloringGroup.split(" ").includes(filter);
    if(!card.hidden)visible++;
   }
   $("#reading-coloring-count").textContent=visible+" Ausmalbilder";
  };
  focusHeading();
 }
 function storyPage(story,page,moveFocus=false){
  const lines=story.pages[page],last=page===story.pages.length-1;
  const prepared=READING_RECORDINGS[story.id]?.[page];
  const recording=audio.recordingAvailable()&&prepared?.text===lines.join(" ")?prepared:null;
  const canRead=Boolean(recording)||audio.available(false);
  let playing=false;
  state.storyPages[story.id]=page;
  save();
  changeScreen("story",`<article class="card read-panel read-book" aria-labelledby="reading-story-title">
   <a class="back" href="${libraryRoute}">‹ Alle Geschichten</a>
   <h2 id="reading-story-title" aria-describedby="reading-story-page" tabindex="-1" data-reading-heading>${esc(story.title)}</h2>
   <p id="reading-story-page" class="small muted">Seite ${page+1} von ${story.pages.length}</p>
   <div class="row read-actions read-story-player"${canRead?"":" hidden"}>
    <button class="btn" id="reading-story-play">Seite vorlesen</button>
    <label class="read-picker">Vorlesetempo
     <select id="reading-story-rate">${[[.7,"Langsam"],[.85,"Ruhig"],[1,"Normal"]].map(([value,label])=>
      `<option value="${value}"${storyRate===value?" selected":""}>${label}</option>`).join("")}</select>
    </label>
   </div>
   ${recording?'<p class="small muted">KI-Vorlesestimme von Thorsten-Voice.</p>':""}
   <p class="small muted" id="reading-story-status" role="status">${canRead?"":"Du kannst die Geschichte hier selbst lesen."}</p>
   <div class="read-story-text">${lines.map((line,index)=>`<p data-reading-line="${index}">${esc(line)}</p>`).join("")}</div>
   <div class="row read-actions">
    <button class="btn btn--ghost" id="reading-story-prev"${page===0?" disabled":""}>Zurückblättern</button>
    ${last?`<a class="btn" href="${libraryRoute}">Zur Bibliothek</a>`:'<button class="btn" id="reading-story-next">Weiterblättern</button>'}
   </div>
   <footer class="small muted read-story-source">${story.source?
    `${esc(story.credit)}. <a href="${esc(story.source)}" target="_blank" rel="noopener noreferrer">Original öffnen</a>`:
    `<a href="${coloringRoute}">Ausmalbilder zu den Pferdegeschichten</a>`}
   </footer>
  </article>`);
  const player=$("#reading-story-play"),rate=$("#reading-story-rate"),status=$("#reading-story-status");
  const markLine=index=>{
   $("p[data-reading-line][aria-current]")?.removeAttribute("aria-current");
   if(index!==undefined)$(`[data-reading-line="${index}"]`)?.setAttribute("aria-current","true");
  };
  function settlePlayback(){
   playing=false;
   player.textContent="Seite vorlesen";
   rate.disabled=false;
   markLine();
  }
  rate.onchange=()=>{storyRate=Number(rate.value);};
  on("#reading-story-play",async()=>{
   if(playing){
    stopVoice();settlePlayback();
    return;
   }
   const token=++listenToken;
   playing=true;
   player.textContent="Stopp";
   rate.disabled=true;
   status.textContent="";
   const onCue=(_,index)=>{
    if(token===listenToken&&live())markLine(index);
   };
   const spoken=recording?await audio.playRecording(recording,onCue,{rate:storyRate}):
    await audio.play(lines,onCue,{rate:storyRate});
   if(token!==listenToken||!live())return;
   settlePlayback();
   if(!spoken)status.textContent="Die Seite konnte gerade nicht vorgelesen werden. Du kannst sie selbst lesen.";
  });
  on("#reading-story-prev",()=>storyPage(story,page-1,true));
  on("#reading-story-next",()=>storyPage(story,page+1,true));
  if(moveFocus)focusHeading();
 }
 const visibility=()=>{if(document.hidden)setPaused(true);};
 document.addEventListener("visibilitychange",visibility);
 if(coloring)coloringShelf();
 else if(story)storyPage(story,state.storyPages[story.id]??0,true);
 else if(library)libraryShelf();
 else overview();
 return ()=>{
  document.removeEventListener("visibilitychange",visibility);
  stopClock();listenToken++;audio.close();
 };
}
