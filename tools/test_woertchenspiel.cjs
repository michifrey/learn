const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const source=fs.readFileSync(path.join(root,'assets/woertchenspiel.js'),'utf8');
const randomMath=Object.create(Math);randomMath.random=()=>.99999;
const callbacks={};const ctx={Math:randomMath,console,window:{addEventListener:(n,cb)=>callbacks[n]=cb}};vm.createContext(ctx);
vm.runInContext(source.replace(/export /g,'')+'\nthis.api={normalizeWord,checkWord,parseWordList,progressId,nextProgress,selectRound,matchingWords,decksForUnit,chooseVoice,renderWordGame};',ctx);
const a=ctx.api;
const word={id:'ecole',de:'die Schule',foreign:'l’école'};
assert(a.checkWord("L'ÉCOLE!",word).ok);assert(!a.checkWord("l'ecole",word).ok);assert(a.checkWord("l'ecole",word).accent);assert(a.checkWord('die Schule',word,'reverse').ok);
assert(a.checkWord('la soeur',{foreign:'la sœur'}).ok);assert(a.checkWord('colour',{foreign:'color',alternatives:['colour']}).ok);assert(!a.checkWord('',word).ok);assert(a.checkWord('',word).empty);
assert(!a.checkWord('book',{foreign:'the book'}).ok);assert(a.checkWord('the   book',{foreign:'the book'}).ok);
const parsed=a.parseWordList('der Hund; a dog | the dog; 🐕\ndie Katze; a cat; 🐈');assert.equal(parsed.length,2);assert.equal(parsed[0].alternatives[0],'the dog');assert.equal(a.parseWordList('der Hund\ta dog\ndie Katze\ta cat').length,2);
for(const raw of ['der Hund; a dog','Hund','Hund;\nKatze; cat','Hund; dog; x; y\nKatze; cat',Array.from({length:201},(_,i)=>i+'; x').join('\n')])assert.throws(()=>a.parseWordList(raw));
assert.throws(()=>a.parseWordList('Hund; dog\nHund; dog'));assert.equal(a.parseWordList('Hund; dog\nHund; dog\nKatze; cat').length,2);
const p=a.nextProgress(null,false,1000);assert.equal(p.streak,0);assert.equal(p.due,1000);const p1=a.nextProgress(p,true,1000);assert.equal(p1.due,1000+86400000);assert.equal(a.nextProgress(p1,true,1000).due,1000+3*86400000);
const words=[{id:'due'},{id:'new'},{id:'later'},{id:'weak'}],progress={};progress[a.progressId('d',words[0],'write','forward')]={streak:1,due:0};progress[a.progressId('d',words[2],'write','forward')]={streak:1,due:999999};progress[a.progressId('d',words[3],'write','forward')]={streak:0,due:0};assert.equal(a.selectRound(words,progress,'d','write','forward',1,1000)[0].id,'weak');assert.equal(a.selectRound(words,progress,'d','write','reverse',4,1000).length,4);
assert.equal(a.matchingWords([{de:'du',foreign:'you'},{de:'ihr',foreign:'you'},{de:'ich',foreign:'I'}]).length,2);
const voices=[{lang:'en-US',name:'US'},{lang:'fr-FR',name:'FR'},{lang:'en-GB',name:'UK'}];assert.equal(a.chooseVoice(voices,'en').name,'UK');assert.equal(a.chooseVoice(voices,'fr').name,'FR');assert.equal(a.chooseVoice([{lang:'de-DE'}],'fr'),null);
class El{
 constructor(attrs=''){this.value=attrs.match(/\bvalue="([^"]*)"/)?.[1]??'';this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.handlers={};this.dataset={};this.innerHTML='';this.textContent='';this.selectionStart=0;this.selectionEnd=0;for(const m of attrs.matchAll(/\bdata-([\w-]+)="([^"]*)"/g))this.dataset[m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=m[2];}
 addEventListener(n,cb){this.handlers[n]=cb;}click(){if(!this.disabled&&!this.hidden)this.handlers.click?.({target:this});}change(){this.handlers.change?.({target:this});}focus(){}select(){}setSelectionRange(s,e){this.selectionStart=s;this.selectionEnd=e;}
}
class Root{
 constructor(){this.isConnected=true;}
 set innerHTML(html){this.html=html;this.nodes=new Map();this.data=[];for(const m of html.matchAll(/<([a-z]+)\b([^>]*)>/g)){const el=new El(m[2]),id=m[2].match(/\bid="([^"]+)"/)?.[1];if(m[1]==='select'){const inner=html.slice(m.index+m[0].length).split('</select>')[0],opts=[...inner.matchAll(/<option\b([^>]*)>/g)],opt=opts.find(m=>/\bselected\b/.test(m[1]))??opts[0];el.value=opt?.[1].match(/value="([^"]*)"/)?.[1]??'';}if(id)this.nodes.set('#'+id,el);if(Object.keys(el.dataset).length)this.data.push(el);}}
 get innerHTML(){return this.html;}querySelector(s){return this.nodes.get(s);}querySelectorAll(s){const key=s.match(/^\[data-([\w-]+)\]$/)?.[1]?.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return key?this.data.filter(e=>key in e.dataset):[];}
}
const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},spoken=[],events={};
const speech={getVoices:()=>voices,cancel(){},speak:u=>spoken.push(u),addEventListener:(n,f)=>events[n]=f,removeEventListener:(n)=>delete events[n]};class Utterance{constructor(s){this.text=s;}}
const env={storage,speech,Utterance};
const en=JSON.parse(fs.readFileSync(path.join(root,'content/themen/englisch-double-decker-3-woerter.json'),'utf8')),fr=JSON.parse(fs.readFileSync(path.join(root,'content/themen/franz-dis-donc-5-woerter.json'),'utf8'));
const el=new Root(),get=id=>el.querySelector('#'+id),mode=k=>el.querySelectorAll('[data-words-mode]').find(e=>e.dataset.wordsMode===k).click();
a.renderWordGame(en,el,{},env);assert.equal(spoken.length,0);assert(get('words-start'));assert.equal(en.lernspiel.pakete.filter(p=>!p.schulmaterial).length,9);get('words-start').click();get('words-check').click();assert(get('words-feedback').textContent.includes('zuerst'));get('words-answer').value='an elephant';get('words-check').click();assert(get('words-next').hidden===false);get('words-check').handlers.click();assert.equal(JSON.parse(memory.get('learn:words:v1:en')).progress['en-animals:write:forward:en-animals-1'].correct,1);get('words-next').click();get('words-hint').click();get('words-answer').value='a giraffe';get('words-check').click();assert(get('words-feedback').textContent.includes('noch einmal'));get('words-home').click();
mode('cards');get('words-start').click();get('words-flip').click();assert(!get('words-card-back').hidden);get('words-home').click();
mode('match');get('words-start').click();const left=el.querySelectorAll('[data-pair-left]')[0].dataset.pairLeft,right=el.querySelectorAll('[data-pair-right]')[1].dataset.pairRight;
el.querySelectorAll('[data-pair-left]').find(e=>e.dataset.pairLeft===left).click();el.querySelectorAll('[data-pair-right]').find(e=>e.dataset.pairRight===right).click();assert(get('words-feedback').textContent.includes('noch nicht'));
const ids=el.querySelectorAll('[data-pair-left]').map(e=>e.dataset.pairLeft);for(const id of ids){el.querySelectorAll('[data-pair-left]').find(e=>e.dataset.pairLeft===id).click();el.querySelectorAll('[data-pair-right]').find(e=>e.dataset.pairRight===id).click();}get('words-match-finish').click();assert(el.innerHTML.includes('Schwierige Wörter'));get('words-home').click();
mode('listen');get('words-start').click();assert(!el.innerHTML.includes('<h3 lang'));assert.equal(spoken.length,0);get('words-audio').click();assert.equal(spoken.at(-1).lang,'en-GB');assert.equal(spoken.at(-1).voice.name,'UK');assert(spoken.at(-1).text);get('words-home').click();
get('words-title').value='<img src=x onerror=alert(1)>';get('words-import').value='der Hund; a dog; 🐕\ndie Katze; a cat; 🐈';get('words-save-list').click();assert(el.innerHTML.includes('&lt;img'));assert(!el.innerHTML.includes('<img src=x'));assert.equal(JSON.parse(memory.get('learn:words:v1:en')).decks.length,1);get('words-export').click();assert(get('words-export-text').value.includes('der Hund; a dog'));
const restored=new Root();a.renderWordGame(en,restored,{},env);assert(restored.innerHTML.includes('&lt;img'));assert(restored.innerHTML.includes('Eigene Schulwörter'));
a.renderWordGame(fr,el,{},env);get('words-deck').value='fr-family';get('words-deck').change();get('words-start').click();get('words-answer').value='la mere';get('words-check').click();assert(get('words-feedback').textContent.includes('Akzente'));assert(get('words-next').hidden);get('words-answer').value='la mère';get('words-check').click();assert(get('words-feedback').textContent.includes('noch einmal'));get('words-home').click();get('words-start').click();get('words-answer').value='la m';get('words-answer').selectionStart=4;get('words-answer').selectionEnd=4;el.querySelectorAll('[data-accent]').find(e=>e.dataset.accent==='è').click();assert.equal(get('words-answer').value,'la mère'.slice(0,5));get('words-home').click();
const silent=new Root();a.renderWordGame(fr,silent,{}, {storage,speech:{getVoices:()=>[],cancel(){},addEventListener(){}}});assert(silent.querySelectorAll('[data-words-mode]').find(e=>e.dataset.wordsMode==='listen').disabled);assert(silent.innerHTML.includes('keine passende Stimme'));
assert(memory.has('learn:words:v1:fr'));assert.equal(JSON.parse(memory.get('learn:words:v1:fr')).decks.length,0);
const index=JSON.parse(fs.readFileSync(path.join(root,'content/index.json'),'utf8'));
for(const [id,topic] of [['englisch-double-decker-3-woerter',en],['franz-dis-donc-5-woerter',fr]]){const t=index.themen.find(t=>t.id===id);assert.equal(t.klasse,5);assert.equal(t.startTab,'spiel');assert.equal(topic.lernzielBasis,'selbst-formuliert');assert.equal(topic.lernspiel.pakete.filter(p=>!p.schulmaterial).flatMap(p=>p.words).length,180);assert(topic.lernspiel.hinweis.includes('keine offizielle'));}
console.log('✓ Word games: accents/articles, Unicode, import validation, alternatives, local persistence, separate languages, retrieval scheduling, failed/hinted answers, matching, audio language/no autoplay, no-voice fallback and safe HTML.');

