/* Party Time — app shell: home game picker, test mode, shared camera stage, game registry.
   A game registers with PT.register({id,title,blurb,art,start(ctx)}); ctx gives it the stage, players lobby, voice and frame hook. */
const PT=(()=>{
 const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
 const games=[];let test=false,frameFn=null,last=null,wake=null,starting=false;
 const opts={synth:Q.has('synth'),fast:parseFloat(Q.get('fast'))||1,nosw:Q.has('nosw')};
 try{test=localStorage.getItem('ptTest')==='1'}catch(e){}
 if(Q.has('test'))test=Q.get('test')!=='0';
 const state={screen:'home',game:null};
 function register(g){games.push(g);if(state.booted)renderTiles()}
 function renderTiles(){$('tiles').innerHTML=games.map(g=>`<button class="tile game" data-game="${g.id}"><div class="art">${g.art()}</div><b class="C">${g.title}</b><small>${g.blurb}</small><span class="go">${PTArt.ICON.play}</span></button>`).join('')+
  `<div class="tile soon" aria-disabled="true"><div class="art">${PTArt.ICON.lock}</div><b class="C">More games<br>coming soon</b><small>Bubble pop, Freeze dance…</small></div>`;
  $('tiles').querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>openGame(b.dataset.game))}
 function setTest(on){test=!!on;try{localStorage.setItem('ptTest',test?'1':'0')}catch(e){}document.body.classList.toggle('test',test);
  const b=$('btnTest');b.innerHTML=PTArt.ICON.bug+(test?'Test mode: ON':'Test mode');b.classList.toggle('on',test);b.setAttribute('aria-pressed',test)}
 function setMuteBtn(){$('btnMute').innerHTML=PTVoice.muted?PTArt.ICON.mute:PTArt.ICON.sound}
 function show(id){['home','stage'].forEach(s=>$(s).hidden=s!==id);state.screen=id}
 async function keepAwake(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){}}
 // --- synthetic people (demo / automated tests only: ?synth=1) ---
 const SY={people:null,auto:{},rng:PTSynth.rng(11)};
 function synthFrame(t){if(SY.custom)return SY.custom(t)||[];const n=test?1:(state.count||4);
  if(!SY.people||SY.people.length!==n)SY.people=Array.from({length:n},(_,i)=>({cx:1-(i+0.5)/n,H:[0.4,0.46,0.5,0.56][i%4]*(n===1?1.2:1),footY:0.84,move:'neutral'}));
  return SY.people.map((p,i)=>{if(p.absent)return null;let mv=p.move;const a=SY.auto[i];
   if(a&&state.round){const R=state.round,dt=t-R.t0,need=R.need[i]||R.moves;
    if(a==='smart'&&R.kind==='simon'&&dt>450&&need[0]!=='freeze')mv=need.length>1?need:need[0];
    if(a==='do'&&dt>450&&need[0]!=='freeze')mv=need.length>1?need:need[0];
    if(a==='wiggle'&&dt>300)mv=Math.floor(dt/350)%2?'handsUp':'airplane'}
   else if(a&&state.lobby&&!state.lobby.slots[i].joined)mv=t%1400<900?'handsUp':'neutral';
   if(Array.isArray(mv))mv=mv.slice();
   return PTSynth.pose({move:mv,cx:p.cx,H:p.H,footY:p.footY,ar:16/9,rng:SY.rng,noise:0.004,sway:p.sway||0,t})}).filter(Boolean)}
 // --- stage ---
 async function startStage(n){
  show('stage');PTStage.init($('cv'));PTStage.resize();keepAwake();
  if(opts.synth){await PTPose.start({video:$('vd'),onFrame:onFrame,synth:synthFrame});return true}
  try{await PTPose.start({video:$('vd'),onFrame:onFrame,numPoses:n});PTPose.setNumPoses(n);return true}
  catch(e){showError(PTPose.camError(e));return false}}
 function showError(msg){$('layer').innerHTML=`<div class="err"><div class="C" style="font-size:40px;color:#FF8FA3">Camera problem</div><div>${msg}</div>
  <div style="display:flex;gap:12px"><button class="btn ghost" id="errHome">${PTArt.ICON.home} Home</button><button class="btn" id="errRetry">Try again</button></div></div>`;
  $('errHome').onclick=goHome;$('errRetry').onclick=()=>{const g=games.find(x=>x.id===state.game);goHome();if(g)openGame(g.id)}}
 function onFrame(f){last=f;PTStage.resize();PTStage.setMap(f.vw,f.vh);
  if(!f.synth){if(!PTStage.drawVideo(f.video))PTStage.clear()}else{PTStage.drawRoom()}
  const dets=f.poses.map(lm=>({lm,sx:PTStage.screenX(lm)}));
  if(f.synth)dets.forEach((d,i)=>PTStage.drawPerson(PTStage.toScreen(d.lm),i));
  frameFn&&frameFn(f,dets);PTStage.drawFx()}
 function goHome(){SY.custom=null;PTVoice.stop();PTPose.stop();frameFn=null;state.round=null;state.lobby=null;state.game=null;$('layer').innerHTML='';$('stage').className='scr';try{wake&&wake.release()}catch(e){}wake=null;show('home')}
 async function openGame(id){if(starting)return;starting=true;PTSfx.unlock();PTVoice.prime();
  const g=games.find(x=>x.id===id);state.game=id;$('layer').innerHTML='';
  const ctx={get test(){return test},setTest:v=>{setTest(v)},fast:opts.fast,synth:opts.synth,state,stage:PTStage,layer:$('layer'),stageEl:$('stage'),
   setFrame:fn=>{frameFn=fn},get last(){return last},home:goHome,startStage,setNumPoses:n=>PTPose.setNumPoses(n),SY};
  PTVoice.setScale(opts.fast);starting=false;try{await g.start(ctx)}catch(e){console.error(e);showError('Something went wrong: '+(e&&e.message))}}
 function boot(){state.booted=true;$('homeBuddy').innerHTML=PTArt.buddy('wave',{cape:'#8E3DFF'});$('rotBuddy').innerHTML=PTArt.buddy('wave');
  renderTiles();setTest(test);setMuteBtn();
  $('btnTest').onclick=()=>setTest(!test);$('btnMute').onclick=()=>{PTVoice.setMuted(!PTVoice.muted);setMuteBtn()};
  if('serviceWorker' in navigator&&!opts.nosw&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(Q.get('go'))openGame(Q.get('go'))}
 return {boot,register,state,opts,get test(){return test},setTest,SY,goHome,games};
})();
window.PT=PT;
