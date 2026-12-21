import {BASIN,rippleAt,rippleHeight} from "./ripple-tank-model.js?v=1";

const stageWidth = 548;
const stageHeight = 358;
const sampleWidth = 168;
const sampleHeight = 110;
const project = (x,y,z=0) => [274+10.8*x-6.6*y,174+3.7*x+7.4*y-z];
const origin = project(-BASIN.width/2,-BASIN.depth/2);
const halfWidth=BASIN.width/2;
const halfDepth=BASIN.depth/2;
const corners=[[-halfWidth,-halfDepth],[halfWidth,-halfDepth],[halfWidth,halfDepth],[-halfWidth,halfDepth]];
const point = (x,y,z) => project(x,y,z).map(value=>value.toFixed(2)).join(",");
const points = vertices => vertices.map(vertex=>point(...vertex)).join(" ");
const [leftProbeX,leftProbeY] = project(-halfWidth,BASIN.probeY);
const [rightProbeX,rightProbeY] = project(halfWidth,BASIN.probeY);
const waterColor = [54,114,135];
const troughColor = [25,56,83];
const crestColor = [217,246,242];
const nodeColor = [30,49,72];
const amplitudeColor = [239,168,66];

const pane = (a,b,top,bottom,fill,stroke="#718994") =>
  `<polygon points="${points([[...a,top],[...b,top],[...b,bottom],[...a,bottom]])}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>`;

function rail(a,b){
  return `
    <path d="M${point(...a,49)} L${point(...b,49)}" stroke="#667d89" stroke-width="12" stroke-linecap="round"/>
    <path d="M${point(...a,50.5)} L${point(...b,50.5)}" stroke="url(#ripple-rail)" stroke-width="9" stroke-linecap="round"/>
    <path d="M${point(...a,52)} L${point(...b,52)}" stroke="#f1f8f8" stroke-opacity=".82" stroke-width="1.5"/>`;
}

function screw(x,y,z){
  const [sx,sy]=project(x,y,z);
  return `<g transform="translate(${sx} ${sy})"><ellipse rx="3.3" ry="2.4" fill="#f3f7f7" stroke="#6c838d"/>
    <path d="M-1.4 .6 L1.4 -.6" stroke="#6f8186"/></g>`;
}

function source(label,color){
  return `
  <g data-ripple-source="${label}">
    <ellipse cy="1" rx="11" ry="5" fill="#f5ffff" opacity=".37"/>
    <g opacity=".7" stroke="#355c6e" stroke-width="1.2">
      <path d="M-2 -38 V0 H2 V-38" fill="#b6cbd2"/>
    </g>
    <g data-ripple-drive>
      <path d="M0 -31 V0" stroke="#52707d" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-.8 -31 V0" stroke="#eaf4f7" stroke-width="1.1" stroke-linecap="round"/>
      <ellipse cy="1" rx="4.5" ry="3.2" fill="${color}" stroke="#466375" stroke-width="1.2"/>
    </g>
    <path d="M-15 -54 l5 -4 h27 l-4 4z" fill="#e7eff1" stroke="#718995"/>
    <rect x="-15" y="-54" width="29" height="23" rx="3" fill="url(#ripple-carriage)" stroke="#617a89"/>
    <rect x="-9" y="-52" width="17" height="18" rx="2.5" fill="${color}"/>
    <text text-anchor="middle" y="-38" fill="#1d3b4c" font-size="15" font-weight="760">${label}</text>
    <circle cx="-12" cy="-50" r="1.5" fill="#eff7f8" stroke="#82979e"/>
    <circle cx="11" cy="-35" r="1.5" fill="#eff7f8" stroke="#82979e"/>
  </g>`;
}

