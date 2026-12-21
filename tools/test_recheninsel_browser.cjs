const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},colorScheme:width===390?'dark':'light'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(()=>{Math.random=()=>.5;if(!localStorage.getItem('learn:v1'))localStorage.setItem('learn:v1',JSON.stringify({learnersV2:[{id:'legacy',name:'Profil A'},{id:'p1',name:'Profil B'}],activeLearnerV2:'p1','learner:p1:profile':{klasse:3}}));});
  const base=origin+'/#/t/mathe-plus-minus-1000';
  await page.goto(base+'/spiel');await page.locator('.ri-featured').waitFor();assert.equal(await page.locator('[data-ri-start]').count(),5);
  const checkSize=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Horizontal overflow at '+width);
  await checkSize();
  const kinds=['schatz','mauer','sprung','bruecke','waage'];
  for(const [gameIndex,kind] of kinds.entries()){
   if(gameIndex){await page.locator('#ri-menu').click();await page.locator('.ri-featured').waitFor();}
   await page.locator('#ri-level').selectOption('2');await page.locator('[data-ri-start="'+kind+'"]').click();
   await page.locator('.ri-play').waitFor();await checkSize();assert(!(await page.locator('.ri-app').textContent()).includes('undefined'));
   // Reveal one task; it must be saved as assisted, never as independently correct.
   await page.locator('#ri-hint').click();assert((await page.locator('#ri-feedback').textContent()).length>10);
   await page.locator('#ri-reveal').click();await page.locator('#ri-next').click();
   for(let index=1;index<5;index++){
    const answers=await page.evaluate(async ({kind,index})=>{const m=await import('./assets/recheninsel.js?v=2');const t=m.newTurn(kind,2,index,()=>.5),out=[];while(!t.complete){const answer=m.expectedAnswer(t);out.push({selected:t.selected,answer});m.submitAnswer(t,String(answer));}return out;},{kind,index});
    if(kind==='schatz'&&index===1){await page.locator('#ri-answer').fill('');await page.locator('#ri-form button').click();assert((await page.locator('#ri-feedback').textContent()).includes('ganze Zahl'));await page.locator('#ri-answer').fill('9999');await page.locator('#ri-form button').click();assert((await page.locator('#ri-feedback').textContent()).includes('nochmals'));
    }
    for(const [step,q] of answers.entries()){
     if(kind==='mauer'){assert.equal(await page.locator('[data-ri-stone="'+q.selected+'"]').getAttribute('aria-pressed'),'true');await page.locator('[data-ri-brick="'+q.answer+'"]').click();}
     else if(kind==='bruecke'||kind==='waage'){await page.locator('[data-ri-choice="'+q.answer+'"]').click();if(kind==='bruecke')assert.equal(await page.locator('[data-ri-bridge-stage]').getAttribute('data-ri-bridge-stage'),String(step+1));}
     else{if(kind==='sprung')await page.locator('[data-ri-jump="'+q.selected+'"]').click();await page.locator('#ri-answer').fill(String(q.answer));await page.locator('#ri-form button').click();}
    }
    await page.locator('#ri-next').waitFor();await page.locator('#ri-next').click();
   }
   await page.locator('#ri-again').waitFor();assert((await page.locator('.ri-finish').textContent()).includes((kind==='schatz'?'3':'4')+' von 5'));
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1')));assert(!saved['training:v1:recheninsel']);const s=saved['learner:p1:training:v1:recheninsel'];assert.equal(s.sessions.at(-1).mode,kind);assert.equal(s.sessions.at(-1).assisted,1);assert.equal(s.history.length,(gameIndex+1)*5);
  }
  assert(await page.evaluate(async()=>{const {validateBackup}=await import('./assets/profile-backup.js');const d=JSON.parse(localStorage.getItem('learn:v1'));return !!validateBackup({version:1,kind:'learn-profile',name:'Profil B',created:Date.now(),data:{'training:v1:recheninsel':d['learner:p1:training:v1:recheninsel']}});}));
  await page.reload();await page.locator('.ri-featured').waitFor();assert((await page.locator('.ri-note').allTextContents()).join(' ').includes('Zuletzt: Zahlenwaage'));
  // Published deep links work; old trainer and goals remain available.
  for(const kind of kinds){await page.goto(base+'/spiel/'+kind);await page.locator('.ri-play').waitFor();assert.equal(await page.locator('.ri-play h3').textContent(),{schatz:'Schatzinsel',mauer:'Roboter-Baustelle',sprung:'Frosch-Sprung',bruecke:'Zahlenbrücke',waage:'Zahlenwaage'}[kind]);}
  await page.goto(base+'/aktiv/plus');await page.locator('#pm-form').waitFor();await page.locator('a[href="#/t/mathe-plus-minus-1000/spiel"]').filter({hasText:'Auf zur Recheninsel'}).click();await page.locator('.ri-featured').waitFor();
  assert.deepEqual(errors,[]);await checkSize();await page.close();
 }
 console.log('✓ Five island games: three viewports, decomposition, comparisons, retries, hints, both arithmetic signs, profile isolation, persistence, backup and deep links.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
