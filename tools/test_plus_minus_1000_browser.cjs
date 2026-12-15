const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({...fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{channel:'chrome'},headless:true,args:['--no-sandbox']});
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:920},colorScheme:width===390?'dark':'light'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(()=>{Math.random=()=>.5;if(!localStorage.getItem('learn:v1'))localStorage.setItem('learn:v1',JSON.stringify({profile:{klasse:3},learnersV2:[{id:'legacy',name:'Profil A'},{id:'p1',name:'Profil B'}],activeLearnerV2:'p1','learner:p1:profile':{klasse:3}}));});
  const topic=origin+'/#/t/mathe-plus-minus-1000';
  await page.goto(origin+'/#/');await page.locator('#view a[href="#/t/mathe-plus-minus-1000"]').waitFor({state:'visible'});
  await page.goto(topic+'/ziele');await page.locator('.lz').first().click();await page.locator('a[href="#/t/mathe-plus-minus-1000/aktiv/plus"]').filter({hasText:'Schritt für Schritt'}).click();
  await page.locator('#pm-form').waitFor();
  // Invalid input does not consume a step; an incorrect attempt is retryable.
  const before=await page.locator('#pm-form label').textContent();await page.locator('#pm-answer').fill('abc');await page.locator('#pm-form button[type=submit]').click();assert((await page.locator('#pm-feedback').textContent()).includes('ganze Zahl'));assert.equal(await page.locator('#pm-form label').textContent(),before);
  await page.locator('#pm-answer').fill('9999');await page.locator('#pm-form button[type=submit]').click();assert((await page.locator('#pm-feedback').textContent()).includes('nochmals'));
  await page.locator('#pm-hint').click();await page.locator('#pm-solution').click();await page.locator('#pm-next').click();
  const solve=async()=>{for(let i=0;i<8&&await page.locator('#pm-form').count();i++){
   const label=await page.locator('#pm-form label').textContent(),expr=label.replace('Zähle alle Sprünge zusammen: ','').replace(' = ?','');
   assert(/^[\d +−]+$/.test(expr));const val=expr.split(' ').reduce((st,t)=>t==='+'||t==='−'?{...st,op:t}:{n:st.op==='−'?st.n-Number(t):st.n+Number(t),op:'+'},{n:0,op:'+'}).n;
   await page.locator('#pm-answer').fill(String(val));await page.locator('#pm-form button[type=submit]').click();
  }await page.locator('#pm-next').waitFor();};
  for(let i=1;i<5;i++){await solve();await page.locator('#pm-next').click();}
  await page.locator('#pm-again').waitFor();assert((await page.locator('.pm-lab').textContent()).includes('4 von 5 gleich selbst richtig'));
  let saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1')));assert(!saved['training:v1:plus-minus-1000']);let state=saved['learner:p1:training:v1:plus-minus-1000'];assert.equal(state.sessions.length,1);assert.equal(state.sessions[0].assisted,1);assert.equal(state.history.length,5);
  // Completed rounds survive reload and remain valid in encrypted profile exports.
  await page.reload();await page.locator('#pm-form').waitFor();saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('learn:v1')));assert.equal(saved['learner:p1:training:v1:plus-minus-1000'].sessions.length,1);
  assert(await page.evaluate(async()=>{const {validateBackup}=await import('./assets/profile-backup.js');const data=JSON.parse(localStorage.getItem('learn:v1'));return !!validateBackup({version:1,kind:'learn-profile',name:'Profil B',created:Date.now(),data:{'training:v1:plus-minus-1000':data['learner:p1:training:v1:plus-minus-1000']}});}));
  for(const mode of ['plus','minus'])for(const level of ['0','1','2'])for(const strategy of ['schritte','geschickt']){
   await page.locator('#pm-mode').selectOption(mode);await page.locator('#pm-level').selectOption(level);await page.locator('#pm-strategy').selectOption(strategy);await solve();assert.equal(await page.locator('.pm-work li').count()>0,true);
  }
  for(const level of ['0','1','2']){
   await page.locator('#pm-mode').selectOption('mauer');await page.locator('#pm-level').selectOption(level);
   const p=await page.evaluate(async level=>(await import('./assets/plus-minus-1000.js?v=1')).makeProblem('mauer',Number(level),()=>.5),level);
   for(const i of p.hidden){await page.locator('[data-stone="'+i+'"]').click();await page.locator('#pm-answer').fill(String(p.values[i]));await page.locator('#pm-form button[type=submit]').click();}
   await page.locator('#pm-next').waitFor();assert.equal(await page.locator('[data-stone]').count(),0);
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile horizontal overflow at '+width);
  if(process.env.LEARN_SCREENSHOTS)await page.screenshot({path:path.join(process.env.LEARN_SCREENSHOTS,'plus-minus-'+width+'.png'),fullPage:true});
  await page.goto(topic+'/pruefung');await page.locator('#view').filter({hasText:'Mini-Probe'}).waitFor();assert((await page.locator('#view').textContent()).includes('Probeprüfung wie in der Schule'));
  await page.goto(topic+'/material');const link=page.locator('a[href$="Plus_Minus_1000_Lernpaket.pdf"]').first();await link.waitFor();const pdf=await page.request.get(new URL(await link.getAttribute('href'),origin).href);assert.equal(pdf.status(),200);assert((await pdf.body()).subarray(0,4).equals(Buffer.from('%PDF')));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('✓ Primary trainer in desktop/mobile/dark mode: retries, assistance, complete rounds, both strategies, wall levels, isolated profile storage, backup validity and PDF delivery.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
