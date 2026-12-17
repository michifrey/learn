const TAU = 2*Math.PI;
const SPEED = 8;
const clean = value => Math.abs(value)<1e-12 ? 0 : value;

export const BASIN = {width:30, depth:18, sourceY:-4, probeY:4};

export const RIPPLE_TANK = {
  id:"interference",
  group:"Wellen, Optik und Akustik",
  name:"Interferenz in der Wellenwanne",
  duration:6,
  params:[
    {key:"spacing",label:"Quellenabstand",min:4,max:16,step:.5,value:8,unit:"cm"},
    {key:"wavelength",label:"Wellenlänge",min:2,max:8,step:.5,value:4,unit:"cm"},
    {key:"phase",label:"Phasenverschiebung von B",min:0,max:360,step:15,value:0,unit:"°"},
    {key:"sourceB",label:"Quelle B",min:0,max:1,step:1,value:1,unit:""},
    {key:"probeX",label:"Messpunkt",min:-13,max:13,step:.5,value:0,unit:"cm"}
  ],
  formula:"y = yₐ + yᵦ · f = c/λ",
  explain:"Zwei Erreger senden kreisförmige Wellen aus. An jedem Ort addieren sich ihre Auslenkungen. Bei 0 cm ist der Messpunkt gleich weit von beiden Quellen entfernt. Die Amplitude gibt an, wie weit das Wasser dort während einer Schwingung maximal ausgelenkt wird.",
  limit:"Idealisierte Kreiswellen mit gleicher Ausgangsamplitude und festem Tempo von 8 cm/s. Die Wellen sind bereits ausgebildet. Dämpfung, Wellenreflexion am Rand und die frequenzabhängige Ausbreitung echter Wasserwellen bleiben ausserhalb des Modells. Die Wasserfarbe zeigt die momentane Auslenkung.",
  experiment:"Lass beide Quellen eingeschaltet und den Messpunkt bei 0 cm. Vergleiche die Amplitude bei 0° und 180°. Spiele beide Einstellungen ab und schalte danach bei 180° Quelle B aus.",
  answer:"Bei 0° treffen beide Wellen am Messpunkt in gleicher Phase ein und die Amplitude ist 2. Bei 180° löschen sie sich dort dauerhaft aus. Mit Quelle A allein beträgt die Amplitude wieder 1.",
  quiz:{
    question:"Der Messpunkt ist gleich weit von beiden Quellen entfernt. Was passiert bei 180° Phasenverschiebung?",
    options:["Die Wellen löschen sich dort aus.","Die Auslenkungen verstärken sich dort.","Das Ergebnis wechselt zwischen Auslöschung und Verstärkung."],
    correct:0,
    explanation:"Die Laufwege sind gleich lang. Deshalb kommt ein Wellenberg der einen Quelle gleichzeitig mit einem Wellental der anderen an. Die gesamte Auslenkung bleibt null."
  }
};

export function rippleAt(wave,x,y){
  const distanceA=Math.hypot(x+wave.spacing/2,y-BASIN.sourceY);
  const distanceB=Math.hypot(x-wave.spacing/2,y-BASIN.sourceY);
  const phaseA=-wave.k*distanceA;
  const phaseB=wave.phase-wave.k*distanceB;
  return {
    difference:clean(distanceB-distanceA),
    cosine:Math.cos(phaseA)+wave.sourceB*Math.cos(phaseB),
    sine:Math.sin(phaseA)+wave.sourceB*Math.sin(phaseB)
  };
}

export function rippleHeight(cosine,sine,cosTime,sinTime){
  return cosine*cosTime-sine*sinTime;
}

export function calculateRippleTank(params,time){
  if(!params||!Number.isFinite(time)||time<0||time>RIPPLE_TANK.duration
    || RIPPLE_TANK.params.some(({key,min,max})=>!Number.isFinite(params[key])||params[key]<min||params[key]>max)
    || !Number.isInteger(params.sourceB))return null;
  const {spacing,wavelength,phase,sourceB,probeX}=params;
  const frequency=SPEED/wavelength;
  const wave={spacing,k:TAU/wavelength,phase:TAU*((phase%360)/360),sourceB};
  const angle=TAU*((time*frequency)%1);
  const cosTime=Math.cos(angle);
  const sinTime=Math.sin(angle);
  const {difference,cosine,sine}=rippleAt(wave,probeX,BASIN.probeY);
  return {
    surface:{wave,probeX,cosTime,sinTime,driveB:sourceB*Math.cos(angle+wave.phase)},
    stats:[
      ["Amplitude am Messpunkt",clean(Math.hypot(cosine,sine)),"rel."],
      ["Auslenkung am Messpunkt",clean(rippleHeight(cosine,sine,cosTime,sinTime)),"rel."],
      ["Wegdifferenz B − A",difference,"cm"],
      ["Frequenz",frequency,"Hz"]
    ]
  };
}
