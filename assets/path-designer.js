/* Local authoring UI: no published content changes; all routes derived from known blocks. */
const clone=x=>JSON.parse(JSON.stringify(x));
export async function renderDesigner(root,{esc,store,topics,preselect,loadTopic,deck,stillHere,engine}){
  const {buildBlocks,defaultPath,validatePath,customPathKey,pathModeKey,PATH_LEVELS}=engine;
  document.title="Learning Path Designer · Lernen";
  const ready=topics.filter(t=>t.status!=="geplant"),$=s=>root.querySelector(s);
  let selected=ready.find(t=>t.id===preselect)||ready[0],topic=null,blocks=[],draft=null,dirty=false,token=0;
  root.innerHTML='<a class="back" href="#/studio">‹ Content Studio</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Lernwege gestalten</p><h1>Learning Path Designer</h1><p class="hero-banner__lead">Lernstationen zusammenstellen, verknüpfen und im eigenen Profil ausprobieren.</p></div></header><section class="card pd-intro"><label>Lernpaket <select id="pd-topic">'+ready.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?.id?"selected":"")+'>'+esc(t.titel)+' · '+esc(t.klasse?t.klasse+". Klasse":t.bildungsweg||"")+'</option>').join("")+'</select></label><p class="muted small">Ein eigener Lernpfad pro Thema und Profil. Bestehende Lerninhalte, Lernfortschritt und automatische Pfade bleiben erhalten. Niveaus sind redaktionelle Kennzeichnungen, keine automatische Einstufung. Voraussetzungen gelten innerhalb dieses Lernpfads.</p><p id="pd-status" role="status"></p></section><div id="pd-editor"></div>';
  const status=s=>{$("#pd-status").textContent=s;};
  const guard=()=>!dirty||confirm("Ungespeicherte Änderungen verwerfen?");
  const change=()=>{dirty=true;status("Ungespeicherter Entwurf.");};
  const download=()=>{const file=new Blob([JSON.stringify(draft,null,2)+"\n"],{type:"application/json"}),url=URL.createObjectURL(file),a=document.createElement("a");a.href=url;a.download=topic.id+".lernpfad.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  const draw=()=>{
    if(!draft)return;
    const known=new Map(blocks.map(b=>[b.id,b])),chosen=new Set(draft.stations.map(s=>s.blockId)),available=blocks.filter(b=>!chosen.has(b.id));
    const errors=validatePath(draft,topic,blocks),total=draft.stations.reduce((n,s)=>n+(Number(s.minutes)||0),0);
    $("#pd-editor").innerHTML='<section class="card pd-intro"><label>Lernpfadtitel <input id="pd-title" maxlength="100" value="'+esc(draft.title)+'"></label><p><strong>'+draft.stations.length+' Stationen · ca. '+total+' Minuten</strong></p><div class="row"><button class="btn btn--ghost" id="pd-auto">Automatische Reihenfolge übernehmen</button>'+(topic.lernPfad&&!validatePath(topic.lernPfad,topic,blocks).length?'<button class="btn btn--ghost" id="pd-published">Redaktionellen Pfad übernehmen</button>':'')+'<button class="btn btn--ghost" id="pd-empty">Leeren Pfad beginnen</button></div><div class="row pd-add"><label>Baustein hinzufügen <select id="pd-add-select">'+available.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.title)+' · '+esc(b.type)+'</option>').join("")+'</select></label><button class="btn" id="pd-add" '+(available.length?"":"disabled")+'>Hinzufügen</button></div></section>'+
    '<ol class="pd-stations">'+draft.stations.map((s,i)=>{
      const b=known.get(s.blockId),earlier=draft.stations.slice(0,i),invalid=arr(s.requires).filter(id=>!earlier.some(x=>x.blockId===id));
      return '<li class="card pd-station" data-index="'+i+'"><div class="pd-head"><span class="lp-number">'+(i+1)+'</span><div><p class="eyebrow">'+esc(b?.type||"Veraltet")+' · '+esc(s.blockId)+'</p><h3>'+esc(b?.title||"Baustein fehlt")+'</h3></div><div class="row"><button class="btn btn--ghost" data-action="up" '+(i===0?"disabled":"")+' aria-label="Station '+(i+1)+' nach oben">↑</button><button class="btn btn--ghost" data-action="down" '+(i===draft.stations.length-1?"disabled":"")+' aria-label="Station '+(i+1)+' nach unten">↓</button><button class="btn btn--ghost" data-action="remove">Entfernen</button></div></div><details><summary>Station konfigurieren</summary><div class="pd-fields"><label>Eigener Stationsname<input data-field="title" maxlength="160" value="'+esc(s.title??"")+'" placeholder="'+esc(b?.title??"")+'"></label><label>Niveau<select data-field="level">'+PATH_LEVELS.map(([id,t])=>'<option value="'+id+'" '+(s.level===id?"selected":"")+'>'+t+'</option>').join("")+'</select></label><label>Zeit (Min.)<input data-field="minutes" type="number" min="1" max="480" step="1" value="'+esc(s.minutes)+'"></label></div><fieldset><legend>Voraussetzungen</legend>'+(earlier.length?earlier.map(x=>'<label class="pd-check"><input type="checkbox" data-require="'+esc(x.blockId)+'" '+(arr(s.requires).includes(x.blockId)?"checked":"")+'> '+esc(x.title||known.get(x.blockId)?.title||x.blockId)+'</label>').join(""):'<p class="muted small">Keine frühere Station vorhanden.</p>')+invalid.map(id=>'<label class="pd-check"><input type="checkbox" data-require="'+esc(id)+'" checked> Ungültig nach Verschiebung: '+esc(id)+'</label>').join("")+'</fieldset>'+
      (b?.type==="practice"?'<fieldset><legend>Aufgaben dieser Station</legend><p class="muted small">Alle oder eine gezielte Auswahl aus '+b.taskIds.length+' Übungen. Mindestens eine auswählen.</p><button class="btn btn--ghost" data-action="all-tasks">Alle Aufgaben</button><div class="pd-tasks">'+b.taskIds.map(id=>{const task=topic.uebungen.find(t=>t.id===id);return '<label class="pd-check"><input type="checkbox" data-task="'+esc(id)+'" '+((s.taskIds??b.taskIds).includes(id)?"checked":"")+'> '+esc(String(task?.frage||id).slice(0,180))+'</label>';}).join("")+'</div></fieldset>':'')+'</details></li>';
    }).join("")+'</ol><section class="card pd-intro"><h2>Prüfen und ausprobieren</h2><div id="pd-errors"></div><div class="row"><button class="btn" id="pd-save">Lokal speichern</button><button class="btn" id="pd-use">Speichern & ausprobieren</button><button class="btn btn--ghost" id="pd-export">JSON exportieren</button><label>Pfad importieren <input type="file" id="pd-import" accept=".json,application/json"></label></div><p class="muted small">Export enthält nur die Lernpfadkonfiguration, keine Lernergebnisse. Zur Veröffentlichung kann die geprüfte Konfiguration als lernPfad im Themen-JSON übernommen werden.</p><p><a class="link" href="#/t/'+encodeURIComponent(topic.id)+'/lernpfad">Zum Lernpfad</a></p></section>';
    const check=()=>{
      const errs=validatePath(draft,topic,blocks);
      $("#pd-errors").innerHTML=errs.length?'<p><strong>'+errs.length+' Fehler</strong></p><ul>'+errs.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul>':'<p>Strukturprüfung bestanden. Lernziel- und Bausteinreferenzen sind gültig.</p>';
      for(const id of ["pd-save","pd-use","pd-export"])$("#"+id).disabled=!!errs.length;
    };
    $("#pd-title").addEventListener("input",e=>{draft.title=e.target.value;change();check();});
    const reset=next=>{if(!guard())return;draft=next;change();draw();};
    $("#pd-auto").onclick=()=>reset(defaultPath(topic,blocks));$("#pd-published")?.addEventListener("click",()=>reset(clone(topic.lernPfad)));
    $("#pd-empty").onclick=()=>reset({...defaultPath(topic,blocks),stations:[]});
    $("#pd-add").onclick=()=>{const b=known.get($("#pd-add-select").value);if(!b||chosen.has(b.id))return;draft.stations.push({blockId:b.id,level:"all",minutes:b.minutes,requires:[]});change();draw();};
    root.querySelectorAll("[data-index]").forEach(el=>{
      const i=Number(el.dataset.index),s=draft.stations[i],b=known.get(s.blockId);
      el.querySelectorAll("[data-action]").forEach(button=>button.addEventListener("click",()=>{
        const action=button.dataset.action;
        if(action==="remove"){draft.stations.splice(i,1);for(const x of draft.stations)x.requires=arr(x.requires).filter(id=>id!==s.blockId);}
        else if(action==="all-tasks"){delete s.taskIds;}
        else {const j=i+(action==="up"?-1:1);if(j<0||j>=draft.stations.length)return;[draft.stations[i],draft.stations[j]]=[draft.stations[j],draft.stations[i]];}
        change();draw();
      }));
      el.querySelectorAll("[data-field]").forEach(input=>input.addEventListener("change",e=>{const k=input.dataset.field;s[k]=k==="minutes"?Number(e.target.value):e.target.value;change();check();}));
      el.querySelectorAll("[data-require]").forEach(input=>input.addEventListener("change",()=>{s.requires=input.checked?[...arr(s.requires),input.dataset.require]:arr(s.requires).filter(id=>id!==input.dataset.require);change();check();}));
      el.querySelectorAll("[data-task]").forEach(input=>input.addEventListener("change",()=>{s.taskIds=[...el.querySelectorAll("[data-task]:checked")].map(x=>x.dataset.task);change();check();}));
    });
    const save=activate=>{if(validatePath(draft,topic,blocks).length)return;store.set(customPathKey(topic.id),clone(draft));dirty=false;status("Lernpfad lokal gespeichert.");if(activate){store.set(pathModeKey(topic.id),"local");location.hash="#/t/"+encodeURIComponent(topic.id)+"/lernpfad";}};
    $("#pd-save").onclick=()=>save(false);$("#pd-use").onclick=()=>save(true);$("#pd-export").onclick=()=>{if(!validatePath(draft,topic,blocks).length)download();};
    $("#pd-import").addEventListener("change",async e=>{const file=e.target.files?.[0],current=topic?.id;if(!file||!guard())return;try{if(file.size>500000)throw Error("Datei zu gross.");const config=JSON.parse(await file.text());if(!stillHere()||topic?.id!==current)return;const errs=validatePath(config,topic,blocks);if(errs.length)throw Error(errs.join(" "));draft=clone(config);change();draw();}catch(e){status("Import nicht möglich: "+e.message);}});
    check();
  };
  const load=async()=>{
    const n=++token;topic=null;draft=null;dirty=false;$("#pd-editor").textContent="Lernbausteine werden geladen …";
    if(!selected){status("Keine fertigen Lernpakete vorhanden.");return;}
    try{const t=await loadTopic(selected.id);if(!stillHere()||n!==token)return;if(!t)throw Error("Thema nicht gefunden.");topic=t;blocks=buildBlocks(t,deck(t));const old=store.get(customPathKey(t.id),null);
      if(old&&!validatePath(old,t,blocks).length)draft=clone(old);
      else if(t.lernPfad&&!validatePath(t.lernPfad,t,blocks).length)draft=clone(t.lernPfad);
      else draft=defaultPath(t,blocks);
      status(old&&validatePath(old,t,blocks).length?"Gespeicherter Pfad ist veraltet und bleibt bis zum Speichern eines neuen Entwurfs erhalten.":old?"Lokaler Lernpfad geladen.":"Neuer Entwurf geladen.");draw();
    }catch(e){if(stillHere()&&n===token)status("Lernpaket konnte nicht geladen werden: "+e.message);}
  };
  $("#pd-topic").addEventListener("change",e=>{if(!guard()){e.target.value=selected.id;return;}selected=ready.find(t=>t.id===e.target.value);load();});
  await load();
}
const arr=x=>Array.isArray(x)?x:[];
