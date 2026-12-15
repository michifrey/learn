/* Full 118-element table. Layout: conventional 18 columns with both f-block series below.
   Group 3 is intentionally left as a series placeholder in periods 6 and 7.
   Element names/symbols and atomic numbers: IUPAC/NIST. Categories are a school convention.
   No predicted properties presented as measured. */
const rows=[
"H Wasserstoff|He Helium",
"Li Lithium|Be Beryllium|B Bor|C Kohlenstoff|N Stickstoff|O Sauerstoff|F Fluor|Ne Neon",
"Na Natrium|Mg Magnesium|Al Aluminium|Si Silicium|P Phosphor|S Schwefel|Cl Chlor|Ar Argon",
"K Kalium|Ca Calcium|Sc Scandium|Ti Titan|V Vanadium|Cr Chrom|Mn Mangan|Fe Eisen|Co Cobalt|Ni Nickel|Cu Kupfer|Zn Zink|Ga Gallium|Ge Germanium|As Arsen|Se Selen|Br Brom|Kr Krypton",
"Rb Rubidium|Sr Strontium|Y Yttrium|Zr Zirconium|Nb Niob|Mo Molybdän|Tc Technetium|Ru Ruthenium|Rh Rhodium|Pd Palladium|Ag Silber|Cd Cadmium|In Indium|Sn Zinn|Sb Antimon|Te Tellur|I Iod|Xe Xenon",
"Cs Cäsium|Ba Barium|La Lanthan|Ce Cer|Pr Praseodym|Nd Neodym|Pm Promethium|Sm Samarium|Eu Europium|Gd Gadolinium|Tb Terbium|Dy Dysprosium|Ho Holmium|Er Erbium|Tm Thulium|Yb Ytterbium|Lu Lutetium|Hf Hafnium|Ta Tantal|W Wolfram|Re Rhenium|Os Osmium|Ir Iridium|Pt Platin|Au Gold|Hg Quecksilber|Tl Thallium|Pb Blei|Bi Bismut|Po Polonium|At Astat|Rn Radon",
"Fr Francium|Ra Radium|Ac Actinium|Th Thorium|Pa Protactinium|U Uran|Np Neptunium|Pu Plutonium|Am Americium|Cm Curium|Bk Berkelium|Cf Californium|Es Einsteinium|Fm Fermium|Md Mendelevium|No Nobelium|Lr Lawrencium|Rf Rutherfordium|Db Dubnium|Sg Seaborgium|Bh Bohrium|Hs Hassium|Mt Meitnerium|Ds Darmstadtium|Rg Roentgenium|Cn Copernicium|Nh Nihonium|Fl Flerovium|Mc Moscovium|Lv Livermorium|Ts Tenness|Og Oganesson"
];
export const FAMILIES={
 alkali:["Alkalimetalle","#f8c9ce"],earth:["Erdalkalimetalle","#ffddb5"],transition:["Übergangsmetalle","#bce0f8"],post:["Weitere Metalle","#bcebe6"],metalloid:["Halbmetalle","#d1efb9"],nonmetal:["Nichtmetalle","#e5d6f9"],halogen:["Halogene","#ffec9f"],noble:["Edelgase","#dbcef8"],lanthanide:["Lanthanide","#bdebdc"],actinide:["Actinide","#f2c7e5"]
};
const metalloids=[5,14,32,33,51,52],nonmetals=[1,6,7,8,15,16,34];
let z=0;
export const ALL_ELEMENTS=rows.flatMap((row,i)=>row.split("|").map((v,j)=>{
 const [symbol,...ns]=v.split(" "),name=ns.join(" "),period=i+1;z++;
 const f=period>=6&&j>=2&&j<=16,group=f?null:period===1?[1,18][j]:period<=3?[1,2,13,14,15,16,17,18][j]:period<=5?j+1:j<2?j+1:j-13;
 const category=f?(period===6?"lanthanide":"actinide"):group===18?"noble":group===17?"halogen":nonmetals.includes(z)?"nonmetal":metalloids.includes(z)?"metalloid":group===1?"alkali":group===2?"earth":group>=3&&group<=12?"transition":"post";
 const phase=z>=84&&z!==86&&z!==88?"Keine Angabe im Schulmodell":[1,2,7,8,9,10,17,18,36,54,86].includes(z)?"Gas":[35,80].includes(z)?"Flüssig":"Fest";
 return {z,symbol,name,period,group,category,phase,row:f?period+2:period,col:f?j+1:group};
}));
const uses={
 1:["Wasserstoff ist das leichteste Element. In Wasser ist er chemisch an Sauerstoff gebunden.","Wasser · H₂O","water"],
 2:["Helium ist ein reaktionsträges Edelgas. Es wird unter anderem zur Kühlung und in Ballons eingesetzt.","Heliumballon","balloon"],
 6:["Kohlenstoff bildet unter anderem Graphit und Diamant. Er ist ein Grundbaustein organischer Stoffe.","Graphit und Diamant","crystal"],
 8:["Sauerstoff ist als O₂ Bestandteil der Luft und als chemisch gebundener Sauerstoff Bestandteil des Wassers.","Sauerstoffmolekül · O₂","molecule"],
 9:["Elementares Fluor ist ein hochreaktives, giftiges Gas. In Zahnpasta befinden sich Fluoridverbindungen, nicht elementares Fluor. Fluorit ist Calciumfluorid (CaF₂).","Fluorit · CaF₂ (Verbindung)","crystal"],
 11:["Natrium ist ein reaktives Alkalimetall. Kochsalz enthält Natriumionen und Chloridionen – nicht elementares Natrium.","Kochsalz · NaCl (Verbindung)","crystal"],
 13:["Aluminium ist ein leichtes Metall, das unter anderem für Dosen, Fahrzeuge und Bauteile verwendet wird.","Aluminiumblech","metal"],
 14:["Silicium ist ein Halbleiter. Es bildet die Grundlage vieler Solarzellen und Computerchips.","Siliciumchip","chip"],
 17:["Elementares Chlor ist ein giftiges Gas. In Kochsalz ist Chlor als Chlorid gebunden.","Kochsalz · NaCl (Verbindung)","crystal"],
 26:["Eisen ist ein wichtiges Metall und ein Hauptbestandteil von Stahl.","Stahlträger (Legierung)","metal"],
 29:["Kupfer leitet elektrischen Strom sehr gut. Es wird häufig für elektrische Leitungen eingesetzt.","Kupferdraht","wire"],
 47:["Silber ist ein gut leitendes Edelmetall und findet Verwendung in Elektronik und Schmuck.","Silbermetall","metal"],
 79:["Gold ist ein gut formbares, korrosionsbeständiges Edelmetall.","Goldbarren","gold"],
 80:["Quecksilber ist bei 20 °C flüssig und giftig. Es wurde früher in vielen Thermometern verwendet.","Quecksilber (schematisch)","liquid"],
 92:["Uran ist ein natürlich vorkommendes radioaktives Element. Es wird unter anderem in der Kernenergietechnik verwendet.","Radioaktiver Atomkern","nucleus"]
};
const photos={
 9:{url:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Fluorine_%28%3Dfluorite%29_violette_sur_quartz_1%28Br%C3%A9sil%29.jpg/330px-Fluorine_%28%3Dfluorite%29_violette_sur_quartz_1%28Br%C3%A9sil%29.jpg",source:"https://commons.wikimedia.org/wiki/File:Fluorine_(%3Dfluorite)_violette_sur_quartz_1(Br%C3%A9sil).jpg",label:"Fluorit auf Quarz (CaF₂, kein elementares Fluor)",credit:"Géry Parent · Public Domain"},
 29:{url:"https://upload.wikimedia.org/wikipedia/commons/e/e6/Native_copper.jpg",source:"https://commons.wikimedia.org/wiki/File:Native_copper.jpg",label:"Gediegenes Kupfer, polierte Probe",credit:"Aram Dulyan · Public Domain"},
 79:{url:"https://upload.wikimedia.org/wikipedia/commons/5/5b/GoldNuggetUSGOV.jpg",source:"https://commons.wikimedia.org/wiki/File:GoldNuggetUSGOV.jpg",label:"Goldnugget",credit:"USGS · Public Domain (USA)"}
};
const famText={alkali:"Reaktive Metalle der Gruppe 1 (ohne Wasserstoff).",earth:"Metalle der Gruppe 2.",transition:"Elemente des d-Blocks im vereinfachten Schulmodell.",post:"Metalle des p-Blocks im vereinfachten Schulmodell.",metalloid:"Elemente mit Eigenschaften zwischen Metallen und Nichtmetallen; die Abgrenzung ist nicht einheitlich.",nonmetal:"Nichtmetall; Eigenschaften unterscheiden sich je nach Element.",halogen:"Element der Gruppe 17. Typische Halogene sind reaktiv; schwere Elemente können abweichen.",noble:"Element der Gruppe 18. Leichtere Edelgase reagieren unter normalen Bedingungen nur selten.",lanthanide:"Element der Lanthanidenreihe. Die Reihe wird zur Übersicht unter der Haupttabelle dargestellt.",actinide:"Element der Actinidenreihe; alle Actinide sind radioaktiv."};
export function elementDetail(z){const e=ALL_ELEMENTS[z-1];return e?{...e,description:uses[z]?.[0]??famText[e.category],example:uses[z]?.[1]??"Atomkern und Elektronenhülle (Schema)",visual:uses[z]?.[2]??"nucleus",photo:photos[z]??null}:null;}
export function elementImage(e){
 const defs='<defs><linearGradient id="pse-bg" x2="0" y2="1"><stop stop-color="#182b48"/><stop offset="1" stop-color="#344f68"/></linearGradient><linearGradient id="pse-metal" x2="1" y2="1"><stop stop-color="#e9f2f7"/><stop offset=".45" stop-color="#788c9d"/><stop offset="1" stop-color="#c5d5df"/></linearGradient><radialGradient id="pse-orb"><stop stop-color="#fff"/><stop offset="1" stop-color="#43a0e6"/></radialGradient></defs>';
 let art="";
 if(e.visual==="crystal"){
  const color=e.z===9?"#a88ee3":e.z===6?"#c8d9e7":"#e8e5d3";
  art='<g stroke="#e4f3ff" stroke-opacity=".65" stroke-width="1.3"><path d="M40 118L57 72 96 52 122 86 111 135 68 145Z" fill="'+color+'"/><path d="M57 72L92 97 122 86 111 135 92 97 68 145Z" fill="#739bb8" opacity=".65"/><path d="M97 111L130 44 177 28 222 70 207 125 148 146Z" fill="'+color+'"/><path d="M130 44L155 86 222 70 207 125 155 86 148 146Z" fill="#70b8b4" opacity=".65"/><path d="M203 128L228 83 261 66 292 96 280 143 239 150Z" fill="'+color+'"/></g>';
 }else if(e.visual==="metal"||e.visual==="gold"){
  art='<g stroke="#bacbd7" stroke-width="1.5"><path d="M56 108L103 44 258 44 297 108 250 142 91 142Z" fill="'+(e.visual==="gold"?"#dbab45":"url(#pse-metal)")+'"/><path d="M56 108L297 108 250 142 91 142Z" fill="'+(e.visual==="gold"?"#a57824":"#627b90")+'"/><path d="M103 44L258 44 280 92 83 92Z" fill="#fff" opacity=".19"/></g>';
 }else if(e.visual==="chip"){
  art='<g transform="translate(175 88) rotate(-12)"><rect x="-65" y="-53" width="130" height="106" rx="8" fill="#274749" stroke="#b9d6e1"/>'+Array.from({length:10},(_,i)=>'<path d="M'+(-54+i*12)+' -53v-14 M'+(-54+i*12)+' 53v14" stroke="#e5c780" stroke-width="4"/>').join("")+'<rect x="-37" y="-30" width="74" height="60" fill="#a5bbc6" stroke="#d4e4ed"/><path d="M-26 -19H26V19H-26Z" fill="#526f81"/></g>';
 }else if(e.visual==="wire"){
  art='<g fill="none" stroke="#c27f43" stroke-width="12">'+[0,1,2,3,4].map(i=>'<ellipse cx="175" cy="'+(48+i*19)+'" rx="90" ry="29"/>').join("")+'</g><path d="M264 123L317 149" stroke="#f0bd7e" stroke-width="12"/>';
 }else if(e.visual==="balloon"){
  art='<ellipse cx="175" cy="68" rx="65" ry="52" fill="#71b8ec" stroke="#c8eaff" stroke-width="2"/><path d="M175 120l-7 9h14Z" fill="#71b8ec"/><path d="M175 129q20 13 0 33" stroke="white" fill="none"/>';
 }else if(e.visual==="liquid"){
  art='<ellipse cx="175" cy="124" rx="112" ry="26" fill="#758c9b"/><ellipse cx="175" cy="109" rx="75" ry="30" fill="url(#pse-metal)" stroke="#e4f3ff"/><ellipse cx="150" cy="96" rx="32" ry="7" fill="#fff" opacity=".65"/>';
 }else if(e.visual==="molecule"){
  art='<path d="M135 86H215" stroke="#c0d4e8" stroke-width="14"/><circle cx="135" cy="86" r="34" fill="#ec766c"/><circle cx="215" cy="86" r="34" fill="#ec766c"/>';
 }else if(e.visual==="water"){
  art='<path d="M175 80L108 124M175 80L242 124" stroke="#c0d4e8" stroke-width="12"/><circle cx="175" cy="80" r="32" fill="#ec766c"/><circle cx="108" cy="124" r="24" fill="'+(e.visual==="water"?"#e9f2fa":"#ec766c")+'"/>'+(e.visual==="water"?'<circle cx="242" cy="124" r="24" fill="#e9f2fa"/>':'');
 }else{
  art='<g transform="translate(175 83)" fill="none" stroke="#aacce8" stroke-width="1.5" opacity=".7"><ellipse rx="113" ry="39" transform="rotate(-23)"/><ellipse rx="113" ry="39" transform="rotate(55)"/><ellipse rx="113" ry="39" transform="rotate(112)"/></g><circle cx="175" cy="83" r="34" fill="#e3aa64"/><text x="175" y="79" text-anchor="middle" font-size="20" font-weight="700" fill="#20334a">'+e.z+'</text><text x="175" y="97" text-anchor="middle" font-size="10" fill="#20334a">Protonen</text><circle cx="260" cy="43" r="9" fill="url(#pse-orb)"/>';
 }
 return '<svg viewBox="0 0 350 176" role="img" aria-label="Schematische Illustration zu '+e.name+'"><title>'+e.name+' – Illustration, kein Foto</title>'+defs+'<rect width="350" height="176" rx="12" fill="url(#pse-bg)"/>'+art+'</svg>';
}
export function renderFullTable(host,{esc,initial=9,onSelect}){
 let selected=Number.isInteger(initial)&&initial>=1&&initial<=118?initial:9,filter="",query="";
 host.innerHTML='<div class="pse-layout"><section class="pse-board"><h2>Das Periodensystem der Elemente (118)</h2><p>Entdecke alle Elemente. Wähle ein Kästchen für den Steckbrief.</p><div class="pse-tools"><label>Element suchen<input type="search" id="pse-search" placeholder="Name, Symbol oder Nummer"></label><label>Elementfamilie<select id="pse-filter"><option value="">Alle Familien</option>'+Object.entries(FAMILIES).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join("")+'</select></label></div><div class="pse-legend">'+Object.entries(FAMILIES).map(([id,[name,color]])=>'<span><i style="background:'+color+'"></i>'+name+'</span>').join("")+'</div><p class="muted small">Auf kleinen Bildschirmen: Tabelle horizontal verschieben. Lanthanide und Actinide sind separat angeordnet.</p><div class="pse-scroll" tabindex="0" aria-label="Vollständige Periodentabelle, horizontal scrollbar"><div class="pse-grid" id="pse-grid"></div></div></section><aside class="pse-detail" id="pse-detail" aria-live="polite"></aside></div>';
 const $=s=>host.querySelector(s);
 const button=e=>'<button type="button" class="pse-tile" data-element="'+e.z+'" style="grid-column:'+(e.col+1)+';grid-row:'+(e.row+1)+';--el-color:'+FAMILIES[e.category][1]+'" aria-pressed="'+(e.z===selected)+'" aria-label="'+esc(e.name)+', '+e.symbol+', Ordnungszahl '+e.z+'" title="'+esc(e.name)+'"><small>'+e.z+'</small><strong>'+e.symbol+'</strong><span>'+esc(e.name)+'</span></button>';
 $("#pse-grid").innerHTML=Array.from({length:18},(_,i)=>'<small class="pse-axis" style="grid-column:'+(i+2)+';grid-row:1">'+(i+1)+'</small>').join("")+Array.from({length:7},(_,i)=>'<small class="pse-axis" style="grid-column:1;grid-row:'+(i+2)+'">'+(i+1)+'</small>').join("")+'<span class="pse-placeholder" style="grid-column:4;grid-row:7">57–71</span><span class="pse-placeholder" style="grid-column:4;grid-row:8">89–103</span><small class="pse-series" style="grid-column:1/4;grid-row:9">Lanthanide</small><small class="pse-series" style="grid-column:1/4;grid-row:10">Actinide</small>'+ALL_ELEMENTS.map(button).join("");
 function detail(){
  const e=elementDetail(selected),[family,color]=FAMILIES[e.category];
  $("#pse-detail").innerHTML='<div class="pse-detail-head"><div class="pse-symbol" style="background:'+color+'"><small>'+e.z+'</small><strong>'+e.symbol+'</strong></div><div><p class="eyebrow">'+family+'</p><h2>'+esc(e.name)+'</h2></div></div><div class="pse-art">'+elementImage(e)+'</div>'+(e.photo?'<figure class="pse-photo"><img src="'+esc(e.photo.url)+'" referrerpolicy="no-referrer" alt="'+esc(e.photo.label)+'"><figcaption>'+esc(e.photo.label)+' · <a href="'+esc(e.photo.source)+'" target="_blank" rel="noopener noreferrer">'+esc(e.photo.credit)+'</a></figcaption></figure>':"")+'<p class="muted small">'+esc(e.example)+' · Illustration, kein Foto</p><h3>Steckbrief</h3><dl class="pse-facts">'+[["Ordnungszahl",e.z],["Symbol",e.symbol],["Gruppe",e.group??"f-Block"],["Periode",e.period],["Familie",family],["Bei 20 °C (ca. 1 bar)",e.phase],["Protonen",e.z],["Elektronen (neutral)",e.z]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join("")+'</dl><div class="lab-note"><strong>Kurz erklärt</strong><p>'+esc(e.description)+'</p></div><p class="muted small">Atombau: Die Ordnungszahl bestimmt das Element. Neutronenzahl hängt vom Isotop ab. Atomlabor und Missionen verwenden weiterhin die ersten 18 Elemente.</p><p><a href="https://periodic-table.rsc.org/" target="_blank" rel="noopener noreferrer">RSC: weitere Eigenschaften und Bilder</a></p>';
  const photo=$("#pse-detail img");if(photo)photo.addEventListener("error",()=>photo.closest("figure").remove(),{once:true});
  host.querySelectorAll("[data-element]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.element)===selected)));
 }
 function update(){
  let found=[];host.querySelectorAll("[data-element]").forEach(b=>{const e=ALL_ELEMENTS[Number(b.dataset.element)-1],hit=(!filter||e.category===filter)&&(!query||String(e.z)===query||e.symbol.toLowerCase().includes(query)||e.name.toLowerCase().includes(query));b.classList.toggle("pse-muted",!hit);if(hit)found.push(e.z);});
  if(found.length&&!found.includes(selected)){selected=found[0];detail();onSelect?.(selected);}
 }
 host.querySelectorAll("[data-element]").forEach(b=>b.onclick=()=>{selected=Number(b.dataset.element);detail();onSelect?.(selected);});
 $("#pse-search").oninput=e=>{query=e.target.value.toLowerCase().trim();update();};
 $("#pse-filter").onchange=e=>{filter=e.target.value;update();};detail();
}
