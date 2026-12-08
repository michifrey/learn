/* Goal coverage, native media safety, and local reading-guide dependencies. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const topic=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-sonnensystem-erde-9.json'),'utf8'));
const empty={addEventListener(){},classList:{remove(){}}};
const ctx={document:{querySelector:()=>empty,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){}},console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split('/* ---------- Start ---------- */')[0]+'\nthis.api={topicMediaHTML,tabMaterial};',ctx);
assert.equal(topic.lernziele.length,5);
for(const z of topic.lernziele){
 assert(z.videos.length>0);
 for(const v of z.videos){assert.equal(v.sprache,'Deutsch');assert(v.dauer);assert(v.anbieter);assert.equal(v.niveau,'Sek I · 13–14 Jahre');assert(/^https:\/\//.test(v.url));assert(!/Paxi|Sendung mit der Maus|SRF Kids|Woozle|Elefant/i.test(v.titel+' '+v.anbieter));}
}
const html=ctx.api.topicMediaHTML(topic.medien);
assert(html.includes('<audio controls preload="none"'));
assert(html.includes('<video controls playsinline preload="none"'));
assert(!html.includes('autoplay'));assert(!html.includes('<iframe'));
assert(html.indexOf('Vor dem Anschauen: fachliche Korrekturen')<html.indexOf('<video'));
assert(html.includes('Nicht vollständig fachlich geprüft'));
assert(html.includes('Lernleitfaden lesen oder drucken'));
for(const src of ['javascript:alert(1)','material/../private.mp4','https://other.example/video.mp4']){
 assert.equal(ctx.api.topicMediaHTML([{titel:'Invalid',typ:'video',src}]),'');
}
const body={};ctx.api.tabMaterial(topic,body);
assert(body.innerHTML.includes('Deutschsprachige Erklärvideos'));
assert(body.innerHTML.includes('Sek I · 13–14 Jahre'));
assert(body.innerHTML.includes('Kurze Erklärvideos'));
for(const keyword of ['Mondfinsternis','Sonnenfinsternis','Polartag'])assert(topic.lernziele.some(z=>z.videos.some(v=>v.titel.includes(keyword))));
for(const z of topic.lernziele)assert(body.innerHTML.includes(z.videos[0].url.replaceAll('&','&amp;')));
for(const m of topic.medien){
 const p=path.join(root,m.src);assert(fs.existsSync(p));
 if(m.typ==='lesen'){
  const guide=fs.readFileSync(p,'utf8');
  assert(guide.includes('@media print'));
  for(const match of guide.matchAll(/<img[^>]+src="([^"]+)"/g))assert(fs.existsSync(path.resolve(path.dirname(p),match[1])),match[1]);
 }else assert.equal(fs.readFileSync(p).subarray(4,8).toString(),'ftyp');
}
// Primary-school videos appear independently of supplemental audio/video uploads.
const amelie=JSON.parse(fs.readFileSync(path.join(root,'content/themen/nmg-mission-weltraum.json'),'utf8'));
assert.equal(amelie.lernziele.length,17);
// Retain the original core Paxi videos when adding other age-appropriate providers.
for(const id of ['4','5','8','11','13'])assert(amelie.lernziele.find(z=>z.id===id).videos.some(v=>v.titel.startsWith('Paxi')&&v.anbieter==='ESA'&&!v.ergaenzung));
for(const id of ['2','3','9','15','16'])assert(amelie.lernziele.find(z=>z.id===id).videos.some(v=>!v.ergaenzung));
for(const z of amelie.lernziele.filter(z=>z.videos?.length))for(const v of z.videos){
 assert(v.titel&&v.anbieter&&v.dauer&&v.hinweis);assert(v.niveau.startsWith('5. Klasse'));assert.equal(v.sprache,'Deutsch');assert(/^https:\/\//.test(v.url));
 if(v.niveau.includes('Vertiefung'))assert.equal(v.ergaenzung,true);
}
assert.equal(amelie.medien,undefined);
const primaryBody={};ctx.api.tabMaterial(amelie,primaryBody);
assert(primaryBody.innerHTML.includes('Deutschsprachige Erklärvideos'));
assert(primaryBody.innerHTML.includes('Paxi'));
assert(!primaryBody.innerHTML.includes('Sek I · 13–14 Jahre'));
console.log('✓ Earth media: all five goals have German videos; correction-first players, no autoplay, safe file paths, and printable guide dependencies verified.');
