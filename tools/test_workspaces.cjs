const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),app=read('assets/app.js'),html=read('index.html');
const start=app.indexOf('function workspaceRoute('),end=app.indexOf('function renderWorkspaceNav(',start);
const c=vm.createContext({});vm.runInContext(app.slice(start,end)+'\nthis.route=workspaceRoute;',c);
for(const [area,routes] of Object.entries({learn:['','t','alle','bildung','mein-lernen','missionen','coach','lernplan','wiederholen','training','mathe-tricks','trainieren','lernspiele','science','chemielabor','weltraumlabor','pflanzenlabor','physiklabor','geoexplorer','schweiz'],family:['family','eltern','profile','sicherung'],studio:['redaktion','curriculum','studio','designer','material']})){
 for(const a of routes){const result=c.route(a);assert.equal(result.area,area,a);assert(html.includes('data-nav="'+result.nav+'"'),a);}
}
assert.equal(c.route('unknown').area,'learn');
const dash=read('assets/learning-path.js').split('export async function renderDashboard')[1];
for(const r of ['coach','lernplan','wiederholen','trainieren'])assert(dash.includes('#/'+r));
for(const r of ['studio','curriculum','designer','sicherung','eltern'])assert(!dash.includes('href="#/'+r+'"'),r);
assert(!dash.includes('lp-profile-form'));assert(app.includes('family-profile-form'));assert(app.includes('renderWorkspaceNav(a)'));
assert(html.includes('data-workspace-nav="family" hidden'));assert(html.includes('data-workspace-nav="studio" hidden'));
console.log('✓ Workspace route classification, default Learn, preserved deep links, separate Family profile management and student shortcuts.');
