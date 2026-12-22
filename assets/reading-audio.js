/* Speech and a gentle tone are only started after the learner presses play. */
export function readingVoice(voices){
 const german=voices.filter(voice=>/^de(?:[-_]|$)/i.test(voice.lang));
 const swiss=voice=>/^de[-_]ch$/i.test(voice.lang);
 return german.find(voice=>voice.localService&&swiss(voice))??german.find(voice=>voice.localService)??
  german.find(swiss)??german[0]??null;
}
function waitForCue(signal,timeout,register){
 return new Promise(resolve=>{
  if(signal.aborted){resolve(false);return;}
  let settled=false,release=()=>{};
  const abort=()=>finish(false);
  const timer=setTimeout(abort,timeout);
  function finish(ok){
   if(settled)return;
   settled=true;
   clearTimeout(timer);
   signal.removeEventListener("abort",abort);
   release();
   resolve(ok);
  }
  signal.addEventListener("abort",abort,{once:true});
  try{
   release=register(finish);
   if(settled)release();
  }catch{finish(false);}
 });
}
export function createReadingPlayer(host=window){
 const speech=host.speechSynthesis,Voice=host.SpeechSynthesisUtterance,Audio=host.AudioContext??host.webkitAudioContext;
 let active=null,context=null;
 function stop(){
  if(!active)return;
  active.abort();active=null;
  speech.cancel();
 }
 function speak(text,signal,v,rate){
  return waitForCue(signal,10000,done=>{
   const utterance=new Voice(text);
   utterance.lang=v?.lang??"de-CH";
   if(v)utterance.voice=v;
   utterance.rate=rate;
   utterance.onend=()=>done(true);
   utterance.onerror=()=>done(false);
   speech.speak(utterance);
   return ()=>{utterance.onend=null;utterance.onerror=null;};
  });
 }
 function beep(signal){
  return waitForCue(signal,2000,done=>{
   const oscillator=context.createOscillator(),volume=context.createGain(),at=context.currentTime;
   oscillator.type="sine";oscillator.frequency.value=660;
   volume.gain.setValueAtTime(.002,at);
   volume.gain.linearRampToValueAtTime(.14,at+.025);
   volume.gain.exponentialRampToValueAtTime(.002,at+.22);
   oscillator.connect(volume);volume.connect(context.destination);
   oscillator.onended=()=>done(true);
   oscillator.start(at);oscillator.stop(at+.23);
   return ()=>{oscillator.onended=null;try{oscillator.stop();}catch{}oscillator.disconnect();volume.disconnect();};
  });
 }
 const available=(needsTone=true)=>Boolean(speech?.speak&&speech?.cancel&&Voice&&(!needsTone||Audio));
 async function play(parts,onCue=()=>{},{rate=.85}={}){
  stop();
  const needsTone=parts.includes(null);
  if(!available(needsTone))return false;
  const voices=speech.getVoices?.()??[],voice=readingVoice(voices);
  if(voices.length&&!voice)return false;
  const job=new AbortController();
  active=job;
  let ok=false;
  try{
   let unlocked=Promise.resolve(true);
   if(needsTone){
    context??=new Audio();
    if(context.state!=="running")unlocked=Promise.resolve(context.resume()).then(()=>true,()=>false);
   }
   for(const [index,part] of parts.entries()){
    if(job.signal.aborted)return false;
    if(part==="")continue;
    onCue(part===null?"gap":"speech",index);
    const contextReady=part===null?await waitForCue(job.signal,2000,done=>{
     unlocked.then(done);return ()=>{};
    }):false;
    const reached=part===null?contextReady&&await beep(job.signal):await speak(part,job.signal,voice,rate);
    if(!reached)return false;
   }
   ok=true;return true;
  }catch{return false;}
  finally{
   if(active===job){active=null;if(!ok)speech.cancel();}
  }
 }
 function close(){
  stop();
  if(context&&context.state!=="closed")context.close().catch(()=>{});
  context=null;
 }
 return {available,play,stop,close};
}
