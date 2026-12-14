const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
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
    assert(size.actual<=size.visible+2,'Horizontal page overflow at '+width+' '+area+'/'+nav+' '+JSON.stringify(size));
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
   assert.equal(await page.locator('[data-element]').count(),18);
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
   await page.locator('[data-pl-input="light"]').selectOption('0');
   assert((await page.locator('.pl-visual').textContent()).includes('Fotosynthese im Modell: keine'));
   await page.locator('[data-pl-mode="osmosis"]').click();
   assert((await page.locator('.pl-visual').textContent()).includes('nach rechts'));
   await page.locator('[data-pl-input="right"]').selectOption('1');
   assert((await page.locator('.pl-visual').textContent()).includes('Kein Netto-Wassertransport'));
   await page.locator('[data-pl-mode="water"]').click();
   await page.locator('[data-pl-input="soil"]').selectOption('0');
   assert((await page.locator('.pl-visual').textContent()).includes('Wasserangebot kleiner'));
   await page.locator('[data-pl-mode="growth"]').click();
   assert((await page.locator('.pl-visual').textContent()).includes('Pflanze A: 21 · Pflanze B: 7'));
   await page.locator('[data-pl-input="water"]').selectOption('3');
   assert((await page.locator('.pl-visual').textContent()).includes('Pflanze A: 21 · Pflanze B: 21'));
   await page.evaluate(()=>{Math.random=()=>0.1;});
   const plant=await page.evaluate(async()=>{const {makePlantMissions}=await import('./assets/plant-explorer.js?v=1');return makePlantMissions('growth',()=>0.1);});
   await page.locator('#pl-start').click();
   for(const q of plant){await page.locator('[data-pl-answer="'+q.answer+'"]').click();await page.locator('#pl-next').click();}
   await page.locator('#pl-main h2').filter({hasText:'Alle fünf Pflanzen-Missionen geschafft'}).waitFor({state:'visible'});
   const plantRound=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1'))['games:v1'].at(-1));assert.equal(plantRound.mode,'plant');assert.equal(plantRound.correct,5);
   assert.deepEqual(errors,[],'Browser exceptions at '+width);
   await page.close();console.log('✓ Chromium workspace navigation at '+width+'×'+height);
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
