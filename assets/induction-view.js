import {inductionAt} from "./physics-models.js?v=4";

const field = "#64dbef";
const copper = "#ffad73";
const normal = "#f7e9a4";
const fluxColor = "#79dfc1";
const xAt = (time,duration) => 34 + 420*time/duration;
const project = (x,y,z) => [240+x+.56*z,156-y-.37*z];
const point = (x,y,z) => project(x,y,z).map(value=>value.toFixed(2)).join(",");
const face = (points,fill) =>
  `<polygon points="${points.map(vertex=>point(...vertex)).join(" ")}" fill="${fill}" stroke="#101c2a" stroke-width="1.4"/>`;

function block(x0,x1,bottom,top,front,back,[topFill,frontFill,sideFill]){
  return face([[x1,bottom,front],[x1,bottom,back],[x1,top,back],[x1,top,front]],sideFill)
    + face([[x0,bottom,front],[x1,bottom,front],[x1,top,front],[x0,top,front]],frontFill)
    + face([[x0,top,front],[x1,top,front],[x1,top,back],[x0,top,back]],topFill);
}

function pole(x0,x1,name,colors){
  const [x,y]=project((x0+x1)/2,5,-32);
  return block(x0,x1,-66,-53,-36,35,["#5b7186","#344b61","#2c4258"])
    + block(x0,x1,-53,53,-32,31,colors)
    + `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="31" font-weight="700">${name}</text>`;
}

function apparatus(){
  return `
  <svg viewBox="0 0 480 288" role="img" aria-labelledby="induction-rig-title induction-rig-desc">
    <title id="induction-rig-title">Drehspule zwischen zwei Magnetpolen</title>
    <desc id="induction-rig-desc">Das Magnetfeld verläuft von Nord nach Süd. Die Spule dreht sich um die senkrechte Achse. Der gelbe Pfeil steht senkrecht auf ihrer Fläche.</desc>
    <defs>
      <linearGradient id="induction-studio" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#142b41"/><stop offset="1" stop-color="#0b1726"/>
      </linearGradient>
      <radialGradient id="induction-light">
        <stop stop-color="#6ac5e5" stop-opacity=".2"/><stop offset="1" stop-color="#6ac5e5" stop-opacity="0"/>
      </radialGradient>
      <marker id="induction-field-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M1 1 L7 4 L1 7" fill="none" stroke="${field}" stroke-width="1.3"/>
      </marker>
      <marker id="induction-normal-tip" viewBox="0 0 9 9" refX="8" refY="4.5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L9 4.5 L0 9 L2 4.5 Z" fill="${normal}"/>
      </marker>
    </defs>
    <rect width="480" height="288" fill="url(#induction-studio)"/>
    <ellipse cx="240" cy="126" rx="205" ry="125" fill="url(#induction-light)"/>
    <path d="M42 253 L387 253 L441 224 L104 224 Z" fill="#060f19" opacity=".8"/>
    ${block(-171,171,-86,-70,-61,60,["#4b657b","#293e53","#25384b"])}
    ${block(-42,42,-70,-62,-24,24,["#7895a9","#4c677e","#39546c"])}
    <g fill="#c3d6e4" stroke="#253d51" stroke-width="1.5">
      ${[-158,-53,53,158].map(x=>`<circle cx="${project(x,-70,-49)[0]}" cy="${project(x,-70,-49)[1]}" r="3.8"/>`).join("")}
    </g>
    ${pole(-160,-108,"N",["#e27f74","#a94848","#823539"])}
    ${pole(108,160,"S",["#71aee4","#356aa8","#285387"])}
    <g fill="none" stroke="${field}" stroke-width="1.8" stroke-dasharray="6 5" marker-end="url(#induction-field-tip)" opacity=".85">
      ${[[41,11],[2,29],[-39,11]].map(([y,z])=>`<polyline points="${point(-103,y,z)} ${point(103,y,z)}"/>`).join("")}
    </g>
    <path d="M240 57 V217" stroke="#112033" stroke-width="12" stroke-linecap="round"/>
    <path d="M240 57 V217" stroke="#7592aa" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="240" cy="219" rx="15" ry="5" fill="#9cb8cc" stroke="#1a2b3c" stroke-width="2"/>
    <ellipse cx="240" cy="57" rx="6" ry="3" fill="#d9e8ef"/>
    <g stroke="#102037" stroke-width="6" stroke-linejoin="round" fill="none" data-induction-coil-shadow>
      <polygon/><polygon/><polygon/><polygon/>
    </g>
    <g stroke="${copper}" stroke-width="2.6" stroke-linejoin="round" fill="none" data-induction-coil>
      <polygon/><polygon/><polygon/><polygon/>
    </g>
    <circle cx="240" cy="156" r="3.8" fill="${normal}"/>
    <line x1="240" y1="156" stroke="#0b1726" stroke-width="6" data-induction-normal-shadow/>
    <line x1="240" y1="156" stroke="${normal}" stroke-width="2.8" marker-end="url(#induction-normal-tip)" data-induction-normal/>
    <g font-family="system-ui,sans-serif" font-size="17" fill="#ecf5fc">
      <path d="M24 268 H47" stroke="${field}" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="55" y="274">Magnetfeld B</text>
      <path d="M186 268 H209" stroke="${copper}" stroke-width="3"/>
      <text x="217" y="274">Spule</text>
      <path d="M290 268 H313" stroke="${normal}" stroke-width="3"/>
      <text x="321" y="274">Spulennormale</text>
    </g>
  </svg>`;
}

