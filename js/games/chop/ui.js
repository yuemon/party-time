/* Ninja Chop — Party Time game 2. Players take turns (one person in view, upper body is enough).
   Screens: lobby (shared) -> for each player: call-up + 3-2-1 -> 30 s turn (Easy: 40 s, 5 lives) -> turn over -> podium. */
(function(){
const E=ChopEngine,A=PTArt,CA=ChopArt;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LVN={easy:'Easy',medium:'Medium',hard:'Hard'};
let SID=0;
const LOBBY={autoJoin:true,suit:{cape:false}};
async function start(ctx){
 const ok=await ctx.startStage(ctx.test?1:4);if(!ok)return;
 const sid=++SID;ctx.state.chopSid=sid;const gone=()=>ctx.state.chopSid!==sid||ctx.state.game!=='chop';
 ctx.SY.custom=null;let players=await PTLobby.run(ctx,LOBBY);
 for(;;){if(gone())return;const next=await game(ctx,players,gone);if(gone()||next==='home'||next==='quit')return;
  if(next==='new'){ctx.SY.custom=null;players=await PTLobby.run(ctx,{...LOBBY,prev:players})}}}
function hearts(n,max){let h='';for(let i=0;i<max;i++)h+=heart(i<n);return h}
function heart(full){return `<svg viewBox="0 0 100 100" class="${full?'':'lost'}"><path d="M50 86C20 66 8 50 8 32 8 18 19 10 30 10c9 0 16 5 20 12 4-7 11-12 20-12 11 0 22 8 22 22 0 18-12 34-42 54z" fill="${full?'#FF4D6D':'#4A5460'}" stroke="${full?'#fff':'#2A313A'}" stroke-width="6" stroke-linejoin="round"/>${full?'<ellipse cx="31" cy="30" rx="7" ry="10" fill="rgba(255,255,255,.55)" transform="rotate(25 31 30)"/>':'<path d="M50 22l-7 16 12 8-8 18" stroke="#1B222B" stroke-width="6" fill="none" stroke-linejoin="round"/>'}</svg>`}
function ring(frac,col){const R=52,C=2*Math.PI*R;return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" stroke="#2C3845" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="${R}" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${(C*Math.max(0,frac)).toFixed(1)} ${C.toFixed(1)}"/></svg>`}
// pick the tracked person: the biggest (closest) body in view
function pick(dets){let best=null,bs=0;for(const d of dets){const p=PTStage.toScreen(d.lm);const s=Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y);if(p[11].v>0.4&&p[12].v>0.4&&s>bs){bs=s;best={d,p,sw:s}}}return best}
function handsOf(p){return [[15,19],[16,20]].map(([w,i])=>{const a=p[w],b=p[i];if(!a||a.v<0.5)return null;const k=b&&b.v>0.4?0.5:0;return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}})}
async function game(ctx,players,gone0){
 const st=ctx.state,lay=ctx.layer,sc=ctx.fast,W=ms=>sleep(ms*sc);let quit=false;const gone=()=>quit||gone0();
 const C={results:[],order:players.map(p=>p.id),turn:-1,phase:'start',T:null,log:[]};st.chop=C;
 ctx.setNumPoses(1);ctx.stageEl.classList.add('chop');
 if(ctx.synth)ctx.SY.custom=synthDriver(ctx,C);
 const quitBtn=()=>{const b=lay.querySelector('#chQuit');if(b)b.onclick=()=>{quit=true;PTVoice.stop();ctx.home()}};
 for(let i=0;i<players.length;i++){if(gone())return 'quit';C.turn=i;const p=players[i];
  await callUp(ctx,C,players,i,W,gone,quitBtn);if(gone())return 'quit';
  const res=await playTurn(ctx,C,p,gone,quitBtn);if(gone())return 'quit';
  C.results.push({id:p.id,name:p.name,level:p.level,color:p.color.key,...res});C.log.push({i,name:p.name,...res});
  await turnOver(ctx,C,players,i,W,gone);if(gone())return 'quit'}
 C.phase='podium';C.final=Object.fromEntries(C.results.map(r=>[r.id,r.score]));
 return podium(ctx,players,C)}
// ---------- call-up: "Sam, your turn!" + stand-here box + 3-2-1 ----------
async function callUp(ctx,C,players,i,W,gone,quitBtn){const p=players[i],L=E.LEVELS[p.level],lay=ctx.layer;C.phase='call';
 lay.innerHTML=`<div class="chGuide" id="chGuide"><span class="lab C" id="chGLab">Stand here</span></div>
  <button class="btn ghost chQuit" id="chQuit" aria-label="Home">${A.ICON.home}</button>
  <div class="chOrder">${orderRows(players,C,i,'call')}</div>
  <div class="chCall" style="--c:${p.color.hex}"><div class="bud">${A.buddy('wave',{talk:true})}</div><div class="who C">${esc(p.name)},</div><div class="sub C">your turn!</div>
   <div class="chLv">${A.LEVEL[p.level]}<span>${LVN[p.level]} · ${L.time} sec · ${L.lives} lives</span></div></div>
  <div class="chCount C" id="chCount" hidden></div>`;quitBtn();
 const g=lay.querySelector('#chGuide'),lab=lay.querySelector('#chGLab');let inBox=false,seen=false;
 ctx.setFrame((f,dets)=>{const b=pick(dets);seen=!!b;inBox=false;if(!b)return;const W2=PTStage.W,mx=(b.p[11].x+b.p[12].x)/2;inBox=mx>W2*0.3&&mx<W2*0.7;
  PTStage.suit(b.p,p.color,{cape:false})});
 const upd=()=>{g.classList.toggle('ok',inBox);lab.textContent=inBox?'Great spot!':seen?'Move into the box':'Stand here'};
 const iv=setInterval(upd,150);
 try{await PTVoice.say(`${p.name}, your turn!`);if(gone())return;
  const t0=performance.now();let nudged=false;
  while(!inBox&&performance.now()-t0<9000*ctx.fast){if(gone())return;if(!nudged&&performance.now()-t0>1800*ctx.fast){nudged=true;PTVoice.say('Step into the box.')}await sleep(100)}
  const cEl=lay.querySelector('#chCount');cEl.hidden=false;
  for(const n of ['3','2','1']){if(gone())return;cEl.textContent=n;cEl.classList.remove('go');PTSfx.tick();PTVoice.say(n);await W(850)}
  cEl.textContent='Chop!';cEl.classList.add('go');PTSfx.go();PTVoice.say('Chop!');await W(450)}
 finally{clearInterval(iv)}}
function orderRows(players,C,cur,phase){return `<div class="h C">Turn order</div>`+players.map((q,k)=>{const r=C.results.find(x=>x.id===q.id);
  const stt=r?`<b>✓ ${r.score}</b>`:k===cur?(phase==='call'?'<b class="now">▶ Now</b>':'<b class="now">Up next</b>'):'<b class="wait">Waiting</b>';
  return `<div class="r ${k===cur?'cur':''}" style="--c:${q.color.hex}"><i>${k+1}</i><span>${esc(q.name)}</span>${stt}</div>`}).join('')}
// ---------- one turn ----------
function playTurn(ctx,C,p,gone,quitBtn){return new Promise(resolve=>{
 const lay=ctx.layer,col=p.color,dpr=PTStage.dpr;C.phase='play';
 lay.innerHTML=`<div class="chHud"><div class="chScore" style="--c:${col.hex}"><span class="tag C ${col.key==='yellow'?'y':''}">${esc(p.name)}</span><span class="n C" id="chPts">0</span></div>
  <div class="chLives" id="chLives"></div><div class="chTimer" id="chTimer"></div>
  <div class="chLvl C">${A.LEVEL[p.level]}${LVN[p.level]}</div></div>
  <button class="btn ghost chQuit" id="chQuit" aria-label="Home">${A.ICON.home}</button>
  <div class="chCombo C" id="chCombo" hidden></div><div class="chOops C" id="chOops" hidden><b>Oops! A bomb!</b><span id="chOopsS"></span></div>
  <div class="chSlow C" id="chSlow" hidden><svg viewBox="-30 -30 60 60"><path d="M0-24V24M-21-12L21 12M-21 12L21-12" stroke="#BFF3FF" stroke-width="6" stroke-linecap="round"/></svg>Slow-mo!</div>
  ${ctx.test?'<div class="dbg chDbg" id="chDbg"></div>':''}`;quitBtn();
 const $=id=>lay.querySelector('#'+id);
 const T=new E.Turn({level:p.level,aspect:PTStage.W/PTStage.H,seed:ctx.synth?101+C.turn*17:(Date.now()%100000)+1,rate:1/ctx.fast});C.T=T;
 const halves=[],drops=[],pops=[],puffs=[],trails=[[],[]],sm=[null,null];let hudKey='',comboT=0,oopsT=0,dbgT=0,lastHands=[null,null];
 let finished=false;const fin=()=>{if(finished)return;finished=true;clearInterval(watch);ctx.stageEl.classList.remove('slow','oops');ctx.setFrame(()=>{});resolve(T.result())};
 const watch=setInterval(()=>{if(gone())fin()},200);
 T.start(performance.now());
 let lastF=null;ctx.setFrame((f,dets)=>{if(finished)return;const now=performance.now(),fdt=lastF==null?16:now-lastF;lastF=now;const Hc=PTStage.H,g=PTStage.ctx;
  const b=pick(dets);let hands=[null,null],sw=0.2;
  if(b){PTStage.suit(b.p,col,{cape:false});PTStage.tag(b.p,p,col);sw=b.sw/Hc;
   hands=handsOf(b.p).map((h,k)=>{if(!h){sm[k]=null;return null}const s=sm[k];sm[k]=s?{x:s.x+(h.x-s.x)*0.7,y:s.y+(h.y-s.y)*0.7}:h;return {x:sm[k].x/Hc,y:sm[k].y/Hc}})}
  else sm[0]=sm[1]=null;
  lastHands=hands;T.input(now,hands,sw);const ev=T.step(now);
  hands.forEach((h,k)=>{if(h){trails[k].push({x:h.x*Hc,y:h.y*Hc,t:now})}else trails[k].length=0;while(trails[k].length&&now-trails[k][0].t>260)trails[k].shift()});
  for(const e of ev)onEvent(e,now,Hc);
  // items
  T.items.forEach(it=>CA.draw(g,it,it.x*Hc,it.y*Hc,it.r*Hc,{t:now}));
  // pieces + juice
  const dt=Math.min(50,fdt)/1000*(T.slowmo()?E.consts.SLOW_K:1)/ctx.fast;
  for(let i=halves.length-1;i>=0;i--){const h=halves[i];h.vy+=1.6*Hc*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;h.life-=dt;if(h.life<=0||h.y>Hc*1.2){halves.splice(i,1);continue}g.globalAlpha=Math.min(1,h.life*2);CA.half(g,h);g.globalAlpha=1}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy+=1.2*Hc*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.life-=dt*1.6;if(d.life<=0){drops.splice(i,1);continue}g.globalAlpha=Math.max(0,d.life);g.fillStyle=d.c;g.beginPath();g.arc(d.x,d.y,d.r,0,7);g.fill()}g.globalAlpha=1;
  for(let i=puffs.length-1;i>=0;i--){const q=puffs[i],u=(now-q.t)/(900*ctx.fast);if(u>=1){puffs.splice(i,1);continue}CA.puff(g,q.x,q.y,q.r,u);
   g.globalAlpha=1-u*0.6;CA.draw(g,{kind:'bomb',rot:Math.sin(now/60)*0.3},q.x,q.y,q.r*(1-u*0.25),{dizzy:true});g.globalAlpha=1}
  trails.forEach((tr,k)=>CA.trail(g,tr,col.hex,now,260,T.hands[k].fast));
  for(let i=pops.length-1;i>=0;i--){const q=pops[i],u=(now-q.t)/(800*ctx.fast);if(u>=1){pops.splice(i,1);continue}
   const fs=Math.round((q.big?62:48)*Hc/800);g.font=`800 ${fs}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   g.globalAlpha=1-u*u;g.lineWidth=fs*0.16;g.strokeStyle='#0B0D10';g.strokeText(q.txt,q.x,q.y-u*60*Hc/800);g.fillStyle=q.c;g.fillText(q.txt,q.x,q.y-u*60*Hc/800);g.globalAlpha=1}
  if(ctx.test)debugDraw(g,T,lastHands,Hc,now,f,dets);
  // HUD
  const secs=Math.ceil(T.timeLeft(now)/1000),key=T.score+'|'+T.lives+'|'+secs;
  if(key!==hudKey){hudKey=key;$('chPts').textContent=T.score;$('chLives').innerHTML=hearts(T.lives,T.maxLives);$('chTimer').innerHTML=ring(T.timeLeft(now)/(T.L.time*1000),secs<=5?'#FF4D6D':'#C6FF3D')+`<b class="C">${secs}</b>`}
  ctx.stageEl.classList.toggle('slow',T.slowmo());$('chSlow').hidden=!T.slowmo();
  if(comboT&&now>comboT){comboT=0;$('chCombo').hidden=true}if(oopsT&&now>oopsT){oopsT=0;$('chOops').hidden=true;ctx.stageEl.classList.remove('oops')}
  if(T.done)fin()});
 function onEvent(e,now,Hc){C.log.push({ev:e.type,t:Math.round(now),n:e.n,pts:e.pts});
  if(e.type==='slice'){const it=e.item,x=it.x*Hc,y=it.y*Hc,r=it.r*Hc,nx=-Math.sin(e.ang),ny=Math.cos(e.ang),v=0.35*Hc;
   for(const s of [-1,1])halves.push({kind:it.kind,variant:it.variant,x,y,r,ang:e.ang,side:s,vx:nx*s*v+it.vx*Hc*0.5,vy:ny*s*v+it.vy*Hc*0.5-0.1*Hc,rot:e.ang,vr:s*3,life:1.1});
   for(let k=0;k<18;k++){const a=Math.random()*7,sp=(0.2+Math.random()*0.6)*Hc;drops.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-0.2*Hc,r:(0.008+Math.random()*0.016)*Hc,c:e.juice,life:1})}
   pops.push({txt:'+'+e.pts,x,y:y-r,c:e.pts>1?'#FFD84D':'#C6FF3D',t:now,big:e.pts>1});PTSfx.hit()}
  else if(e.type==='bomb'){const it=e.item;puffs.push({x:it.x*Hc,y:it.y*Hc,r:it.r*Hc,t:now});PTSfx.oops();
   $('chOopsS').textContent=e.lives>0?`${e.lives} ${e.lives===1?'life':'lives'} left · keep going!`:'No lives left!';$('chOops').hidden=false;oopsT=now+1400*ctx.fast;ctx.stageEl.classList.add('oops')}
  else if(e.type==='combo'){const c=$('chCombo');c.innerHTML=`<b>Combo ×${e.n}!</b><span>+${e.bonus} bonus</span>`;c.hidden=false;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');comboT=now+1500*ctx.fast;PTSfx.fanfare();PTVoice.say('Combo!')}
  else if(e.type==='slow'){PTSfx.join()}}
 let dbgLast=0;
 function debugDraw(g,T,hands,Hc,now,f,dets){
  g.save();g.lineWidth=2*dpr;g.setLineDash([6*dpr,6*dpr]);T.items.forEach(it=>{g.strokeStyle=it.kind==='bomb'?'#FF4D6D':'#FFB13D';g.beginPath();g.arc(it.x*Hc,it.y*Hc,(it.r+E.consts.HAND_R)*Hc,0,7);g.stroke()});g.setLineDash([]);
  hands.forEach((h,k)=>{if(!h)return;const fast=T.hands[k].fast;g.strokeStyle=fast?'#3DDC6E':'#C9D2DA';g.lineWidth=3*dpr;g.beginPath();g.arc(h.x*Hc,h.y*Hc,E.consts.HAND_R*Hc,0,7);g.stroke();
   g.font=`700 ${14*dpr}px ui-monospace,monospace`;g.fillStyle=fast?'#3DDC6E':'#fff';g.textAlign='left';g.fillText(k?'R':'L',h.x*Hc+E.consts.HAND_R*Hc+4,h.y*Hc)});g.restore();
  if(now-dbgLast<120)return;dbgLast=now;const d=lay.querySelector('#chDbg');if(!d)return;const thr=T.L.minSpeed,sw=T.sw||0.2;
  const row=k=>{const h=hands[k],H=T.hands[k],v=H.speed/sw;return `<span>${k?'R':'L'} hand</span><span class="st">${h?`x ${Math.round(h.x*Hc/dpr)} y ${Math.round(h.y*Hc/dpr)}`:'<b>not seen</b>'} · speed <b>${v.toFixed(1)}</b> / ${thr} <u class="spd"><b style="width:${Math.min(100,v/thr*50).toFixed(0)}%;background:${H.fast?'#3DDC6E':'#FFB13D'}"></b><i></i></u> ${H.fast?'<b style="color:#3DDC6E">SLICING</b>':'too slow'}</span>`};
  d.innerHTML=`<span>fps</span><span class="st"><b>${(f.fps||0).toFixed(0)}</b> · model ${f.detMs?f.detMs.toFixed(0)+' ms':'synthetic'} · people seen <b>${dets.length}</b> · shoulder width <b>${(sw*Hc/dpr).toFixed(0)} px</b> · speed in shoulder-widths/s (needs ${thr})</span>${row(0)}${row(1)}
   <span>turn</span><span class="st">score <b>${T.score}</b> · lives ${T.lives}/${T.maxLives} · fruit on screen ${T.items.length} · sliced ${T.stats.sliced} · combos ${T.stats.combos} · bombs ${T.stats.bombs}${T.slowmo()?' · <b>SLOW-MO</b>':''} · dashed rings = slice hitbox</span>`}
})}
// ---------- turn over ----------
async function turnOver(ctx,C,players,i,W,gone){const p=players[i],r=C.results[C.results.length-1],next=players[i+1],lay=ctx.layer;C.phase='over';
 lay.innerHTML=`<div class="chTo"><div class="left"><h1 class="C">${r.reason==='lives'?'Out of lives':'Time&#39;s up'}, <span style="color:${p.color.hex}">${esc(p.name)}</span>!</h1>
   <div class="hero1">${A.hero(p.color,'cheer')}</div><div class="chBig C">${r.score}</div><div class="lab C">points</div>
   <div class="stats"><div><b class="C">${r.stats.sliced}</b><small>fruit chopped</small></div><div><b class="C">${r.stats.combos}</b><small>combos</small></div><div><b class="C">${r.stats.golden}</b><small>golden</small></div></div></div>
  <div class="right"><div class="chOrder big">${orderRows(players,C,i+1,'over')}</div>
   ${next?`<div class="next" style="--c:${next.color.hex}"><div class="bud">${A.buddy('wave',{talk:true})}</div><div><div class="C nl">Next up</div><div class="t C">${esc(next.name)}!</div></div></div>`:''}
   <button class="btn chNext" id="chNext">${next?`${esc(next.name)}&#39;s turn ${A.ICON.play}`:`See the winners ${A.ICON.star()}`}</button><div class="auto" id="chAuto"></div></div></div>`;
 ctx.setFrame(()=>{});
 PTVoice.say(`${r.reason==='lives'?'Out of lives!':"Time's up!"} Great chopping, ${p.name}! ${r.score} ${r.score===1?'point':'points'}.${next?` Next up, ${next.name}!`:''}`);
 await new Promise(res=>{let left=12;const a=lay.querySelector('#chAuto'),btn=lay.querySelector('#chNext');const tick=()=>{if(gone()){clearInterval(iv);res();return}a.textContent=next?`starts by itself in ${left}`:`podium in ${left}`;if(left--<=0){clearInterval(iv);res()}};
  const iv=setInterval(tick,1000*ctx.fast);tick();btn.onclick=()=>{clearInterval(iv);PTVoice.stop();res()}})}
// ---------- podium ----------
function podium(ctx,players,C){return new Promise(resolve=>{
 const lay=ctx.layer,rk=E.ranking(C.results),byId=Object.fromEntries(players.map(p=>[p.id,p]));ctx.SY.custom=ctx.synth?ctx.SY.custom:null;
 const n=rk.length,disp=n>=3?[rk[1],rk[0],rk[2],...rk.slice(3)]:rk;
 const H={1:200,2:150,3:115,4:85},CL={1:'#FFD84D',2:'#C9D1D9',3:'#E0955A',4:'#8FB8D8'};
 const conf=Array.from({length:50},(_,i)=>`<i style="left:${(i*37)%100}%;top:-${(i*13)%40}px;background:${['#C6FF3D','#FF4D6D','#3DA5FF','#FFC83D','#B57BFF','#fff'][i%6]};animation-delay:${(i%10)*-0.3}s;animation-duration:${2.6+(i%5)*0.4}s"></i>`).join('');
 lay.innerHTML=`<div class="pod"><div class="conf">${conf}</div><h1 class="C">Great chopping, superheroes!</h1><div class="sub">Everyone earns a star!</div>
  <div class="stand">${disp.map(r=>{const p=byId[r.id];return `<div class="col"><div class="who ${p.color.key==='yellow'?'y':''}" style="background:${p.color.hex}">${A.ICON.star()}${esc(p.name)}</div>
   ${A.hero(p.color,r.place===1?'cheer':r.place===2?'handsUp':'wave')}<div class="blk" style="height:${H[Math.min(4,r.place)]}px;background:${CL[Math.min(4,r.place)]}"><b>${r.place}</b><span>${A.ICON.star()}${r.score}</span></div></div>`}).join('')}</div>
  <div class="acts"><button class="btn ghost" id="pdHome" aria-label="Home">${A.ICON.home}</button><button class="btn" id="pdAgain">${A.ICON.play} Play again</button><button class="btn ghost" id="pdNew">New players</button></div></div>`;
 PTSfx.fanfare();ctx.setFrame(()=>{});
 const w=rk.filter(r=>r.place===1).map(r=>byId[r.id].name);
 PTVoice.say(n===1?`Great chopping, ${w[0]}! Everyone gets a star!`:`Great chopping, superheroes! ${w.length>1?w.join(' and ')+' tie for first!':w[0]+' wins!'} Everyone gets a star!`);
 lay.querySelector('#pdHome').onclick=()=>{ctx.home();resolve('home')};
 lay.querySelector('#pdAgain').onclick=()=>{PTVoice.stop();resolve('again')};
 lay.querySelector('#pdNew').onclick=()=>{PTVoice.stop();ctx.stageEl.classList.remove('chop');resolve('new')}})}
// ---------- synthetic player for ?synth=1 demos and the automated tests ----------
/* PT.SY.chopBot = {turnIndex: 'smart'|'combo'|'slow'|'bomber'|'idle'} (default 'smart') */
function synthDriver(ctx,C){const rng=PTSynth.rng(5);let plan=[],rest=0,held=[null,null],slowTarget=null;
 const glide=(k,pts)=>{const a=held[k]||{x:k?0.62*16/9:0.38*16/9,y:0.62},b=pts[0],d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/0.05),out=[];
  for(let s=1;s<n;s++)out.push({k,x:a.x+(b.x-a.x)*s/n,y:a.y+(b.y-a.y)*s/n});return out.concat(pts.map(q=>({k,...q})))};
 return t=>{const base=PTSynth.pose({move:'neutral',cx:0.5,H:1.3,footY:1.45,ar:16/9,noise:0.0015,rng});
  const T=C.T,Hc=PTStage.H,mode=(ctx.SY.chopBot||{})[C.turn]||'smart';
  if(C.phase==='play'&&T&&!T.done&&Hc){
   const live=T.items.filter(it=>!it.hit&&it.y>0.12&&it.y<0.95&&it.x>0.05&&it.x<T.ar-0.05);
   const fruit=live.filter(it=>it.kind!=='bomb'),bombs=live.filter(it=>it.kind==='bomb');
   if(mode==='slow'){const tg=fruit[0];if(tg){const h=held[1]||{x:T.ar/2,y:0.6},dx=tg.x-h.x,dy=tg.y-h.y,d=Math.hypot(dx,dy),step=0.25/60;held[1]=d<step?{x:tg.x,y:tg.y}:{x:h.x+dx/d*step,y:h.y+dy/d*step}}}
   else if(mode!=='idle'){
    if(plan.length&&mode!=='bomber'&&bombs.some(b=>Math.hypot(b.x-plan[0].x,b.y-plan[0].y)<b.r+0.1)){plan=[];rest=4}
    else if(plan.length){const q=plan.shift();held[q.k]={x:q.x,y:q.y}}
    else if(rest>0)rest--;
    else{const targets=mode==='bomber'?bombs:fruit;
     if(targets.length&&!(mode!=='bomber'&&bombs.some(b=>b.y>0.12)&&fruit.length===0)){
      const lead=it=>({x:it.x+it.vx*0.035,y:it.y+it.vy*0.035});
      if((mode==='combo'||mode==='smart')&&targets.length>=3&&!bombs.length&&mode==='combo'){const tg=targets.slice().sort((a,b)=>a.x-b.x).slice(0,3).map(lead);
       const pts=[{x:tg[0].x-0.12,y:tg[0].y}];tg.forEach((q,j)=>{const pr=pts[pts.length-1];for(let s=1;s<=3;s++)pts.push({x:pr.x+(q.x-pr.x)*s/3,y:pr.y+(q.y-pr.y)*s/3})});pts.push({x:tg[2].x+0.12,y:tg[2].y});
       plan=glide(1,pts)}
      else{const it=targets.slice().sort((a,b)=>b.y-a.y)[0],q=lead(it),k=q.x<T.ar/2?1:0,ang=rng()*Math.PI,dx=Math.cos(ang)*0.13,dy=Math.sin(ang)*0.13;
       const avoid=mode!=='bomber'&&bombs.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<b.r+0.2);if(!avoid)plan=glide(k,[0,1,2,3].map(s=>({x:q.x-dx+dx*2*s/3,y:q.y-dy+dy*2*s/3})))}
      rest=Math.round(8+rng()*8)}}}}
  else{held=[null,null];plan=[];slowTarget=null;if(mode==='slow')held[1]={x:16/9/2,y:0.6}}
  held.forEach((h,k)=>{if(!h)return;const wi=k?16:15,ei=k?14:13,si=k?12:11,lm=PTStage.fromScreen(h.x*Hc,h.y*Hc);
   [wi,wi+2,wi+4,wi+6].forEach(j=>{base[j].x=lm.x;base[j].y=lm.y});base[ei].x=(base[si].x+lm.x)/2+(k?-0.02:0.02);base[ei].y=(base[si].y+lm.y)/2+0.05});
  return [base]}}
PT.register({id:'chop',title:'Ninja Chop',blurb:'Chop the fruit, dodge the bombs!',players:{min:1,max:4,tip:'Players take turns, one at a time, about 2 m back.'},art:()=>CA.tile,start});
})();
