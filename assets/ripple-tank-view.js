import {BASIN,rippleAt,rippleHeight} from "./ripple-tank-model.js?v=1";

const stageWidth = 510;
const stageHeight = 308;
const sampleWidth = 128;
const sampleHeight = 80;
const project = (x,y) => [57+12*(x+BASIN.width/2)+3.2*(BASIN.depth/2-y),
  68+11*(y+BASIN.depth/2)];
const origin = project(-BASIN.width/2,-BASIN.depth/2);
const corners = [
  origin,
  project(BASIN.width/2,-BASIN.depth/2),
  project(BASIN.width/2,BASIN.depth/2),
  project(-BASIN.width/2,BASIN.depth/2)
].map(pair=>pair.join(",")).join(" ");
const [leftProbeX,probeY] = project(-BASIN.width/2,BASIN.probeY);
const [rightProbeX] = project(BASIN.width/2,BASIN.probeY);
const waterColor = [32,89,131];
const troughColor = [19,29,72];
const crestColor = [145,243,246];

function source(label,color){
  return `
  <g data-ripple-source="${label}">
    <ellipse cy="2" rx="16" ry="6" fill="#101e30" opacity=".65"/>
    <path d="M0 -36 V0" stroke="#142436" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 -36 V0" stroke="#d8ebf5" stroke-width="3" stroke-linecap="round"/>
    <circle r="5" fill="${color}" stroke="#132435" stroke-width="2" data-ripple-drive/>
    <rect x="-15" y="-54" width="30" height="23" rx="6" fill="${color}" stroke="#132435" stroke-width="2"/>
    <text text-anchor="middle" y="-37" fill="#132435" font-size="19" font-weight="750">${label}</text>
  </g>`;
}