// Unit scaffolds never pretend an empty unit is a playable word list.
for(const topic of [en,fr]){
 assert.equal(topic.lernspiel.units.length,6);
 assert.deepEqual(topic.lernspiel.units.map(u=>u.nummer),[1,2,3,4,5,6]);
 assert(topic.lernspiel.unitQuelle.url.startsWith('https://'));
 for(const pack of topic.lernspiel.pakete) for(const id of pack.unitIds) assert(topic.lernspiel.units.some(u=>u.id===id));
}
assert.equal(en.lernspiel.units[5].titel,'Stars and planets');
assert.equal(fr.lernspiel.units[5].titel,'Drôles d’images!');
assert.equal(a.decksForUnit(en.lernspiel.pakete,'en-u2')[0].id,'en-u2-schule-instrumente');
assert.equal(a.decksForUnit(fr.lernspiel.pakete,'fr-u2')[0].id,'fr-u2-schule-familie');
const emptyFr=JSON.parse(JSON.stringify(fr));emptyFr.lernspiel.pakete=emptyFr.lernspiel.pakete.filter(p=>!p.unitTraining&&!p.schulmaterial);
a.renderWordGame(emptyFr,el,{},env);
el.querySelectorAll('[data-word-unit]').find(e=>e.dataset.wordUnit==='fr-u6').click();
assert(get('words-start').disabled);assert(el.innerHTML.includes('Hier fehlt noch die Schulwortliste'));assert.equal(get('words-unit-id').value,'fr-u6');
get('words-title').value='Kleidung';get('words-import').value='der Hut; le chapeau; 🎩\nder Rock; la jupe; 👗';get('words-save-list').click();
assert(!get('words-start').disabled);assert(el.innerHTML.includes('2 eigene Schulwörter'));assert.equal(JSON.parse(memory.get('learn:words:v1:fr')).decks[0].unitId,'fr-u6');
get('words-start').click();assert(el.innerHTML.includes('Kleidung'));get('words-home').click();
el.querySelectorAll('[data-word-unit]').find(e=>e.dataset.wordUnit==='fr-u4').click();assert(get('words-start').disabled);assert(!el.innerHTML.includes('Kleidung (2)'));
get('words-all-units').click();assert(el.innerHTML.includes('Kleidung (2)'));assert(!get('words-start').disabled);
const unitRestored=new Root();a.renderWordGame(fr,unitRestored,{},env);unitRestored.querySelectorAll('[data-word-unit]').find(e=>e.dataset.wordUnit==='fr-u6').click();assert(!unitRestored.querySelector('#words-start').disabled);assert(unitRestored.innerHTML.includes('2 eigene Schulwörter'));
// Legacy custom lists without unitId remain available in the all-pack view.
assert(a.decksForUnit([{custom:true,id:'legacy',words:[]}],'').length===1);
assert(a.decksForUnit([{custom:true,id:'legacy',words:[]}],'fr-u1').length===0);
console.log('✓ Unit scaffold: six ordered units per book, source references, thematic packs, empty-unit guard, assigned import, restore and legacy packs.');

