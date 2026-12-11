/* Party Time — Buddy's voice (on-device speech synthesis) and listening (Web Speech recognition; in browsers this needs internet).
   say() resolves when the line has been spoken (or after an estimate if the browser never reports it). */
const PTVoice=(()=>{
 const synth=window.speechSynthesis||null,Utt=window.SpeechSynthesisUtterance||null;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
 let muted=false,voice=null,scale=1,log=[];
 try{muted=localStorage.getItem('ptMute')==='1'}catch(e){}
 function pickVoice(){if(!synth||!synth.getVoices)return null;const v=synth.getVoices();if(!v.length)return null;
  const lang=(navigator.language||'en').slice(0,2);
  return v.find(x=>/en/i.test(x.lang)&&/(samantha|google us english|karen|daniel|aria|jenny)/i.test(x.name))||v.find(x=>x.lang&&x.lang.slice(0,2)===lang&&x.localService)||v.find(x=>x.lang&&x.lang.slice(0,2)===lang)||null}
 if(synth&&synth.addEventListener)synth.addEventListener('voiceschanged',()=>{voice=pickVoice()});
 function est(text){return (700+text.length*62)*scale}
 function say(text,o={}){
  log.push({t:Date.now(),say:text});
  return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};
   const cap=setTimeout(fin,est(text)+2500*scale);
   if(muted||!synth||!Utt){setTimeout(()=>{clearTimeout(cap);fin()},est(text)*0.85);return}
   try{synth.cancel();const u=new Utt(text);u.rate=o.rate||1.02;u.pitch=o.pitch||1.15;u.volume=1;voice=voice||pickVoice();if(voice)u.voice=voice;else u.lang=navigator.language||'en-US';
    u.onend=()=>{clearTimeout(cap);setTimeout(fin,80)};u.onerror=()=>{clearTimeout(cap);setTimeout(fin,est(text)*0.6)};synth.speak(u);
    // some browsers never fire onend: fall back to an estimate (capped above)
    setTimeout(()=>{try{if(!synth.speaking&&!synth.pending){clearTimeout(cap);fin()}}catch(e){}},est(text)+400*scale)}catch(e){clearTimeout(cap);fin()}})}
 function prime(){try{if(synth&&Utt&&!muted){const u=new Utt(' ');u.volume=0;synth.speak(u)}}catch(e){}}
 function stop(){try{synth&&synth.cancel()}catch(e){}if(cur)try{cur.abort()}catch(e){}}
 let cur=null;
 /* listen once. Resolves {text, alts} or null (no speech, error, unsupported, or timeout) */
 function listen(o={}){
  return new Promise(res=>{if(!SR||o.disabled){res(null);return}
   let r;try{r=new SR()}catch(e){res(null);return}
   cur=r;let done=false,best=null;const fin=v=>{if(done)return;done=true;clearTimeout(to);cur=null;try{r.abort()}catch(e){}log.push({t:Date.now(),heard:v&&v.text});res(v)};
   r.lang=o.lang||navigator.language||'en-US';r.interimResults=false;r.maxAlternatives=4;r.continuous=false;
   r.onresult=e=>{const alts=[];for(const a of e.results[0])alts.push(a.transcript);best={text:alts[0]||'',alts};fin(best)};
   r.onerror=e=>{fin(e&&e.error==='not-allowed'?{error:'not-allowed'}:null)};r.onend=()=>fin(best);
   const to=setTimeout(()=>fin(best),(o.timeout||6000)*Math.max(scale,0.3));
   try{r.start();o.onStart&&o.onStart()}catch(e){fin(null)}})}
 return {say,prime,stop,listen,get hasListen(){return !!SR},get muted(){return muted},
  setMuted(b){muted=!!b;try{localStorage.setItem('ptMute',muted?'1':'0')}catch(e){}if(muted)try{synth&&synth.cancel()}catch(e){}},
  setScale(s){scale=s},get log(){return log}};
})();