function tankArtwork(){
  const [a,b,c,d]=corners;
  const railEnds=[[-halfWidth-.24,BASIN.sourceY],[halfWidth+.24,BASIN.sourceY]];
  const railSupports=railEnds.map(([x,y])=>{
    const [sx,sy]=project(x,y);
    return `<g transform="translate(${sx} ${sy})">
      <ellipse cy="1" rx="10" ry="5" fill="#8399a3" stroke="#5e7684"/>
      <rect x="-5" y="-51" width="10" height="51" rx="2" fill="url(#ripple-carriage)" stroke="#607987"/>
      <ellipse cy="-51" rx="5" ry="2.5" fill="#edf4f5" stroke="#6f8791"/>
      <path d="M-5 -16 H5" stroke="#91a7af"/>
    </g>`;
  }).join("");
  const frame = (p,q) => pane(p,q,0,-6,"url(#ripple-carriage)");
  const feet=[c,d,b].map(([x,y])=>{
    const [sx,sy]=project(x*.96,y*.9,-19);
    return `<g transform="translate(${sx} ${sy})"><path d="M-10 0 H10 V14 L5 17 H-10Z" fill="#576c77" stroke="#455f6c"/>
      <path d="M-8 1 H8 V10 H-8Z" fill="url(#ripple-carriage)"/></g>`;
  }).join("");
  return `
  <svg viewBox="0 0 ${stageWidth} ${stageHeight}" role="img" aria-labelledby="ripple-tank-title ripple-tank-desc">
    <title id="ripple-tank-title">Wellenwanne mit zwei Erregern und Messpunkt</title>
    <desc id="ripple-tank-desc" data-ripple-description>Die Erreger hängen an einer Schiene über dem Becken. Die Wasserfarbe zeigt die momentane Auslenkung. Die gestrichelten Linien verbinden die Erreger mit dem Messpunkt.</desc>
    <defs>
      <linearGradient id="ripple-carriage" x2="0" y2="1">
        <stop stop-color="#f8ffff"/><stop offset=".48" stop-color="#beced4"/><stop offset="1" stop-color="#91a9b5"/>
      </linearGradient>
      <linearGradient id="ripple-rail" x2="0" y2="1">
        <stop stop-color="#e9f2f5"/><stop offset=".5" stop-color="#9fb4bd"/><stop offset="1" stop-color="#617b8a"/>
      </linearGradient>
      <linearGradient id="ripple-glass" x2="0" y2="1">
        <stop stop-color="#d0e9ec" stop-opacity=".76"/><stop offset=".29" stop-color="#6aabc4" stop-opacity=".62"/>
        <stop offset=".8" stop-color="#357b99" stop-opacity=".8"/><stop offset="1" stop-color="#87becf" stop-opacity=".68"/>
      </linearGradient>
    </defs>
    ${feet}
    ${pane(b,c,-1,-22,"url(#ripple-glass)")}
    ${pane(d,c,-1,-22,"url(#ripple-glass)")}
    ${pane(b,c,-20,-26,"url(#ripple-rail)")}
    ${pane(d,c,-20,-26,"url(#ripple-carriage)")}
    ${frame(b,c)}
    ${frame(d,c)}
    <polygon points="${points(corners)}" fill="none" stroke="#7f9eaa" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="${points(corners)}" fill="none" stroke="#f4ffff" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M${point(...d,-13)} L${point(...c,-13)} L${point(...b,-13)}" fill="none" stroke="#eafcfd" stroke-width="1.2" opacity=".74"/>
    ${corners.map(([x,y])=>screw(x,y,1)).join("")}
    <g stroke="#536975" stroke-width=".8" opacity=".8">
      ${Array.from({length:29},(_,i)=>{
        const x=i-14;
        return `<path d="M${point(x,halfDepth,-21)} v${x%5===0?3.2:1.7}"/>`;
      }).join("")}
    </g>
    <path d="M${leftProbeX} ${leftProbeY} L${rightProbeX} ${rightProbeY}" stroke="#132c3d" stroke-width="3" opacity=".6"/>
    <path d="M${leftProbeX} ${leftProbeY} L${rightProbeX} ${rightProbeY}" stroke="#dcecf1" stroke-width="1.15" opacity=".85" stroke-dasharray="3 6"/>
    <g stroke-linecap="round" stroke-width="1.8" stroke-dasharray="5 5">
      <line data-ripple-path="A" stroke="#c4f6ff"/>
      <line data-ripple-path="B" stroke="#ffd591"/>
    </g>
    ${railSupports}
    ${rail(...railEnds)}
    <g font-family="system-ui,sans-serif">
      ${source("A","#c4eaf3")}
      ${source("B","#fbd59f")}
      <g data-ripple-probe>
        <circle r="8" fill="#263d49" stroke="#fff4be" stroke-width="2.2"/>
        <circle r="2.7" fill="#fff4be"/>
      </g>
    </g>
  </svg>`;
}