// Every published unit has its own playable practice pack and working alternatives.
for(const topic of [en,fr]){
 const game=topic.lernspiel;
 for(const unit of game.units){
  const pack=game.pakete.find(p=>p.unitTraining&&p.unitIds.includes(unit.id));
  assert(pack,unit.id);assert.equal(pack.words.length,24);assert.equal(a.matchingWords(pack.words).length,24);
  const unique=new Set();
  for(const word of pack.words){
   assert(!unique.has(word.id));unique.add(word.id);assert(word.emoji);assert(a.checkWord(word.foreign,word).ok);assert(a.checkWord(word.de,word,'reverse').ok);
   for(const alt of word.alternatives)assert(a.checkWord(alt,word).ok);
  }
  a.renderWordGame(topic,el,{},env);el.querySelectorAll('[data-word-unit]').find(e=>e.dataset.wordUnit===unit.id).click();
  assert(!get('words-start').disabled);assert(el.innerHTML.includes('24 eigene Trainingswörter'));
  assert.equal(get('words-deck').value,unit.id==='fr-u6'?JSON.parse(memory.get('learn:words:v1:fr')).decks[0].id:a.decksForUnit(game.pakete,unit.id)[0].id);
  get('words-start').click();assert(get('words-answer'));get('words-home').click();
 }
}
const frUnit6=fr.lernspiel.pakete.find(p=>p.id==='fr-u6-training');assert(a.checkWord('le tee-shirt',frUnit6.words.find(w=>w.foreign==='le t-shirt')).ok);
const enUnit3=en.lernspiel.pakete.find(p=>p.id==='en-u3-training');assert(a.checkWord('soccer',enUnit3.words.find(w=>w.foreign==='football')).ok);
const enUnit2=en.lernspiel.pakete.find(p=>p.id==='en-u2-training');assert(a.checkWord('to practice',enUnit2.words.find(w=>w.foreign==='to practise')).ok);
console.log('✓ Filled units: 12 playable packs × 24 words, unique pairs, accepted alternatives, preserved custom-list priority and legacy progress.');

