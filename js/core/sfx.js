/* Party Time — tiny WebAudio sound effects (no files). */
const PTSfx=(()=>{let a=null;
 function ac(){if(!a){try{a=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(a&&a.state==='suspended')a.resume();return a}
 function tone(f,d,t0,g,type){const c=ac();if(!c||PTVoice.muted)return;const o=c.createOscillator(),v=c.createGain(),t=c.currentTime+(t0||0);
  o.type=type||'triangle';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g||.22,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+d+.02)}
 return {unlock:ac,
  hit(){tone(880,.1,0);tone(1175,.12,.08);tone(1568,.2,.16)},
  oops(){tone(330,.18,0,.2,'sawtooth');tone(247,.25,.14,.18,'sawtooth')},
  join(){tone(660,.1,0);tone(990,.16,.09)},
  tick(){tone(1400,.04,0,.08,'square')},
  go(){tone(523,.1,0);tone(659,.1,.1);tone(784,.18,.2)},
  fanfare(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,i*.14,.22));tone(1319,.5,.6,.2)}};
})();