function mountSurface(canvas){
  const context=canvas.getContext("2d");
  if(!context)return ()=>{};
  const buffer=canvas.ownerDocument.createElement("canvas");
  buffer.width=sampleWidth;
  buffer.height=sampleHeight;
  const sampleContext=buffer.getContext("2d");
  if(!sampleContext)return ()=>{};
  const image=sampleContext.createImageData(sampleWidth,sampleHeight);
  const cosine=new Float32Array(sampleWidth*sampleHeight);
  const sine=new Float32Array(cosine.length);
  const heights=new Float32Array(cosine.length);
  const amplitudes=new Float32Array(cosine.length);
  const pixels=image.data;
  const scale=canvas.width/stageWidth;
  const [rightX,rightY]=project(BASIN.width/2,-BASIN.depth/2);
  const [frontX,frontY]=project(-BASIN.width/2,BASIN.depth/2);
  context.setTransform(scale*(rightX-origin[0])/sampleWidth,scale*(rightY-origin[1])/sampleWidth,scale*(frontX-origin[0])/sampleHeight,
    scale*(frontY-origin[1])/sampleHeight,scale*origin[0],scale*origin[1]);
  let previousKey;
  let amplitudeWasVisible=false;

  return ({wave,cosTime,sinTime},showAmplitude)=>{
    const key=[wave.spacing,wave.k,wave.phase,wave.sourceB].join("/");
    if(showAmplitude&&amplitudeWasVisible&&key===previousKey)return;
    if(key!==previousKey){
      for(let row=0;row<sampleHeight;row++){
        const y=((row+.5)/sampleHeight-.5)*BASIN.depth;
        for(let col=0;col<sampleWidth;col++){
          const x=((col+.5)/sampleWidth-.5)*BASIN.width;
          const index=row*sampleWidth+col;
          const value=rippleAt(wave,x,y);
          cosine[index]=value.cosine;
          sine[index]=value.sine;
          amplitudes[index]=Math.hypot(value.cosine,value.sine);
        }
      }
      previousKey=key;
    }
    if(!showAmplitude){
      for(let i=0;i<heights.length;i++)heights[i]=rippleHeight(cosine[i],sine[i],cosTime,sinTime);
    }
    for(let row=0;row<sampleHeight;row++){
      const up=Math.max(0,row-1)*sampleWidth;
      const down=Math.min(sampleHeight-1,row+1)*sampleWidth;
      for(let col=0;col<sampleWidth;col++){
        const i=row*sampleWidth+col;
        const height=heights[i];
        const strength=Math.min(1,(showAmplitude?amplitudes[i]:Math.abs(height))/2);
        const base=showAmplitude?nodeColor:waterColor;
        const target=showAmplitude?amplitudeColor:height<0?troughColor:crestColor;
        const offset=i*4;

        // A soft reflection follows the slope of the same surface that drives the colour.
        const dx=heights[i+(col<sampleWidth-1?1:0)]-heights[i-(col>0?1:0)];
        const dy=heights[down+col]-heights[up+col];
        const slope=.53*dx-.36*dy;
        const glint=showAmplitude?0:52*Math.max(0,1-5*Math.abs(slope-.15))*Math.min(1,Math.abs(slope)*4);
        for(let c=0;c<3;c++){
          pixels[offset+c]=base[c]+(target[c]-base[c])*strength+glint;
        }
        pixels[offset+3]=255;
      }
    }
    sampleContext.putImageData(image,0,0);
    context.drawImage(buffer,0,0);
    amplitudeWasVisible=showAmplitude;
  };
}

