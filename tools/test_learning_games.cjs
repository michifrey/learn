const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/learning-games.js').replace(/export /g,'')+'\nthis.api={gameContent,makeGame,chooseTile,chooseQuiz,advanceGame,appendRound};',ctx);
const {gameContent,makeGame,chooseTile,chooseQuiz,advanceGame,appendRound}=ctx.api;
const cards=[...Array.from({length:6},(_,i)=>({id:'c'+i,vorne:'Q'+i,hinten:'A'+i})),{id:'duplicate-q',vorne:' q0 ',hinten:'other'},{id:'duplicate-a',vorne:'other',hinten:'a0'},{id:'picture',vorne:'Bildfrage',hinten:'Antwort',bild:'image.svg'},{id:'long',vorne:'x'.repeat(181),hinten:'Long'}];
const topic={uebungen:[...Array.from({length:9},(_,i)=>({id:'u'+i,typ:'mc',frage:'Frage '+i,optionen:['a','b','c'],richtig:i%3,erklaerung:'Erklärung'})),{id:'multi',typ:'mc',frage:'Mehrere',optionen:['a','b','c'],richtig:[0,1]},{id:'dupe',typ:'mc',frage:'Doppelt',optionen:['a',' A '],richtig:0},{id:'bad',typ:'mc',frage:'Index',optionen:['a','b'],richtig:5}]};
const c=gameContent(topic,cards);assert.equal(c.pairs.length,6);assert.equal(c.quiz.length,9);
assert.equal(makeGame({pairs:[],quiz:[]},'memory'),null);
for(let n=0;n<100;n++){
 for(const mode of ['match','memory']){
  const g=makeGame(c,mode),[first,second]=g.pairs;
  assert.equal(g.pairs.length,mode==='memory'?4:5);assert.equal(g.tiles.length,g.pairs.length*2);
  assert(chooseTile(g,'q',first.id));assert(chooseTile(g,'a',second.id));assert.equal(g.feedback,'wrong');assert.equal(g.matched.length,0);assert(!chooseTile(g,'q',second.id));assert(advanceGame(g));
  for(const p of g.pairs){assert(chooseTile(g,'q',p.id));assert(chooseTile(g,'a',p.id));assert.equal(g.feedback,'correct');assert(advanceGame(g));}
  assert(g.done);assert.equal(g.attempts,g.pairs.length+1);assert(!advanceGame(g));assert.equal(appendRound([],'topic',g,1)[0].total,g.pairs.length);
 }
 const q=makeGame(c,'quiz');assert.equal(q.questions.length,8);
 for(const item of q.questions){assert.equal(item.choices.filter(x=>x.correct).length,1);assert.equal(item.choices.find(x=>x.correct).text,item.options[item.right]);assert(chooseQuiz(q,item.choices.findIndex(x=>x.correct)));assert(!chooseQuiz(q,0));assert(advanceGame(q));}
 assert(q.done);assert.equal(q.correct,8);assert.equal(appendRound([], 'topic',q,1)[0].attempts,8);
}
const index=JSON.parse(read('content/index.json')),coverage=[];
for(const m of index.themen.filter(t=>t.status!=='geplant')){
 const t={...m,...JSON.parse(read('content/'+m.datei))};const deck=[...(t.karten??[]).map((k,i)=>({id:k.id??'k'+i,...k})),...(t.lernziele??[]).filter(g=>g.karte!==false).map(g=>({id:'lz-'+g.id,vorne:g.frage??g.text,hinten:g.antwort,bildHinten:g.bild}))];
 const c=gameContent(t,deck);
 for(const mode of ['match','memory','quiz']){const g=makeGame(c,mode);if(g)assert(g.mode===mode);}
 coverage.push({id:m.id,pairs:c.pairs.length,quiz:c.quiz.length});
}
const eligible=coverage.filter(x=>x.pairs>=3||x.quiz>=3);assert(eligible.length>=20);
console.log('✓ '+eligible.length+' of '+coverage.length+' ready topics support at least one game; '+coverage.filter(x=>x.pairs>=3).length+' pair games; '+coverage.filter(x=>x.quiz>=3).length+' quizzes.');
console.log('✓ 300 randomized game rounds, correct source answers, image/duplicate filters, invalid states and real content.');
