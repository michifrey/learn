/* Mathematical invariants and real UI event flows for the geometry laboratory. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'assets/pythagoras-labor.js'),'utf8');
const context={Math,Number,console,location:{hash:''}};vm.createContext(context);
vm.runInContext(source.replace(/export /g,'')+'\nthis.api={PYTHAGORAS_ROUTES,triangleState,exactRoot,thalesState,coordinateState,solidState,applicationState,renderPythagorasLab};',context);
const a=context.api,near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
for(let x=1;x<=12;x++)for(let y=1;y<=12;y++){
 const t=a.triangleState(x,y);near(t.a2+t.b2,t.c*t.c);assert(t.c>x&&t.c>y);
 const solid=a.solidState(x,y,7);near(solid.diagonal**2,x*x+y*y+49);
}
for(const [n,text] of [[0,'0'],[25,'5'],[72,'6√2'],[29,'√29'],[200,'10√2']])assert.equal(a.exactRoot(n),text);
for(const t of [15,40,70,90,130,165]){const s=a.thalesState(t);near(s.gamma,90);near(s.alpha+s.beta,90);assert(a.thalesState(t,.65).gamma>90);assert(a.thalesState(t,1.3).gamma<90);}
for(const coords of [[-2,-1,3,4],[2,3,-4,-1],[1,1,1,1],[0,-2,0,3]]){const s=a.coordinateState(...coords),r=a.coordinateState(coords[2],coords[3],coords[0],coords[1]);near(s.length,r.length);near(s.length*s.length,s.n);}
near(a.applicationState('leiter',5,3).result,4);assert.equal(a.applicationState('leiter',5,5),null);assert.equal(a.applicationState('leiter',5,6),null);
near(a.applicationState('hoehe',5,6).result,4);assert.equal(a.applicationState('hoehe',5,10),null);near(a.applicationState('rhombus',6,8).result,5);
assert.throws(()=>a.triangleState(0,2));assert.throws(()=>a.solidState(2,3,-1));assert.throws(()=>a.exactRoot(-1));
class El{
 constructor(attrs=''){this.value=attrs.match(/\bvalue="([^"]*)"/)?.[1]??'';this.hidden=/\bhidden\b/.test(attrs);this.disabled=/\bdisabled\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.innerHTML='';this.textContent='';this.handlers={};this.dataset={};for(const m of attrs.matchAll(/\bdata-([\w-]+)="([^"]*)"/g))this.dataset[m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=m[2];this.classList={toggle(){}};}
 addEventListener(n,cb){this.handlers[n]=cb;}setAttribute(n,v){this[n]=v;}
 click(){if(!this.disabled&&!this.hidden)this.handlers.click?.({target:this,currentTarget:this});}
 input(){this.handlers.input?.({target:this});}change(){this.handlers.change?.({target:this});}
}
class Root{
 set innerHTML(html){this.html=html;this.nodes=new Map();this.dynamic=new Map();for(const m of html.matchAll(/<([a-z]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const e=new El(m[2]);if(m[1]==='select'){const inner=html.slice(m.index+m[0].length).split('</select>')[0],options=[...inner.matchAll(/<option\b([^>]*)>/g)];const picked=options.find(m=>/\bselected\b/.test(m[1]))??options[0];e.value=picked?.[1].match(/value="([^"]*)"/)?.[1]??'';}this.nodes.set('#'+m[3],e);}}
 get innerHTML(){return this.html;}querySelector(s){return this.nodes.get(s);}
 querySelectorAll(selector){const key=selector.match(/^\[([\w-]+)\]$/)?.[1];if(!key)return[];const html=this.html+[...this.nodes.values()].map(e=>e.innerHTML).join('');return [...html.matchAll(new RegExp('<[a-z]+\\b([^>]*\\b'+key+'="([^"]*)"[^>]*)>','g'))].map(m=>{const id=key+'='+m[2];if(!this.dynamic.has(id))this.dynamic.set(id,new El(m[1]));return this.dynamic.get(id);});}
}
const topic=JSON.parse(fs.readFileSync(path.join(root,'content/themen/mathe-pythagoras.json'),'utf8'));topic.id='mathe-pythagoras';const el=new Root(),render=r=>a.renderPythagorasLab(topic,el,r),get=id=>el.querySelector('#'+id);
for(const r of ['',...a.PYTHAGORAS_ROUTES.map(r=>r[0])]){render(r);assert(get('py-nav'));assert(!el.innerHTML.includes('undefined'));assert(!el.innerHTML.includes('NaN'));}
render('dreieck');el.querySelectorAll('[data-py-side]').find(e=>e.dataset.pySide==='a').click();assert(get('py-feedback').textContent.includes('Kathete'));el.querySelectorAll('[data-py-side]').find(e=>e.dataset.pySide==='c').click();assert(get('py-feedback').textContent.startsWith('Richtig'));get('py-rotation').value=215;get('py-rotation').input();assert(get('py-picture').innerHTML.includes('90°'));
render('flaechen');get('py-a').value=2;get('py-b').value=10;get('py-a').input();assert(get('py-metrics').innerHTML.includes('104 cm²'));assert(get('py-proof').innerHTML.includes('Vier gleiche'));assert(!get('py-picture').innerHTML.includes('NaN'));
render('thales');get('py-radius').value=.65;get('py-radius').change();assert(get('py-rule').textContent.includes('grösser'));get('py-radius').value=1;get('py-radius').change();assert(get('py-rule').textContent.includes('90°'));
render('rechnen');assert(get('py-answer'));assert(el.innerHTML.includes('c = ?'));assert(!el.innerHTML.includes('c = 10'));
get('py-check').click();assert(get('py-feedback').textContent.includes('zuerst'));get('py-answer').value='length';get('py-check').click();assert(get('py-feedback').textContent.includes('Quadratflächen'));assert(get('py-next').hidden);
for(const value of ['plus','100','10']){get('py-answer').value=value;get('py-check').click();assert(get('py-check').disabled);get('py-next').click();}assert(el.innerHTML.includes('Rechenweg geschafft'));
get('py-example').value='1';get('py-example').change();for(const value of ['minus','144','12']){get('py-answer').value=value;get('py-check').click();assert(get('py-check').disabled);get('py-next').click();}assert(el.innerHTML.includes('12 cm'));
get('py-example').value='3';get('py-example').change();for(const value of ['plus','72']){get('py-answer').value=value;get('py-check').click();get('py-next').click();}get('py-answer').value='72';get('py-check').click();assert(get('py-feedback').textContent.includes('Wurzel'));get('py-answer').value='8,49';get('py-check').click();assert(get('py-check').disabled);
render('alltag');get('py-kind').value='leiter';get('py-kind').change();get('py-y').value=8;get('py-y').input();assert(get('py-solution').disabled);assert(!get('py-picture').innerHTML.includes('NaN'));get('py-y').value=3;get('py-y').input();get('py-solution').click();assert(!get('py-result').hidden);assert(get('py-result').innerHTML.includes('4 m'));get('py-y').value=4;get('py-y').input();assert(get('py-result').hidden);
render('koordinaten');for(const k of ['ax','ay','bx','by'])get('py-'+k).value=1;get('py-ax').input();assert(get('py-result').innerHTML.includes('Abstand 0'));
render('raum');get('py-stage2').click();assert(get('py-result').innerHTML.includes('13 cm'));assert(get('py-result').innerHTML.includes('169'));
render('fehler');el.querySelectorAll('[data-py-choice]').find(e=>e.dataset.pyChoice==='false').click();const handler=el.querySelectorAll('[data-py-choice]')[0].handlers.click;handler();assert(!get('py-correction').hidden);get('py-next').click();assert(el.innerHTML.includes('Aussage 2'));
const covered=new Set(a.PYTHAGORAS_ROUTES.flatMap(r=>r[3].split(', ')));for(const g of topic.lernziele){assert(covered.has(g.id));assert(a.PYTHAGORAS_ROUTES.some(r=>r[0]===topic.aktiv.zielRouten[g.id]));}
assert.equal(topic.lernziele.length,11);const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');assert(app.includes('renderPythagorasLab'));assert(app.includes('Simulator öffnen'));assert(app.includes('topic.aktiv?.typ === "pythagoras"'));
console.log('✓ Pythagoras: area identities, Thales inside/on/outside, roots, signed coordinates, invalid figures, two-stage solids, all eight stations, retries, hidden answers, decimal comma and duplicate-submit guard.');