// Exact current materials are separate from preserved general-training packs.
assert(a.checkWord('das Mädchen',{de:'die Tochter',deAlternatives:['das Mädchen'],foreign:'la fille'},'reverse').ok);
assert(!a.checkWord('der Sohn',{de:'die Tochter',deAlternatives:['das Mädchen'],foreign:'la fille'},'reverse').ok);
for(const [topic,expectedCount,expectedUnits] of [[fr,55,['fr-u2']],[en,105,['en-u2','en-u3']]]){
 const game=topic.lernspiel,school=game.pakete.filter(p=>p.schulmaterial);
 assert.equal(school.flatMap(p=>p.words).length,expectedCount);assert.deepEqual(game.aktuelleUnits,expectedUnits);
 for(const p of school){assert(p.quelle.scanSeiten.length);assert(p.hinweis);assert.equal(a.matchingWords(p.words).length,p.words.length);for(const w of p.words){assert(a.checkWord(w.foreign,w).ok);for(const variant of w.alternatives)assert(a.checkWord(variant,w).ok);for(const variant of w.deAlternatives??[])assert(a.checkWord(variant,w,'reverse').ok);}}
 a.renderWordGame(topic,el,{},env);assert(el.innerHTML.includes('Aus deinen Schulunterlagen'));
 for(const id of expectedUnits){el.querySelectorAll('[data-word-unit]').find(e=>e.dataset.wordUnit===id).click();const first=a.decksForUnit(game.pakete,id)[0];assert.equal(get('words-deck').value,first.id);assert(el.innerHTML.includes(first.hinweis));assert(!get('words-start').disabled);get('words-start').click();assert(get('words-answer'));get('words-home').click();}
}
const exactFr=fr.lernspiel.pakete.find(p=>p.id==='fr-u2-schule-familie');
assert(a.checkWord('la maman',exactFr.words.find(w=>w.foreign==='la mère')).ok);
assert(a.checkWord('la soeur',exactFr.words.find(w=>w.foreign==='la sœur')).ok);
assert(!a.checkWord('le pere',exactFr.words.find(w=>w.foreign==='le père')).ok);
assert.equal(en.schulmaterial.buchzieleMusic.length,6);
for(const topic of [en,fr]){const newGoals=topic.lernziele.slice(4);assert.equal(newGoals.length,4);for(const z of newGoals)assert(topic.uebungen.some(a=>a.lernziel===z.id));}
console.log('✓ School scans: 55 French / 105 English words, separate source labels, current-unit buttons, source-first selection, custom-list priority, reverse synonyms and grammar coverage.');