function moveSource(group,actuator,line,position,probe,drive){
  const [x,y]=position;
  group.setAttribute("transform",`translate(${x} ${y})`);
  actuator.setAttribute("transform",`translate(0 ${-3.5*drive})`);
  line.setAttribute("x1",x);
  line.setAttribute("y1",y);
  line.setAttribute("x2",probe[0]);
  line.setAttribute("y2",probe[1]);
}

export function mountRippleTankView(root){
  root.innerHTML=`
    <div class="ripple-tank"><canvas width="${2*stageWidth}" height="${2*stageHeight}" aria-hidden="true"></canvas>${tankArtwork()}</div>
    <div class="ripple-tank-tools">
      <button type="button" class="btn btn--ghost" aria-pressed="false" data-ripple-amplitude>Amplitude anzeigen</button>
      <ul class="lab-scene-legend" aria-label="Legende der Wellenwanne" data-ripple-legend="height">
        <li style="--lab-color:rgb(${troughColor})">Wellental</li>
        <li style="--lab-color:rgb(${waterColor})">Ruhelage</li>
        <li style="--lab-color:rgb(${crestColor})">Wellenberg</li>
        <li class="lab-legend-probe">Messpunkt</li>
      </ul>
      <ul class="lab-scene-legend" aria-label="Legende für die Amplitude" data-ripple-legend="amplitude" hidden>
        <li style="--lab-color:rgb(${nodeColor})">Amplitude 0</li>
        <li style="--lab-color:rgb(${amplitudeColor})">Amplitude 2</li>
        <li class="lab-legend-probe">Messpunkt</li>
      </ul>
    </div>`;
  const drawSurface=mountSurface(root.querySelector("canvas"));
  const sourceA=root.querySelector('[data-ripple-source="A"]');
  const sourceB=root.querySelector('[data-ripple-source="B"]');
  const actuatorA=sourceA.querySelector("[data-ripple-drive]");
  const actuatorB=sourceB.querySelector("[data-ripple-drive]");
  const pathA=root.querySelector('[data-ripple-path="A"]');
  const pathB=root.querySelector('[data-ripple-path="B"]');
  const probe=root.querySelector("[data-ripple-probe]");
  const modeButton=root.querySelector("[data-ripple-amplitude]");
  const heightLegend=root.querySelector('[data-ripple-legend="height"]');
  const amplitudeLegend=root.querySelector('[data-ripple-legend="amplitude"]');
  const description=root.querySelector("[data-ripple-description]");
  const defaultDescription=description.textContent;
  let showAmplitude=false;
  let displayedSurface;
  modeButton.onclick=()=>{
    showAmplitude=!showAmplitude;
    modeButton.setAttribute("aria-pressed",String(showAmplitude));
    heightLegend.hidden=showAmplitude;
    amplitudeLegend.hidden=!showAmplitude;
    description.textContent=showAmplitude?"Die Farbe zeigt die Amplitude. Dunkle Zonen zeigen Auslöschung, helle Zonen starke Schwingung.":defaultDescription;
    if(displayedSurface)drawSurface(displayedSurface,showAmplitude);
  };

  return surface=>{
    const {wave,probeX,cosTime,driveB}=surface;
    const probePosition=project(probeX,BASIN.probeY);
    displayedSurface=surface;
    drawSurface(surface,showAmplitude);
    moveSource(sourceA,actuatorA,pathA,project(-wave.spacing/2,BASIN.sourceY),probePosition,cosTime);
    moveSource(sourceB,actuatorB,pathB,project(wave.spacing/2,BASIN.sourceY),probePosition,driveB);
    sourceB.setAttribute("opacity",wave.sourceB?1:.45);
    pathB.setAttribute("visibility",wave.sourceB?"visible":"hidden");
    probe.setAttribute("transform",`translate(${probePosition.join(" ")})`);
  };
}