function tankArtwork(){
  return `
  <svg viewBox="0 0 ${stageWidth} ${stageHeight}" role="img" aria-labelledby="ripple-tank-title ripple-tank-desc">
    <title id="ripple-tank-title">Wellenwanne mit zwei Erregern und Messpunkt</title>
    <desc id="ripple-tank-desc">Die Wellen breiten sich auf der Wasseroberfläche kreisförmig aus. Helle Stellen zeigen Wellenberge. Dunkle Stellen zeigen Wellentäler. Die gestrichelten Linien verbinden die Erreger mit dem Messpunkt.</desc>
    <defs>
      <linearGradient id="ripple-tray-front" x2="0" y2="1">
        <stop stop-color="#627f9a"/><stop offset="1" stop-color="#263c52"/>
      </linearGradient>
    </defs>
    <g stroke="#132335" stroke-width="2">
      <path d="M63 285 h29 v17 H63z M381 285 h29 v17 h-29z" fill="#263b51"/>
      <path d="M49 266 H420 V291 H49z" fill="url(#ripple-tray-front)"/>
      <path d="M420 266 L481 66 V90 L420 291Z" fill="#344e66"/>
      <path d="M49 266 L110 65 H481 L420 266 H412 L472 71 H117 L63 262 H420Z" fill="#6888a1"/>
    </g>
    <polygon points="${corners}" fill="none" stroke="#aad2e3" stroke-width="2" opacity=".64"/>
    <path d="M68 275 H401" stroke="#a6bdcf" stroke-width="1.5" opacity=".65"/>
    <g fill="#c5d8e4" stroke="#283b4d" stroke-width="2">
      <circle cx="68" cy="279" r="4"/><circle cx="401" cy="279" r="4"/>
    </g>
    <path d="M${leftProbeX} ${probeY} H${rightProbeX}" stroke="#163046" stroke-width="3" opacity=".75"/>
    <path d="M${leftProbeX} ${probeY} H${rightProbeX}" stroke="#d8ebf6" stroke-width="1" opacity=".85" stroke-dasharray="3 6"/>
    <g stroke-linecap="round" stroke-width="2" stroke-dasharray="5 5" opacity=".9">
      <line data-ripple-path="A" stroke="#baf3fc"/>
      <line data-ripple-path="B" stroke="#ffcb83"/>
    </g>
    <g font-family="system-ui,sans-serif">
      ${source("A","#baf3fc")}
      ${source("B","#ffcb83")}
      <g data-ripple-probe>
        <circle r="8" fill="#172c40" stroke="#fff3b4" stroke-width="2.4"/>
        <circle r="3" fill="#fff3b4"/>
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
  const pixels=image.data;
  const scale=canvas.width/stageWidth;
  const [rightX]=project(BASIN.width/2,-BASIN.depth/2);
  const [frontX,frontY]=project(-BASIN.width/2,BASIN.depth/2);
  context.setTransform(scale*(rightX-origin[0])/sampleWidth,0,scale*(frontX-origin[0])/sampleHeight,
    scale*(frontY-origin[1])/sampleHeight,scale*origin[0],scale*origin[1]);
  let previousKey;

  return ({wave,cosTime,sinTime})=>{
    const key=[wave.spacing,wave.k,wave.phase,wave.sourceB].join("/");
    if(key!==previousKey){
      for(let row=0;row<sampleHeight;row++){
        const y=((row+.5)/sampleHeight-.5)*BASIN.depth;
        for(let col=0;col<sampleWidth;col++){
          const x=((col+.5)/sampleWidth-.5)*BASIN.width;
          const index=row*sampleWidth+col;
          const value=rippleAt(wave,x,y);
          cosine[index]=value.cosine;
          sine[index]=value.sine;
        }
      }
      previousKey=key;
    }
    for(let i=0;i<cosine.length;i++){
      const height=rippleHeight(cosine[i],sine[i],cosTime,sinTime);
      const strength=Math.min(1,Math.abs(height)/2);
      const target=height<0?troughColor:crestColor;
      const offset=i*4;
      pixels[offset]=waterColor[0]+(target[0]-waterColor[0])*strength;
      pixels[offset+1]=waterColor[1]+(target[1]-waterColor[1])*strength;
      pixels[offset+2]=waterColor[2]+(target[2]-waterColor[2])*strength;
      pixels[offset+3]=255;
    }
    sampleContext.putImageData(image,0,0);
    context.drawImage(buffer,0,0);
  };
}

function moveSource(group,line,position,probe,drive){
  const [x,y]=position;
  group.setAttribute("transform",`translate(${x} ${y})`);
  group.querySelector("[data-ripple-drive]").setAttribute("cy",-4*drive);
  line.setAttribute("x1",x);
  line.setAttribute("y1",y);
  line.setAttribute("x2",probe[0]);
  line.setAttribute("y2",probe[1]);
}

export function mountRippleTankView(root){
  root.innerHTML=`
    <div class="ripple-tank"><canvas width="${2*stageWidth}" height="${2*stageHeight}" aria-hidden="true"></canvas>${tankArtwork()}</div>
    <ul class="ripple-tank-legend" aria-label="Legende der Wellenwanne">
      <li style="--ripple-color:rgb(${troughColor})">Wellental</li>
      <li style="--ripple-color:rgb(${waterColor})">Ruhelage</li>
      <li style="--ripple-color:rgb(${crestColor})">Wellenberg</li>
      <li class="ripple-tank-legend-probe">Messpunkt</li>
    </ul>`;
  const drawSurface=mountSurface(root.querySelector("canvas"));
  const sourceA=root.querySelector('[data-ripple-source="A"]');
  const sourceB=root.querySelector('[data-ripple-source="B"]');
  const pathA=root.querySelector('[data-ripple-path="A"]');
  const pathB=root.querySelector('[data-ripple-path="B"]');
  const probe=root.querySelector("[data-ripple-probe]");

  return surface=>{
    const {wave,probeX,cosTime,driveB}=surface;
    const probePosition=project(probeX,BASIN.probeY);
    drawSurface(surface);
    moveSource(sourceA,pathA,project(-wave.spacing/2,BASIN.sourceY),probePosition,cosTime);
    moveSource(sourceB,pathB,project(wave.spacing/2,BASIN.sourceY),probePosition,driveB);
    sourceB.setAttribute("opacity",wave.sourceB?1:.45);
    pathB.setAttribute("visibility",wave.sourceB?"visible":"hidden");
    probe.setAttribute("transform",`translate(${probePosition.join(" ")})`);
  };
}