function diagram(duration){
  return `
  <svg viewBox="0 0 480 202" role="img" aria-labelledby="induction-chart-title induction-chart-desc">
    <title id="induction-chart-title">Magnetischer Fluss und Spannung über der Zeit</title>
    <desc id="induction-chart-desc">Oben der Fluss pro Windung, unten die Spannung. Beide Kurven teilen sich die Zeitachse und sind um eine Viertelperiode versetzt. Die Messwerte zur aktuellen Position stehen im Experimentierbereich.</desc>
    <rect width="480" height="202" fill="#122235"/>
    <g stroke="#354e64" stroke-width="1">
      <path d="M34 52 H454 M34 73 H454 M34 94 H454 M34 122 H454 M34 143 H454 M34 164 H454"/>
      ${Array.from({length:5},(_,i)=>{
        const x=xAt(i*duration/4,duration);
        return `<path d="M${x} 49 V168"/>`;
      }).join("")}
    </g>
    <g fill="#e6f1fb" font-family="system-ui,sans-serif" font-size="17">
      <text x="20" y="34" fill="${fluxColor}">Fluss Φ (Wb)</text>
      <text x="454" y="34" text-anchor="end" data-induction-scale="flux"/>
      <text x="20" y="116" fill="${copper}">Spannung U (V)</text>
      <text x="454" y="116" text-anchor="end" data-induction-scale="voltage"/>
      ${Array.from({length:5},(_,i)=>`<text x="${xAt(i*duration/4,duration)}" y="188" text-anchor="middle">${i*duration/4} s</text>`).join("")}
    </g>
    <polyline fill="none" stroke="${fluxColor}" stroke-width="2.4" data-induction-curve="flux"/>
    <polyline fill="none" stroke="${copper}" stroke-width="2.4" data-induction-curve="voltage"/>
    <line y1="46" y2="169" stroke="#dceaf5" stroke-width="1.5" stroke-dasharray="4 3" data-induction-cursor/>
    <circle r="4.5" stroke="#f6fffa" fill="${fluxColor}" data-induction-marker="flux"/>
    <circle r="4.5" stroke="#fff1e7" fill="${copper}" data-induction-marker="voltage"/>
  </svg>`;
}

const fluxY = state => 73 - 21*state.flux/state.maxFlux;
const voltageY = state => 143 - 21*state.voltage/state.peakVoltage;

export function mountInductionView(root,duration,format){
  root.innerHTML = `<div class="induction-view">${apparatus()}${diagram(duration)}</div>`;
  const coil = root.querySelectorAll("[data-induction-coil] polygon");
  const coilShadow = root.querySelectorAll("[data-induction-coil-shadow] polygon");
  const normalLines = root.querySelectorAll("[data-induction-normal], [data-induction-normal-shadow]");
  const cursor = root.querySelector("[data-induction-cursor]");
  const fluxMarker = root.querySelector('[data-induction-marker="flux"]');
  const voltageMarker = root.querySelector('[data-induction-marker="voltage"]');
  const fluxCurve = root.querySelector('[data-induction-curve="flux"]');
  const voltageCurve = root.querySelector('[data-induction-curve="voltage"]');
  const fluxScale = root.querySelector('[data-induction-scale="flux"]');
  const voltageScale = root.querySelector('[data-induction-scale="voltage"]');
  let frequency;

  return (state,params,time)=>{
    const {angle,area,maxFlux,peakVoltage}=state;
    const sin=Math.sin(angle);
    const cos=Math.cos(angle);
    const size=Math.sqrt(area/.1);
    for(let turn=0;turn<coil.length;turn++){
      const width=79*size-turn*3.8;
      const height=63*size-turn*3.8;
      const points=[
        point(-width*sin,height,-width*cos),point(width*sin,height,width*cos),
        point(width*sin,-height,width*cos),point(-width*sin,-height,-width*cos)
      ].join(" ");
      coil[turn].setAttribute("points",points);
      coilShadow[turn].setAttribute("points",points);
    }

    // The coil normal is perpendicular to the rotating loop before projection.
    const [nx,ny]=project(51*cos,0,-51*sin);
    for(const line of normalLines){
      line.setAttribute("x2",nx);
      line.setAttribute("y2",ny);
    }

    // Both axes scale to their own amplitude. Curve shapes depend only on frequency.
    if(frequency!==params.f){
      frequency=params.f;
      const points=Array.from({length:161},(_,i)=>{
        const t=duration*i/160;
        return [xAt(t,duration),inductionAt(params,t)];
      });
      fluxCurve.setAttribute("points",points.map(([x,reading])=>x+","+fluxY(reading)).join(" "));
      voltageCurve.setAttribute("points",points.map(([x,reading])=>x+","+voltageY(reading)).join(" "));
    }

    const fluxLabel="± "+format(maxFlux)+" Wb";
    const voltageLabel="± "+format(peakVoltage)+" V";
    if(fluxScale.textContent!==fluxLabel)fluxScale.textContent=fluxLabel;
    if(voltageScale.textContent!==voltageLabel)voltageScale.textContent=voltageLabel;
    const x=xAt(time,duration);
    cursor.setAttribute("x1",x);
    cursor.setAttribute("x2",x);
    fluxMarker.setAttribute("cx",x);
    fluxMarker.setAttribute("cy",fluxY(state));
    voltageMarker.setAttribute("cx",x);
    voltageMarker.setAttribute("cy",voltageY(state));
  };
}
