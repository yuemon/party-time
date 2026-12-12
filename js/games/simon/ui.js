/* Simon Says — screens: lobby -> 10 rounds -> podium. Rules live in engine.js. */
(function(){
const E=SimonEngine,A=PTArt,M=PTMoves;
const NO=`<svg class="no" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#FF4D6D" stroke-width="7"/><path d="M19 81L81 19" stroke="#FF4D6D" stroke-width="7" stroke-linecap="round"/></svg>`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function start(ctx){
 const ok=await ctx.startStage(ctx.test?1:4);if(!ok)return;
 let players=await PTLobby.run(ctx,{});
 for(;;){const next=await play(ctx,players);if(next==='again')continue;if(next==='new'){players=await PTLobby.run(ctx,{prev:players});continue}return}}
async function play(ctx,players){
 const sc=ctx.fast,W=ms=>sleep(ms*sc),st=ctx.state,lay=ctx.layer,el=ctx.stageEl;
 const scores={};players.forEach(p=>scores[p.id]=0);
 const rounds=E.planRounds(players,10);st.log=[];st.scores=scores;
 el.classList.add('withPanel');ctx.stage.resize();
 lay.innerHTML=`<div class="panel"><div class="bub" id="bub"><div class="s1">Get ready…</div><div class="s2">Simon Says</div></div>
  <div class="mcard" id="mcard">${A.move('neutral')}</div><div class="pbud" id="pbud">${A.buddy('wave')}</div><div class="dots" id="dots">${rounds.map(()=>'<i></i>').join('')}</div></div>
  <div class="tint"></div><div class="freezeBanner">${A.ICON.hand}Don't move!</div>
  <button class="btn ghost quit" id="quit" aria-label="Quit">${A.ICON.home}</button>
  <div class="scores" id="scores">${players.map(p=>`<div class="chip ${p.color.key==='yellow'?'y':''}" id="chip${p.id}" style="background:${p.color.hex}"><i>${A.ICON.star()}</i><span>0</span></div>`).join('')}</div>
  ${ctx.test?'<div class="dbg" id="dbg"></div>':''}`;
 let quit=false;lay.querySelector('#quit').onclick=()=>{quit=true;PTVoice.stop();ctx.home()};
 const $=id=>lay.querySelector('#'+id);const panelEl=lay.querySelector('.panel');const gone=()=>quit||!panelEl.isConnected;
 const fx={};let judge=null,round=null,R=null;
 const lastLm={};
 function frame(f,dets){const t=f.t;const slots=players.map(p=>p.slot);
  PTPlayers.assign(allSlots,dets,t);
  if(judge){players.forEach(p=>{if(p.slot.lm)judge.frame(t,p.id,p.slot.lm)});judge.tick(t);
   for(const id in judge.results){if(!fx[id]){fx[id]={t,...judge.results[id]};onResult(+id,judge.results[id])}}}
  players.forEach(p=>{const s=p.slot;if(s.lm)lastLm[p.id]=s.lm;if(!s.lm)return;const pts=ctx.stage.toScreen(s.lm);ctx.stage.suit(pts,p.color,{});
   const res=fx[p.id],ring=judge&&!res&&judge.tEnd!=null?judge.timeLeft(p.id,t):null;
   const box=ctx.stage.tag(pts,p,p.color,{ring,ringColor:ring!=null&&ring<0.3?'#FF4D6D':'#fff'});
   if(res&&t-res.t<2600)ctx.stage.badge(box,res.delta>0?'good':res.delta<0?'bad':'meh',res.delta===0?null:res.delta,t/120)});
  if(ctx.test)debug(f,dets)}
 const allSlots=PTPlayers.create(ctx.test?1:(st.count||players.length));
 // keep the lobby's slot identities (colour/spot) — rebuild a slot list where joined players sit in their own spot
 allSlots.forEach((s,i)=>{const p=players.find(q=>q.id===i);if(p){p.slot=s;s.name=p.name;s.level=p.level;s.joined=true}});
 function onResult(id,r){const p=players.find(q=>q.id===id);scores[id]=Math.max(0,scores[id]+r.delta);
  const c=$('chip'+id);if(c){c.querySelector('span').textContent=scores[id];c.classList.add('pop');setTimeout(()=>c.classList.remove('pop'),300)}
  if(r.delta>0){PTSfx.hit();if(p.slot.lm){const q=ctx.stage.toScreen(p.slot.lm);ctx.stage.sparkle(q[0].x,q[0].y-40,p.color.hex,18)}}else if(r.delta<0)PTSfx.oops()}
 let dbgT=0;
 function debug(f,dets){if(f.t-dbgT<120)return;dbgT=f.t;const d=$('dbg');if(!d)return;const p=players[0],lm=p&&p.slot.lm;
  const all=lm?M.detectAll(lm,f.vw/f.vh,E.LEVELS[p.level].k):{};const need=R?R.need[p.id]||R.moves:[];
  const js=judge&&judge.p[p.id],res=judge&&judge.results[p.id];
  d.innerHTML=`<span>fps</span><span class="st"><b>${f.fps.toFixed(0)}</b> · model ${f.detMs?f.detMs.toFixed(0)+' ms':'synthetic'} · people seen <b>${dets.length}</b> · tracked <b>${lm?'yes':'NO — step into view'}</b> · level <b>${p.level}</b></span>
   <span>round</span><span class="st">${R?`<b>${R.kind==='trick'?'TRICK (stay still)':'Simon says'}</b> → ${need.join(' + ')} · ${res?`registered: <b>${res.res} (${res.delta>0?'+':''}${res.delta})</b> at ${((res.at-judge.t0)/1000).toFixed(1)}s`:js&&js.okNow?'<b>move detected…</b>':'waiting'}`:'—'}
    ${js&&(R.kind==='trick'||need[0]==='freeze')?` · motion ${js.dev.toFixed(2)} / limit ${js.L.still}`:''}</span>
   <span>moves</span><div class="bars">${M.ORDER.filter(m=>m!=='freeze').map(m=>{const v=all[m]||{c:0,ok:0};return `<div class="${need.includes(m)?'tg':''} ${v.ok?'ok':''}">${m}<u><b style="width:${(v.c*100).toFixed(0)}%"></b></u></div>`}).join('')}
    <div>still<u><b style="width:${js?Math.max(0,100-js.dev/js.L.still*100).toFixed(0):0}%"></b></u></div></div>`}
 ctx.setFrame(frame);
 const dots=[...lay.querySelectorAll('#dots i')];
 await PTVoice.say(ctx.test?"Test mode. Let's play Simon Says!":"Let's play Simon Says! Only move when I say Simon says.");
 for(let i=0;i<rounds.length&&!gone();i++){
  R=rounds[i];dots.forEach((d,k)=>d.className=k<i?'d':k===i?'n':'');
  for(const k in fx)delete fx[k];judge=null;
  const trick=R.kind==='trick',two=R.moves.length>1;
  $('bub').className='bub';$('bub').innerHTML=`<div class="s1">Round ${i+1}</div><div class="s2">Get ready…</div>`;
  $('mcard').className='mcard';$('mcard').innerHTML=A.move('neutral','#5B6673');$('pbud').innerHTML=A.buddy('neutral');
  el.classList.remove('trick');await W(1100);if(gone())break;
  // the call
  const order=two?R.moves.slice().sort((a,b)=>M.MOVES[a].lvl-M.MOVES[b].lvl):R.moves;
  $('bub').className='bub'+(trick?' trick':'');
  $('bub').innerHTML=trick?`<div class="s2">${R.caption}</div>`:`<div class="s1">Simon says…</div><div class="s2">${R.caption}</div>`;
  $('mcard').className='mcard'+(two?' two':'')+(trick?' trick':'');$('mcard').innerHTML=order.map(m=>A.move(m,trick?'#FF8FA3':'#C6FF3D')).join('<span class="plus">+</span>')+NO;
  $('pbud').innerHTML=A.buddy(order[order.length-1],{talk:true});
  judge=new E.Judge(R,players,{ar:(ctx.last?ctx.last.vw/ctx.last.vh:16/9),scale:sc});
  const t0=performance.now();st.round={...R,t0};judge.begin(t0,{...lastLm});
  if(trick)el.classList.add('trick');
  await PTVoice.say(R.text);if(gone())break;judge.speechEnd(performance.now());
  $('pbud').innerHTML=A.buddy(trick?'neutral':order[order.length-1]);
  const cap=performance.now()+12000*sc;
  while(!judge.done&&!gone()&&performance.now()<cap)await sleep(50);
  if(gone())break;if(!judge.done)players.forEach(p=>judge.decide(p.id,'unseen',0,performance.now()));
  await sleep(60);
  st.log.push({i,kind:R.kind,moves:R.moves,need:R.need,res:JSON.parse(JSON.stringify(judge.results)),scores:{...scores}});
  // react
  const res=Object.values(judge.results);const hits=res.filter(r=>r.delta>0).length,oops=res.filter(r=>r.delta<0).length;
  el.classList.remove('trick');
  $('pbud').innerHTML=A.buddy(hits?'cheer':'neutral');
  let line=trick?(oops?"Gotcha! I didn't say Simon says!":'Nice! You stayed still!'):(hits===res.length?'Awesome!':hits?'Great job!':'Oops! Try the next one.');
  if(res.every(r=>r.res==='unseen'))line="I can't see anyone. Stand on your spot!";
  await Promise.all([PTVoice.say(line),W(1400)]);if(gone())break;st.round=null;
 }
 judge=null;R=null;if(gone()){if(panelEl.isConnected)st.round=null;return 'quit'}st.round=null;
 dots.forEach(d=>d.className='d');
 st.final={...scores};return podium(ctx,players,scores)}
function podium(ctx,players,scores){return new Promise(resolve=>{
 const lay=ctx.layer,rk=E.ranking(players,scores),byId=Object.fromEntries(players.map(p=>[p.id,p]));
 const n=rk.length,disp=n>=3?[rk[1],rk[0],rk[2],...rk.slice(3)]:n===2?[rk[0],rk[1]]:rk;
 const H={1:200,2:150,3:115,4:85},C={1:'#FFD84D',2:'#C9D1D9',3:'#E0955A',4:'#8FB8D8'};
 const conf=Array.from({length:50},(_,i)=>`<i style="left:${(i*37)%100}%;top:-${(i*13)%40}px;background:${['#C6FF3D','#FF4D6D','#3DA5FF','#FFC83D','#B57BFF','#fff'][i%6]};animation-delay:${(i%10)*-0.3}s;animation-duration:${2.6+(i%5)*0.4}s"></i>`).join('');
 lay.innerHTML=`<div class="pod"><div class="conf">${conf}</div><h1 class="C">Great job, superheroes!</h1><div class="sub">Everyone earns a star!</div>
  <div class="stand">${disp.map(r=>{const p=byId[r.id];return `<div class="col"><div class="who ${p.color.key==='yellow'?'y':''}" style="background:${p.color.hex}">${A.ICON.star()}${p.name.replace(/</g,'')}</div>
   ${A.hero(p.color,r.place===1?'cheer':r.place===2?'handsUp':'wave')}<div class="blk" style="height:${H[Math.min(4,r.place)]}px;background:${C[Math.min(4,r.place)]}"><b>${r.place}</b><span>${A.ICON.star()}${r.score}</span></div></div>`}).join('')}</div>
  <div class="acts"><button class="btn ghost" id="pdHome">${A.ICON.home}</button><button class="btn" id="pdAgain">${A.ICON.play} Play again</button><button class="btn ghost" id="pdNew">New players</button></div></div>`;
 ctx.stageEl.classList.remove('withPanel');ctx.stage.resize();PTSfx.fanfare();
 const w=rk.filter(r=>r.place===1).map(r=>byId[r.id].name);
 PTVoice.say(`Great job, superheroes! ${w.length>1?w.join(' and ')+' tie for first!':w[0]+' wins!'} Everyone gets a star!`);
 ctx.setFrame(()=>{});
 lay.querySelector('#pdHome').onclick=()=>{ctx.home();resolve('home')};
 lay.querySelector('#pdAgain').onclick=()=>{PTVoice.stop();resolve('again')};
 lay.querySelector('#pdNew').onclick=()=>{PTVoice.stop();ctx.stageEl.classList.remove('withPanel');resolve('new')}})}
PT.register({id:'simon',title:'Simon Says',blurb:'Do it only when Simon says!',players:{min:1,max:4,tip:'Stand 3–4 m back so your whole body is in view.'},art:()=>A.buddy('handsOnHead',{cape:'#8E3DFF'})+A.move('handsUp'),start});
})();
