const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.pdf':'application/pdf','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
  for(const [width,height] of [[1440,900],[834,1112],[390,844],[320,720]]){
   const page=await browser.newPage({viewport:{width,height},colorScheme:width===390?'dark':'light'});
   // Test only local assets; no external font/video dependencies in smoke tests.
   await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await page.addInitScript(()=>{if(!localStorage.getItem('learn:v1'))localStorage.setItem('learn:v1',JSON.stringify({profile:{klasse:8,stufe:'bez'},learnersV2:[{id:'legacy',name:'Testprofil'},{id:'p1',name:'Zweites Profil'}],'learner:p1:profile':{klasse:5}}));});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const check=async(area,nav,heading)=>{
    await page.waitForFunction(({area,nav})=>document.documentElement.dataset.workspace===area&&document.querySelector('[data-workspace-nav="'+area+'"] [data-nav="'+nav+'"]')?.getAttribute('aria-current')==='page',{area,nav});
    if(heading)await page.locator('#view h1').filter({hasText:heading}).first().waitFor({state:'visible'});
    assert.equal(await page.locator('[data-workspace-nav]:visible').count(),1);
    assert.equal(await page.locator('.ux-workspaces a[data-workspace="'+area+'"]').getAttribute('aria-current'),'true');
    const size=await page.evaluate(()=>({actual:document.documentElement.scrollWidth,visible:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+2?[...document.querySelectorAll('#view *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,8).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right)})):[]}));
    assert(size.actual<=size.visible+2,'Horizontal page overflow at '+width+' '+new URL(page.url()).hash+' '+JSON.stringify(size));
    assert(await page.locator('[data-workspace-nav="'+area+'"] [data-nav="'+nav+'"]').isVisible());
   };
   await page.goto(origin+'/#/');await check('learn','home','Was lernst du heute');
   await page.locator('[data-nav="mein-lernen"]').click();await check('learn','mein-lernen','Mein Lernen');
   await page.locator('#lp-dashboard-data .lp-stats').waitFor({state:'visible'});
   assert.equal(await page.locator('#view a[href="#/studio"],#view a[href="#/curriculum"],#view a[href="#/designer"],#view a[href="#/sicherung"]').count(),0);
   await page.locator('[data-nav="missionen"]').click();await check('learn','missionen','Kleine Schritte, grosses Wissen');
   await page.locator('.mission-goal').waitFor({state:'visible'});
   await page.locator('input[name="mission-target"][value="5"]').check();
   await page.locator('.mission-goal progress[max="5"]').waitFor({state:'visible'});
   await page.reload();await page.locator('.mission-goal progress[max="5"]').waitFor({state:'visible'});
   assert(await page.locator('input[name="mission-target"][value="5"]').isChecked());
   await page.locator('.ux-workspaces a[data-workspace="family"]').click();await check('family','family','Deine Familie beim Lernen begleiten');
   await page.locator('[data-nav="profile"]').click();await check('family','profile','Lernprofile');
   assert.equal(await page.locator('#family-person option').count(),2);
   await page.locator('[data-nav="sicherung"]').click();await check('family','sicherung','Profile sichern und wiederherstellen');
   await page.locator('.ux-workspaces a[data-workspace="studio"]').click();await check('studio','redaktion','Lerninhalte gestalten');
   await page.locator('[data-nav="curriculum"]').click();await check('studio','curriculum','Lehrplan und Lernpakete');
   await page.locator('#cc-data .cc-ref').first().waitFor({state:'visible'});
   await page.goBack();await check('studio','redaktion','Lerninhalte gestalten');
   await page.goto(origin+'/#/t/mathe-pythagoras/lernpfad');await check('learn','home','Pythagoras');
   await page.locator('#lp-mode').waitFor({state:'visible'});
   await page.goto(origin+'/#/mathe-tricks');await check('learn','trainieren');
   await page.locator('#view h1').waitFor({state:'visible'});
   await page.locator('[data-nav="trainieren"]').click();await check('learn','trainieren','Training');
   await page.locator('#view a[href="#/training/pythagoras"]').waitFor({state:'visible'});
   assert.equal(await page.locator('#view .train-group').count(),3);
   await page.locator('#view a[href="#/training/pythagoras"]').click();
   await check('learn','trainieren','Pythagoras-Training');
   await page.locator('[data-mode="level"]').click();
   await page.locator('svg.lt-figure').waitFor({state:'visible'});
   const sides=(await page.locator('#lt-prompt').textContent()).match(/\d+/g).map(Number);
   await page.locator('#lt-input').fill('0');
   await page.getByRole('button',{name:'Prüfen',exact:true}).click();
   assert((await page.locator('#lt-feedback').textContent()).includes('versuche es nochmals'));
   assert(await page.locator('#lt-input').isEnabled());
   await page.locator('#lt-input').fill(String(Math.hypot(...sides)));
   await page.getByRole('button',{name:'Prüfen',exact:true}).click();
   assert((await page.locator('#lt-feedback').textContent()).includes('Richtig nach Unterstützung'));
   await page.locator('#lt-next').click();
   assert((await page.locator('.lt-progress').textContent()).includes('Aufgabe 2'));
   await page.goto(origin+'/#/training/mathe-tricks');await check('learn','trainieren','Math-Challenge');
   await page.locator('[data-mode="level"]').click();
   await page.locator('#lt-input').fill('abc');
   await page.getByRole('button',{name:'Prüfen',exact:true}).click();
   assert((await page.locator('#lt-feedback').textContent()).includes('Gib eine Zahl ein'));
   await page.locator('#lt-hint').click();
   assert(await page.locator('#lt-input').isEnabled());
   await page.locator('#lt-solution').click();
   assert((await page.locator('#lt-feedback').textContent()).includes('Lösungsweg'));
   await page.locator('#lt-end').click();
   await page.locator('.lt-summary').waitFor({state:'visible'});
   await page.goto(origin+'/#/lernspiele/englisch-double-decker-3-woerter');await check('learn','trainieren','Lernspiele');
   await page.locator('[data-mode="match"]').click();
   await page.locator('.lg-match').waitFor({state:'visible'});
   const ids=await page.locator('[data-side="q"]').evaluateAll(els=>els.map(e=>e.dataset.tile));
   assert(ids.length>=3);
   for(const id of ids){
    await page.locator('[data-side="q"][data-tile="'+id+'"]').click();
    await page.locator('[data-side="a"][data-tile="'+id+'"]').click();
    await page.locator('#lg-next').click();
   }
   await page.locator('#lg-game h2').filter({hasText:'Runde abgeschlossen'}).waitFor({state:'visible'});
   const round=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(round.mode,'match');assert.equal(round.total,ids.length);
   await page.locator('#lg-menu').click();await page.locator('[data-mode="memory"]').click();
   assert.equal(await page.locator('.lg-memory .lg-tile').count(),8);
   assert.equal(await page.locator('.lg-memory .lg-tile span').first().textContent(),'?');
   await page.goto(origin+'/#/missionen');await page.locator('.mission-tile').filter({hasText:'Spielen'}).waitFor({state:'visible'});
   assert.equal(await page.locator('.mission-tile').filter({hasText:'Spielen'}).locator('.mission-count').textContent(),'1');
   await page.goto(origin+'/#/lernspiele/franz-dis-donc-5-woerter');
   await page.locator('[data-mode="word"]').click();
   await page.locator('#lg-word-form').waitFor({state:'visible'});
   for(const field of await page.locator('#lg-word-form input').all())await field.fill('zzzz');
   await page.locator('#lg-word-form button[type="submit"]').click();
   await page.locator('.lg-feedback').filter({hasText:'Noch nicht richtig'}).waitFor({state:'visible'});
   await page.locator('#lg-next').click();
   await page.goto(origin+'/#/lernspiele/rzg-napoleon');await page.locator('[data-mode="timeline"]').click();
   const chronology=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-napoleon.json'),'utf8')).spielChronologie;
   const events=await page.locator('[data-event]').evaluateAll(els=>els.map(e=>e.dataset.event));
   const order=chronology.filter(e=>events.includes(e.id)).sort((a,b)=>a.date.localeCompare(b.date));
   assert.equal(order.length,6);
   for(const event of order){await page.locator('[data-event="'+event.id+'"]').click();await page.locator('#lg-next').click();}
   await page.locator('#lg-game h2').filter({hasText:'Runde abgeschlossen'}).waitFor({state:'visible'});
   const timelineRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(timelineRound.mode,'timeline');assert.equal(timelineRound.correct,6);
   await page.goto(origin+'/#/science/atom');await check('learn','trainieren','Atom- und Periodensystem-Labor');
   await page.locator('#sx-drawing svg').waitFor({state:'visible'});
   await page.locator('[data-value="p"]').fill('8');
   assert((await page.locator('#sx-element-name').textContent()).includes('Sauerstoff'));
   await page.locator('[data-value="n"]').fill('8');
   await page.locator('[data-value="e"]').fill('8');
   assert((await page.locator('#sx-mass').textContent()).includes('A = 16'));
   assert((await page.locator('#sx-charge').textContent()).includes('Ladung: 0'));
   await page.locator('[data-lab="pse"]').click();
   assert.equal(await page.locator('[data-element]').count(),118);
   await page.locator('#pse-search').fill('Oganesson');assert.equal(await page.locator('#pse-detail h2').textContent(),'Oganesson');await page.locator('#pse-search').fill('');await page.locator('[data-element="9"]').click();assert((await page.locator('#pse-detail').textContent()).includes('CaF₂'));
   await page.locator('[data-element="11"]').click();
   assert((await page.locator('#sx-main').textContent()).includes('Natrium'));
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const ms=await page.evaluate(async()=>{const {makeMissions}=await import('./assets/science-explorer.js?v=2');return makeMissions('pse',()=>0.1);});
   await page.locator('#sx-start').click();
   for(const m of ms){
    if(m.type==='element')await page.locator('[data-element="'+m.answer+'"]').click();
    else await page.locator('[data-option="'+m.options.indexOf(m.answer)+'"]').click();
    await page.locator('#sx-next').click();
   }
   await page.locator('#sx-main h2').filter({hasText:'Alle fünf Missionen geschafft'}).waitFor({state:'visible'});
   const science=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(science.mode,'science');assert.equal(science.correct,5);
   await page.goto(origin+'/#/chemielabor/molecule');await check('learn','trainieren','Chemielabor');
   await page.locator('#ch-selection').selectOption('3');
   await page.locator('[data-atom="H"][data-change="1"]').click();await page.locator('[data-atom="H"][data-change="1"]').click();await page.locator('[data-atom="O"][data-change="1"]').click();
   await page.locator('#ch-check').click();assert.equal(await page.locator('.sx-feedback').textContent(),'Richtig!');
   await page.locator('[data-ch-mode="balance"]').click();
   await page.locator('[data-cidx="0"][data-change="1"]').click();await page.locator('[data-cidx="2"][data-change="1"]').click();
   await page.locator('#ch-check').click();assert.equal(await page.locator('.sx-feedback').textContent(),'Richtig!');
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const chem=await page.evaluate(async()=>{const {sampleLab}=await import('./assets/chemistry-lab.js?v=1');return sampleLab('balance',()=>0.1);});
   await page.locator('#ch-start').click();
   for(const r of chem){for(let i=0;i<r.solution.length;i++)for(let n=1;n<r.solution[i];n++)await page.locator('[data-cidx="'+i+'"][data-change="1"]').click();await page.locator('#ch-check').click();await page.locator('#ch-next').click();}
   await page.locator('#ch-main h2').filter({hasText:'Alle fünf Chemie-Missionen geschafft'}).waitFor({state:'visible'});
   const chemRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(chemRound.mode,'chemistry');assert.equal(chemRound.correct,5);
   await page.goto(origin+'/#/weltraumlabor/moon');await check('learn','trainieren','Weltraumlabor');
   await page.locator('[data-sp-choice="4"]').click();
   assert((await page.locator('#sp-info').textContent()).includes('Vollmond'));
   assert((await page.locator('#sp-info').textContent()).includes('100 %'));
   await page.locator('[data-sp-mode="seasons"]').click();
   await page.locator('[data-sp-choice="1"]').click();
   await page.locator('#sp-lat').fill('80');
   assert((await page.locator('#sp-info').textContent()).includes('24.0 Stunden'));
   await page.locator('[data-sp-choice="3"]').click();
   assert((await page.locator('#sp-info').textContent()).includes('0.0 Stunden'));
   const space=await page.evaluate(async()=>{const {missions}=await import('./assets/space-explorer.js?v=1');return missions('seasons');});
   await page.locator('#sp-start').click();
   for(const q of space){await page.locator('[data-sp-choice="'+q.answer+'"]').click();await page.locator('#sp-check').click();await page.locator('#sp-next').click();}
   await page.locator('#sp-main h2').filter({hasText:'Alle fünf Weltraum-Missionen geschafft'}).waitFor({state:'visible'});
   const spaceRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(spaceRound.mode,'space');assert.equal(spaceRound.correct,5);
   await page.goto(origin+'/#/pflanzenlabor/photo');await check('learn','trainieren','Pflanzenlabor');
   assert.equal(await page.locator('#plant-scene [data-plant-sugar]').count(),1);
   await page.locator('[data-pl-input="light"]').focus();
   await page.locator('[data-pl-input="light"]').selectOption('0');
   assert((await page.locator('.pl-visual').textContent()).includes('Fotosynthese im Modell: keine'));
   assert.equal(await page.locator('#plant-scene [data-plant-sugar]').count(),0);
   assert(await page.locator('[data-pl-input="light"]').evaluate(input=>input===document.activeElement));
   await page.locator('[data-pl-mode="osmosis"]').click();
   assert((await page.locator('.pl-visual').textContent()).includes('nach rechts'));
   await page.locator('[data-pl-input="right"]').selectOption('1');
   assert((await page.locator('.pl-visual').textContent()).includes('Kein Netto-Wassertransport'));
   assert.equal(await page.locator('#plant-scene [data-plant-osmosis]').getAttribute('data-plant-osmosis'),'none');
   await page.locator('[data-pl-input="left"]').selectOption('3');
   assert.equal(await page.locator('#plant-scene [data-plant-osmosis]').getAttribute('data-plant-osmosis'),'left');
   await page.locator('[data-pl-mode="water"]').click();
   await page.locator('[data-pl-input="stomata"]').selectOption('0');
   assert.equal(await page.locator('#plant-scene [data-plant-transport]').getAttribute('data-plant-transport'),'0');
   await page.locator('#pl-reset').click();
   assert.equal(await page.locator('#plant-scene [data-plant-stomata]').getAttribute('data-plant-stomata'),'15');
   await page.locator('[data-pl-input="soil"]').selectOption('0');
   assert((await page.locator('.pl-visual').textContent()).includes('Wasserangebot kleiner'));
   await page.locator('[data-pl-mode="growth"]').click();
   assert((await page.locator('.pl-visual').textContent()).includes('Pflanze A: 21 · Pflanze B: 7'));
   await page.locator('[data-pl-input="water"]').selectOption('3');
   assert((await page.locator('.pl-visual').textContent()).includes('Pflanze A: 21 · Pflanze B: 21'));
   assert.equal(await page.locator('[data-plant-sample="B"]').getAttribute('data-plant-points'),'21');
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const plant=await page.evaluate(async()=>{const {makePlantMissions}=await import('./assets/plant-explorer.js?v=2');return makePlantMissions('growth',()=>0.1);});
   await page.locator('#pl-start').click();
   await page.locator('[data-pl-input="days"]').selectOption('0');
   assert(await page.locator('[data-pl-answer="0"]').isDisabled());
   await page.locator('#pl-reset').click();
   assert(await page.locator('[data-pl-answer="0"]').isEnabled());
   for(const q of plant){await page.locator('[data-pl-answer="'+q.answer+'"]').click();await page.locator('#pl-next').click();}
   await page.locator('#pl-main h2').filter({hasText:'Alle fünf Pflanzen-Missionen geschafft'}).waitFor({state:'visible'});
   const plantRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(plantRound.mode,'plant');assert.equal(plantRound.correct,5);
   for(const id of ["newton","centrifugal","friction","drag","pendulum","collision","lever","energy","circuit","ohm","series","magnetic","induction","doppler","interference","lens","spectrum","soundwave","buoyancy","pressure","bernoulli","gas"]){
    const apparatus={
     pressure:['Hydrostatischer Druck','h','[data-pressure-probe]','cy'],
     gas:['Gasgesetze','V','[data-gas-piston]','data-gas-piston'],
     buoyancy:['Auftrieb und archimedisches Prinzip','body','[data-buoyancy-body]','data-buoyancy-body'],
     bernoulli:['Bernoulli-Effekt','A2','[data-pipe-outlet]','data-pipe-outlet']
    }[id];
    await page.goto(origin+'/#/physiklabor/'+id);
    await page.locator('#pl-scene svg').first().waitFor({state:'visible'});
    await check('learn','trainieren');
    assert((await page.locator('#pl-stats').textContent()).trim().length>0);
    const activeLab=await page.locator('#pl-select option:checked').textContent();
    assert.equal(await page.locator('#view h1').textContent(),activeLab);
    assert(await page.locator('#pl-menu').isHidden());
    if(id==='newton'){
     await page.locator('#pl-switch').click();
     assert(await page.locator('#pl-select').isVisible());
     await page.locator('#pl-switch').click();
     assert(await page.locator('#pl-menu').isHidden());
     await page.locator('#pl-step').click();
     const distance=Number(await page.locator('[data-newton-wagon]').getAttribute('data-newton-distance'));
     await page.locator('.lab-stage [data-pl-param="F"]').fill('0');
     await page.locator('#pl-step').click();
     assert(Number(await page.locator('[data-newton-wagon]').getAttribute('data-newton-distance'))<distance);
     await page.locator('#pl-reset').click();
    }
    if(apparatus){
     const [,parameter,marker,attribute]=apparatus;
     const control=page.locator('.lab-stage [data-pl-param="'+parameter+'"]');
     const before=await page.locator(marker).getAttribute(attribute);
     const beforeStats=await page.locator('#pl-stats').textContent();
     await control.fill(await control.getAttribute('min'));
     assert.notEqual(await page.locator(marker).getAttribute(attribute),before);
     assert.notEqual(await page.locator('#pl-stats').textContent(),beforeStats);
    }
    const slider=page.locator('[data-pl-param]').first();await slider.fill(await slider.getAttribute('max'));assert(!(await page.locator('#pl-scene').innerHTML()).includes('NaN'));await page.locator('#pl-reset').click();if(await page.locator('#pl-time').count()){await page.locator('#pl-time').fill('1');await page.locator('#pl-play').click();await page.locator('#pl-play').click();}await page.locator('details summary').click();
    await page.locator('#pl-check').click();assert((await page.locator('#pl-feedback').textContent()).includes('Wähle zuerst'));
    await page.locator('[name="pl-prediction"]').first().check();await page.locator('#pl-observe').click();assert((await page.locator('#pl-observation').textContent()).includes('Ausgangswert'));
    await slider.fill(await slider.getAttribute('max'));await page.locator('#pl-observe').click();assert((await page.locator('#pl-observation').textContent()).includes('Jetzt'));
    await page.locator('#pl-check').click();assert((await page.locator('#pl-feedback').textContent()).length>10);
    if(await page.locator('#pl-step').count()){await page.locator('#pl-reset').click();await page.locator('#pl-step').click();assert.equal(Number(await page.locator('#pl-time').inputValue()),.25);}
    await page.locator('#pl-reset').click();assert.equal(await page.locator('[name="pl-prediction"]:checked').count(),0);
    if(id==='circuit'){await page.locator('[data-pl-param="closed"]').selectOption('0');assert((await page.locator('#pl-stats').textContent()).includes('0 A'));}
    if(id==='series'){await page.locator('[data-pl-param="parallel"]').selectOption('0');assert((await page.locator('#pl-value-parallel').textContent()).includes('Reihenschaltung'));}
    if(id==='soundwave'){await page.locator('[data-pl-param="medium"]').selectOption('2');assert((await page.locator('#pl-stats').textContent()).includes('Keine Ausbreitung'));}
    if(id==='induction'){
     const rig=await page.getByRole('img',{name:'Drehspule zwischen zwei Magnetpolen'}).elementHandle();
     await page.getByRole('img',{name:'Magnetischer Fluss und Spannung über der Zeit'}).waitFor({state:'visible'});
     const loop=page.locator('[data-induction-coil] polygon').first();
     const flux=page.locator('[data-induction-marker="flux"]');
     const voltage=page.locator('[data-induction-marker="voltage"]');
     const initialLoop=await loop.getAttribute('points');
     assert.equal(await page.locator('[data-induction-plane]').getAttribute('points'),initialLoop);
     assert.equal(await flux.getAttribute('cy'),'52');
     assert.equal(await voltage.getAttribute('cy'),'143');
     await page.locator('#pl-step').click();
     assert.notEqual(await loop.getAttribute('points'),initialLoop);
     assert.equal(await page.locator('[data-induction-plane]').getAttribute('points'),await loop.getAttribute('points'));
     assert.equal(await flux.getAttribute('cy'),'73');
     assert.equal(await voltage.getAttribute('cy'),'122');
     assert.equal(await flux.getAttribute('cx'),await voltage.getAttribute('cx'));
     assert((await page.locator('#pl-stats').textContent()).includes('90 °'));
     const timeInput=page.locator('#pl-time');
     await timeInput.focus();
     await timeInput.press('End');
     assert.equal(Number(await timeInput.inputValue()),4);
     assert.equal(await flux.getAttribute('cx'),'454');
     const curve=page.locator('[data-induction-curve="voltage"]');
     const points=await curve.getAttribute('points');
     await page.locator('[data-pl-param="f"]').fill('2');
     assert.notEqual(await curve.getAttribute('points'),points);
     const normalSize=await loop.getAttribute('points');
     await page.locator('[data-pl-param="A"]').fill('0.1');
     assert.notEqual(await loop.getAttribute('points'),normalSize);
     await page.locator('#pl-play').click();
     await page.waitForFunction(()=>Number(document.querySelector('#pl-time').value)>0.05);
     await page.locator('#pl-play').click();
     assert(await rig.evaluate(el=>el.isConnected),'Moving the coil must preserve the SVG element.');
     assert(await page.locator('.induction-view').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
     await rig.dispose();
    }
    assert.equal(await page.locator('#pl-scene svg[role="img"]').count(),id==='induction'?2:1);
   }
   await page.goto(origin+'/#/physiklabor/interference');
   await page.getByRole('link',{name:'Wellenwanne',exact:true}).click();
   assert(new URL(page.url()).hash.endsWith('/interference/wellenwanne'));
   await page.getByRole('img',{name:'Wellenwanne mit zwei Erregern und Messpunkt'}).waitFor({state:'visible'});
   const tankCanvas=page.locator('.ripple-tank canvas');
   const tankStat=label=>page.locator('#pl-stats > div').filter({has:page.getByText(label,{exact:true})}).locator('strong');
   const tankAmplitude=tankStat('Amplitude am Messpunkt');
   const tankHeight=tankStat('Auslenkung am Messpunkt');
   const stagePixel=()=>tankCanvas.evaluate(canvas=>Array.from(canvas.getContext('2d').getImageData(491,337,1,1).data));
   assert.equal(await tankAmplitude.textContent(),'2 rel.');
   const firstPixel=await stagePixel();
   assert.equal(firstPixel[3],255);
   await page.locator('#pl-step').click();
   assert.notDeepEqual(await stagePixel(),firstPixel);
   await page.locator('[data-pl-param="phase"]').fill('180');
   assert.equal(await tankAmplitude.textContent(),'0 rel.');
   await page.locator('#pl-step').click();
   assert.equal(await tankHeight.textContent(),'0 rel.');
   const amplitudeButton=page.getByRole('button',{name:'Amplitude anzeigen'});
   await amplitudeButton.click();
   assert.equal(await amplitudeButton.getAttribute('aria-pressed'),'true');
   assert(await page.locator('[data-ripple-legend="amplitude"]').isVisible());
   const stationaryPixel=await stagePixel();
   await page.locator('#pl-step').click();
   assert.deepEqual(await stagePixel(),stationaryPixel);
   await amplitudeButton.click();
   assert.equal(await amplitudeButton.getAttribute('aria-pressed'),'false');
   assert(await page.locator('[data-ripple-legend="height"]').isVisible());
   await page.locator('[data-pl-param="sourceB"]').selectOption('0');
   assert.equal(await tankAmplitude.textContent(),'1 rel.');
   assert.equal(await page.locator('[data-ripple-path="B"]').getAttribute('visibility'),'hidden');
   await page.locator('[data-pl-param="sourceB"]').selectOption('1');
   await page.locator('[data-pl-param="probeX"]').fill('5');
   assert.notEqual(await tankStat('Wegdifferenz B − A').textContent(),'0 cm');
   assert.notEqual(await tankAmplitude.textContent(),'0 rel.');
   assert(await page.locator('.ripple-tank').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
   await page.locator('#pl-play').click();
   await page.waitForFunction(()=>Number(document.querySelector('#pl-time').value)>0.05);
   await page.getByRole('link',{name:'Wellenkurven',exact:true}).click();
   assert(new URL(page.url()).hash.endsWith('/interference'));
   await page.locator('#pl-scene svg[aria-label="Interferenz"]').waitFor({state:'visible'});
   assert.equal(await tankCanvas.count(),0);
   assert.equal(await page.locator('#pl-time').inputValue(),'0');
   await page.goto(origin+'/#/physiklabor/circle');await check('learn','trainieren','Mechaniklabor');
   await page.locator('[data-ml-param="mass"]').fill('2');await page.locator('[data-ml-param="radius"]').fill('2');await page.locator('[data-ml-param="speed"]').fill('4');
   assert((await page.locator('#ml-stats').textContent()).includes('16.00 N'));
   await page.locator('[data-ml-view="top"]').click();
   assert.equal(await page.locator('[data-ml-view="top"]').getAttribute('aria-pressed'),'true');
   await page.locator('#ml-step').click();
   await page.locator('#ml-release').click();assert((await page.locator('#ml-stats').textContent()).includes('0.00 N'));
   assert.equal(await page.locator('[data-motion-tangent]').count(),1);
   await page.locator('#ml-time').fill('0');
   assert.equal(await page.locator('[data-motion-tether]').count(),1);
   assert((await page.locator('#ml-stats').textContent()).includes('16.00 N'));
   await page.locator('#ml-time').fill('0.5');
   assert.equal(await page.locator('[data-motion-tether]').count(),0);
   await page.locator('#ml-time').fill('1');await page.locator('#ml-reset').click();
   await page.locator('#ml-play').click();await page.waitForFunction(()=>Number(document.querySelector('#ml-time').value)>0.05);await page.locator('#ml-play').click();
   await page.goto(origin+'/#/physiklabor/coriolis');await check('learn','trainieren','Mechaniklabor');await page.locator('[data-ml-param="omega"]').fill('0');await page.locator('#ml-time').fill('2');assert((await page.locator('#ml-stats').textContent()).includes('Stillstand'));
   assert.equal(await page.locator('[data-motion-camera]').count(),2);
   assert((await page.locator('[data-motion-camera="rotating"]').textContent()).includes('Gerade Bahn'));
   await page.goto(origin+'/#/physiklabor/projectile');await check('learn','trainieren','Mechaniklabor');await page.locator('[data-ml-param="angle"]').fill('45');assert((await page.locator('#ml-stats').textContent()).includes('Wurfweite'));
   await page.goto(origin+'/#/physiklabor/reflection');await check('learn','trainieren','Physiklabor');
   await page.locator('[data-px-range="angle"]').fill('60');
   assert((await page.locator('#px-visual').textContent()).includes('Reflexionswinkel: 60°'));
   assert.equal(await page.locator('[data-px-arc]').count(),2);
   await page.locator('[data-px-mode="refraction"]').click();
   await page.locator('[data-px-select="from"]').selectOption('Glas');
   await page.locator('[data-px-select="to"]').selectOption('Luft');
   await page.locator('[data-px-range="angle"]').fill('60');
   assert((await page.locator('#px-visual').textContent()).includes('Totalreflexion'));
   assert.equal(await page.locator('[data-px-ray="refracted"]').count(),0);
   await page.locator('[data-px-mode="sound"]').click();
   await page.locator('[data-px-range="frequency"]').fill('800');
   assert((await page.locator('#px-visual').textContent()).includes('8.0 Schwingungen'));
   await page.locator('[data-px-select="medium"]').selectOption('Vakuum');
   assert((await page.locator('#px-visual').textContent()).includes('Keine Schallausbreitung im Vakuum'));
   assert.equal(await page.locator('[data-px-propagation]').count(),0);
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const physics=await page.evaluate(async()=>{const {makePhysicsMissions}=await import('./assets/physics-explorer.js?v=3');return makePhysicsMissions('sound',()=>0.1);});
   await page.locator('#px-start').click();
   await page.locator('[data-px-range="frequency"]').fill('900');
   assert(await page.locator('[data-px-answer="0"]').isDisabled());
   await page.locator('#px-reset').click();
   assert(await page.locator('[data-px-answer="0"]').isEnabled());
   for(const q of physics){await page.locator('[data-px-answer="'+q.answer+'"]').click();await page.locator('#px-next').click();}
   await page.locator('#px-main h2').filter({hasText:'Alle fünf Physik-Missionen geschafft'}).waitFor({state:'visible'});
   const physicsRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(physicsRound.mode,'physics');assert.equal(physicsRound.correct,5);
   await page.goto(origin+'/#/geoexplorer/coordinates');await check('learn','trainieren','Geografielabor');
   await page.locator('#geo-map').waitFor({state:'visible'});
   await page.locator('[data-gx-range="lat"]').fill('30');
   await page.locator('[data-gx-range="lon"]').fill('-45');
   assert((await page.locator('#gx-visual').textContent()).includes('30° N / 45° W'));
   await page.locator('[data-gx-example="1"]').click();
   assert.equal(await page.locator('#gx-position').textContent(),'47° N / 8° O');
   const map=page.locator('#geo-map');
   const mapSize=await map.boundingBox();
   await map.click({position:{x:mapSize.width/4,y:mapSize.height/2}});
   const mapLongitude=Number(await page.locator('[data-gx-range="lon"]').inputValue());
   const mapLatitude=Number(await page.locator('[data-gx-range="lat"]').inputValue());
   assert(Math.abs(mapLongitude+90)<=1);
   assert(Math.abs(mapLatitude)<=1);
   assert((await page.locator('#gx-position').textContent()).endsWith(Math.abs(mapLongitude)+'° W'));
   await page.locator('[data-gx-mode="world"]').click();
   await page.locator('[data-gx-world="9"]').click();
   assert((await page.locator('#gx-visual').textContent()).includes('Indischer Ozean'));
   await page.locator('[data-gx-mode="time"]').click();
   await page.locator('[data-gx-range="minutes"]').fill('1380');
   await page.locator('[data-gx-range="offset"]').fill('120');
   assert((await page.locator('#gx-visual').textContent()).includes('01:00 · Folgetag'));
   await page.locator('#gx-season').selectOption('july');
   assert((await page.locator('#gx-visual').textContent()).includes('2026-07-15'));
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const geo=await page.evaluate(async()=>{const {makeGeoMissions}=await import('./assets/geo-explorer.js?v=3');return makeGeoMissions('time',()=>0.1);});
   await page.locator('#gx-start').click();
   for(const q of geo){await page.locator('[data-gx-time="'+q.options.indexOf(q.answer)+'"]').click();await page.locator('#gx-next').click();}
   await page.locator('#gx-main h2').filter({hasText:'Alle fünf Geo-Missionen geschafft'}).waitFor({state:'visible'});
   const geoRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(geoRound.mode,'geo');assert.equal(geoRound.correct,5);
   await page.goto(origin+'/#/geoexplorer/climate');await check('learn','trainieren','Klima und Schweiz');
   await page.locator('#gr-climate').selectOption('3');
   assert((await page.locator('#gr-main').textContent()).includes('Wüste mit sehr spärlichem Bewuchs'));
   assert.equal(await page.locator('.gr-climate-map figcaption').textContent(),'Zentrale Sahara');
   assert.equal(await page.locator('.gr-climate-map svg circle').getAttribute('cx'),'195');
   await page.locator('#gr-climate').selectOption({label:'Nordkasachstan'});
   assert((await page.locator('#gr-main h3').textContent()).includes('Steppe'));
   await page.locator('[data-gr-mode="swiss"]').click();
   await page.locator('#gr-canton').selectOption('18');
   assert((await page.locator('#gr-main').textContent()).includes('Aarau'));
   await page.locator('#gr-main details summary').click();
   assert.equal(await page.locator('#gr-main tbody tr').count(),26);
   await page.locator('#gr-search').fill('zurich');
   assert.equal(await page.locator('#gr-main tbody tr').count(),1);
   assert((await page.locator('#gr-main tbody tr').textContent()).includes('ZH'));
   await page.locator('#gr-search').fill('London');
   assert((await page.locator('#gr-main tbody').textContent()).includes('Keine passenden Kantone'));
   await page.locator('#gr-search').fill('');
   assert.equal(await page.locator('#gr-main tbody tr').count(),26);
   await page.locator('#gr-quiz').selectOption('code');
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const regions=await page.evaluate(async()=>{const {makeRegionalMissions}=await import('./assets/geo-regions.js?v=3');return makeRegionalMissions('swiss',()=>0.1,'code');});
   await page.locator('#gr-start').click();
   assert((await page.locator('#gr-main h2').textContent()).startsWith('Welches Kürzel'));
   for(const q of regions){await page.locator('[data-gr-answer="'+q.options.indexOf(q.answer)+'"]').click();await page.locator('#gr-next').click();}
   await page.locator('#gr-main h2').filter({hasText:'Alle fünf Geo-Missionen geschafft'}).waitFor({state:'visible'});
   const regionalRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(regionalRound.mode,'geo');assert.equal(regionalRound.topic,'geo-grundlagen');assert.equal(regionalRound.correct,5);
   await page.goto(origin+'/#/geoexplorer/cantons');await check('learn','trainieren','Schweiz-Kartentrainer');
   await page.locator('#st-item').selectOption('AG');
   assert((await page.locator('#view').textContent()).includes('Aarau'));
   assert.equal(await page.locator('.st-map svg path[fill-rule="evenodd"]').count(),26);
   await page.locator('[data-st-mode="lakes"]').click();
   await page.locator('#st-item').selectOption('lakes-13');
   assert((await page.locator('#view').textContent()).includes('Hallwilersee'));
   await page.locator('[data-st-mode="aarau"]').click();
   await page.locator('#st-item').selectOption('aarau-0');
   assert((await page.locator('#view').textContent()).includes('Obertorturm'));
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const swiss=await page.evaluate(async()=>{const {questions}=await import('./assets/swiss-trainer.js?v=1'),{CANTONS}=await import('./assets/geo-regions.js?v=3');return questions('aarau',CANTONS,()=>0.1);});
   await page.locator('#st-start').click();
   for(const q of swiss){await page.locator('[data-st-answer="'+q.id+'"]').click();await page.locator('#st-next').click();}
   await page.locator('#view h2').filter({hasText:'Alle fünf Kartenmissionen geschafft'}).waitFor({state:'visible'});
   const localRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(localRound.topic,'nmg-aarau');
   await page.goto(origin+'/#/t/nmg-mission-weltraum/lernen/lz-5');await check('learn','home','Mission Weltraum');
   await page.locator('img[src*="steckbrief-merkur.svg"]').waitFor({state:'visible'});
   assert.equal(await page.locator('img[src*="steckbrief-"]').count(),8);
   await page.goto(origin+'/#/t/deutsch-blitzlesen-1/lernen');
   await page.evaluate(()=>{
    window.readingClockTest=0;window.readingAudioTrace=[];window.readingAudioRates=[];
    Object.defineProperty(performance,'now',{configurable:true,value:()=>window.readingClockTest});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,writable:true,value:class{constructor(text){this.text=text;}}});
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>[{lang:'de-CH',localService:true}],cancel(){},
     speak(utterance){
      window.readingAudioTrace.push(utterance.text);
      window.readingAudioRates.push(utterance.rate);
      if(!window.readingHoldSpeech)queueMicrotask(()=>utterance.onend?.());
     }
    }});
    window.AudioContext=class{
     state='running';currentTime=0;destination={};
     createOscillator(){return {frequency:{},connect(){},disconnect(){},start(){window.readingAudioTrace.push(null);},stop(){queueMicrotask(()=>this.onended?.());}};}
     createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
     close(){this.state='closed';return Promise.resolve();}
    };
   });
   await page.getByRole('link',{name:'Zum Lesetraining mit Silben und Hörlücken'}).click();
   await check('learn','trainieren','Lesetraining');
   await page.locator('.read-settings summary').click();
   await page.locator('[data-reading-pref="size"]').selectOption('large');
   await page.locator('[data-reading-pref="spacing"]').selectOption('wide');
   assert.equal(await page.locator('.read-app').getAttribute('data-reading-size'),'large');
   await page.locator('[data-reading-unit="silben-v1"]').click();
   assert(!(await page.locator('#reading-timed').isChecked()));
   await page.locator('#reading-start').click();
   assert.equal(await page.locator('#reading-clock').count(),0);
   await page.locator('#reading-next').click();
   assert.equal(await page.locator('[data-reading-cell="1"]').getAttribute('aria-current'),'step');
   await check('learn','trainieren','Lesetraining');
   await page.locator('#reading-unit-menu').click();
   await page.locator('#reading-timed').check();
   await page.locator('#reading-start').click();
   const count=await page.locator('[data-reading-cell]').count();
   assert.equal(await page.locator('[data-ghost]').count(),0);
   for(let i=0;i<count;i++){
    await page.evaluate(()=>{window.readingClockTest+=250;});
    await page.locator('#reading-next').click();
   }
   assert((await page.locator('.read-times').textContent()).includes('0:04,0'));
   await page.locator('#reading-repeat').click();
   assert.equal(await page.locator('[data-ghost]').getAttribute('data-reading-cell'),'0');
   await page.evaluate(()=>{window.readingClockTest+=750;});
   await page.locator('[data-reading-cell="3"][data-ghost]').waitFor();
   await page.locator('#reading-pause').click();assert(await page.locator('#reading-carpet').isHidden());
   await page.evaluate(()=>{window.readingClockTest+=2000;});
   await page.locator('#reading-pause').click();
   assert.equal(await page.locator('#reading-clock').textContent(),'0:00,7');
   await page.locator('#reading-unit-menu').click();
   assert.equal(await page.locator('#reading-carpet-select option').count(),4);
   await page.locator('#reading-carpet-select').selectOption('silben-p-t-k-v1');
   assert(!(await page.locator('#reading-ghost-info').textContent()).includes('0:04,0'));
   await page.locator('#reading-start').click();
   assert.equal((await page.locator('[data-reading-cell="0"]').textContent()).trim(),'pa');
   assert.equal(await page.locator('[data-ghost]').count(),0);
   for(let i=0;i<count;i++){
    await page.evaluate(()=>{window.readingClockTest+=500;});
    await page.locator('#reading-next').click();
   }
   assert((await page.locator('.read-times').textContent()).includes('0:08,0'));
   await page.locator('#reading-unit-menu').click();
   assert((await page.locator('#reading-ghost-info').textContent()).includes('0:08,0'));
   await page.locator('#reading-carpet-select').selectOption('silben-v1');
   assert((await page.locator('#reading-ghost-info').textContent()).includes('0:04,0'));
   await page.locator('#reading-overview').click();
   await page.locator('[data-reading-unit="woerter-v1"]').click();
   await page.locator('#reading-carpet-select').selectOption('woerter-kueche-v1');
   await page.locator('#reading-start').click();
   await check('learn','trainieren','Lesetraining');
   await page.locator('#reading-unit-menu').click();
   await page.locator('#reading-overview').click();
   await page.locator('[data-reading-unit="silben-v1"]').click();
   await page.locator('#reading-listening').click();
   const gaps=await page.evaluate(async()=>{const {READING_UNITS}=await import('./assets/reading-model.js?v=3');return READING_UNITS[0].gaps;});
   for(const [before,answer,after,other] of gaps){
    assert(await page.locator('#reading-sentence').isHidden());
    assert(await page.locator('[data-reading-word]').first().isDisabled());
    await page.evaluate(()=>{window.readingAudioTrace=[];});
    await page.locator('#reading-audio').click();
    await page.waitForFunction(()=>!document.querySelector('#reading-answers').disabled);
    assert.deepEqual(await page.evaluate(()=>window.readingAudioTrace),after==='.'?[before,null]:[before,null,after]);
    await page.locator('[data-reading-word="'+other[0]+'"]').click();
    assert(await page.locator('#reading-listen-next').isHidden());
    await page.locator('[data-reading-word="'+answer+'"]').click();
    assert.equal(await page.locator('#reading-gap').textContent(),answer);
    await page.locator('#reading-listen-next').click();
   }
   assert(await page.getByRole('heading',{name:'Einheit abgeschlossen'}).isVisible());
   const readingProgress=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['lesen:v1']);
   assert.deepEqual(readingProgress.completed['silben-v1'],{syllables:true,listening:true});
   assert.equal(readingProgress.ghosts['silben-v1'].at(-1),4000);
   assert.equal(readingProgress.ghosts['silben-p-t-k-v1'].at(-1),8000);
   await page.locator('#reading-overview').click();
   await page.getByRole('link',{name:'Lesebibliothek'}).click();
   await check('learn','trainieren','Lesebibliothek');
   assert.equal(await page.locator('.read-shelf li').count(),7);
   assert.equal(await page.locator('[aria-labelledby="reading-horse-tips-title"] li').count(),4);
   assert.equal(await page.locator('[aria-labelledby="reading-tips-title"] li').count(),6);
   await page.locator('.read-shelf a[href$="/pony-mohn-v1"]').click();
   await page.locator('#reading-story-title').filter({hasText:'Ein Pony namens Mohn'}).waitFor();
   await page.getByText('KI-Vorlesestimme von Thorsten-Voice.').waitFor();
   assert.equal(await page.locator('#reading-story-rate').inputValue(),'0.85');
   await page.getByRole('button',{name:'Seite vorlesen'}).click();
   await page.locator('[data-reading-line="0"][aria-current="true"]').waitFor();
   if(width===1440)await page.locator('[data-reading-line="1"][aria-current="true"]').waitFor();
   await page.getByRole('button',{name:'Stopp'}).click();
   assert.equal(await page.locator('[data-reading-line][aria-current]').count(),0);
   await page.getByRole('link',{name:'Ausmalbilder zu den Pferdegeschichten'}).click();
   await check('learn','trainieren','Ausmalbilder');
   const categories=page.getByRole('navigation',{name:'Lesebibliothek'});
   assert.equal(await categories.getByRole('link',{name:'Ausmalbilder'}).getAttribute('aria-current'),'page');
   assert.equal(await page.locator('.read-coloring-picture:visible').count(),10);
   for(const [filter,count] of [['Yara',4],['Amélie',4],['Birkenhof',5],['Alle',10]]){
    const button=page.getByRole('button',{name:filter,exact:true});
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.read-coloring-picture:visible').count(),count);
   }
   assert.equal(await page.locator('.read-coloring').count(),2);
   await page.waitForFunction(()=>[...document.querySelectorAll('.read-coloring img')].every(image=>image.naturalWidth>0));
   for(const [label,filename] of [
    ['Alle 10 als PDF herunterladen','Pferde-Ausmalbilder-alle.pdf'],
    ['Yara springt über die Stangen als PDF herunterladen','yara-sprung.pdf'],
    ['Einfache Ausmalbilder herunterladen','Birkenhof-Ausmalbilder-einfach.pdf'],
    ['Detailreiche Ausmalbilder herunterladen','Birkenhof-Ausmalbilder.pdf']
   ]){
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:label}).click()]);
    assert.equal(download.suggestedFilename(),filename);
    assert(fs.readFileSync(await download.path()).subarray(0,5).equals(Buffer.from('%PDF-')));
   }
   await categories.getByRole('link',{name:'Geschichten'}).click();
   await check('learn','trainieren','Lesebibliothek');
   const storyLink=page.locator('.read-shelf a[href$="/rabe-und-fuchs-v1"]');
   await storyLink.click();
   await page.locator('#reading-story-title').waitFor({state:'visible'});
   await page.getByText('KI-Vorlesestimme von Thorsten-Voice.').waitFor();
   if(width===1440){
    await page.locator('#reading-story-rate').selectOption('0.7');
    await page.getByRole('button',{name:'Seite vorlesen'}).click();
    await page.locator('[data-reading-line="1"][aria-current="true"]').waitFor();
    await page.getByRole('button',{name:'Stopp'}).click();
    assert.equal(await page.locator('[data-reading-line][aria-current]').count(),0);
   }
   await page.evaluate(()=>{window.Audio=undefined;});
   await page.getByRole('link',{name:'Alle Geschichten'}).click();
   await storyLink.click();
   await page.locator('#reading-story-title').waitFor({state:'visible'});
   assert.equal(await page.locator('.read-app').getAttribute('data-reading-size'),'large');
   const firstPage=await page.locator('[data-reading-line]').allTextContents();
   await page.locator('#reading-story-rate').selectOption('0.7');
   await page.evaluate(()=>{window.readingHoldSpeech=true;});
   await page.locator('#reading-story-play').click();
   assert.equal(await page.locator('[data-reading-line][aria-current]').getAttribute('data-reading-line'),'0');
   await page.locator('#reading-story-play').click();
   assert.equal(await page.locator('[data-reading-line][aria-current]').count(),0);
   await page.evaluate(()=>{window.readingHoldSpeech=false;window.readingAudioTrace=[];window.readingAudioRates=[];});
   await page.locator('#reading-story-play').click();
   await page.getByRole('button',{name:'Seite vorlesen'}).waitFor();
   assert.deepEqual(await page.evaluate(()=>window.readingAudioTrace),firstPage);
   assert.deepEqual(await page.evaluate(()=>window.readingAudioRates),firstPage.map(()=>.7));
   await page.locator('#reading-story-next').click();
   assert((await page.locator('.read-book').textContent()).includes('Seite 2 von 3'));
   await page.getByRole('link',{name:'Alle Geschichten'}).click();
   await storyLink.waitFor();
   assert.equal((await storyLink.textContent()).trim(),'Weiterlesen auf Seite 2');
   await page.evaluate(()=>{window.SpeechSynthesisUtterance=undefined;});
   await storyLink.click();
   await page.locator('#reading-story-title').waitFor({state:'visible'});
   assert((await page.locator('.read-book').textContent()).includes('Seite 2 von 3'));
   assert(await page.locator('[data-reading-line]').first().isVisible());
   assert(await page.locator('#reading-story-play').isHidden());
   await page.goto(origin+'/#/trainieren');await check('learn','trainieren','Training');
   await page.locator('#view a[href="#/training/lesen"]').click();await check('learn','trainieren','Lesetraining');
   await page.locator('[data-reading-unit="silben-v1"]').click();
   await page.locator('#reading-listening').click();
   assert(await page.locator('#reading-sentence').isVisible());
   assert.deepEqual(errors,[],'Browser exceptions at '+width);
   await page.close();console.log('✓ Chromium workspace navigation at '+width+'×'+height);
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
