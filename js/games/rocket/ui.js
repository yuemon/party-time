/* Rocket Race — Party Time game 3. 2–4 players side by side (1 in Test mode).
   Screens: lobby (shared) -> line-up check -> 3-2-1 blast off -> rounds until a rocket lands on the Moon -> landing -> podium.
   Each round a balloon appears above every player's head; pop it with your hand. Pop order moves the rockets (+4/+3/+2/+1, miss +0.5).
   Layout: camera on the left (64%), Earth-to-Moon track on the right, lanes in the same left-to-right order the players stand. */
(function(){
const E=RocketEngine,A=PTArt,RA=RocketArt;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ORD=['1st','2nd','3rd','4th'];
/* tuning knobs (balloon size and hit zone in units of the player's body size S) */
const K={R:0.26,RMIN:0.05,HIT:1.3,GAP:0.05,GOLD_SAY:true,ANIM:1000,LAND_AUTO:10};
const HANDS=[[15,17,19,21],[16,18,20,22]];
let SID=0;
const LOBBY={suit:{cape:false},min:2};
async function start(ctx){
 const ok=await ctx.startStage(ctx.test?1:4);if(!ok)return;
 const sid=++SID;ctx.state.rocketSid=sid;const gone=()=>ctx.state.rocketSid!==sid||ctx.state.game!=='rocket';
 ctx.SY.custom=null;let players=await PTLobby.run(ctx,LOBBY);
 for(;;){if(gone())return;const next=await game(ctx,players,gone);if(gone()||next==='home'||next==='quit')return;
  if(next==='new'){ctx.SY.custom=null;players=await PTLobby.run(ctx,{...LOBBY,prev:players})}}}
function headOf(pts){const n=pts[0];if(!n||n.v<0.3)return null;const {S}=PTStage.scaleOf(pts);return S>4?{x:n.x,y:n.y,S}:null}
async function game(ctx,players,gone0){
 const st=ctx.state,lay=ctx.layer,el=ctx.stageEl,sc=ctx.fast,W=ms=>sleep(ms*sc);let quit=false;const gone=()=>quit||gone0();
 const n=ctx.test?1:Math.max(players.length,st.count||players.length);
 const allSlots=PTPlayers.create(n);
 allSlots.forEach((s,i)=>{const p=players.find(q=>q.id===i);if(p){p.slot=s;s.name=p.name;s.level=p.level;s.joined=true}});
 const lanes=players.slice().sort((a,b)=>a.id-b.id);           // same left-to-right order as the floor spots
 const race=new E.Race({players:lanes.map(p=>({id:p.id,level:p.level})),seed:(Date.now()%100000)+1});
 const R={race,round:0,phase:'lineup',balloons:{},disp:{},from:{},to:{},animT:0,badges:{},boost:{},log:[],lastPts:{}};st.rocket=R;
 lanes.forEach(p=>{R.disp[p.id]=0;R.from[p.id]=0;R.to[p.id]=0});
 ctx.setNumPoses(n);el.classList.add('rocket');el.classList.remove('tension');ctx.stage.resize();
 if(ctx.synth)ctx.SY.custom=synthDriver(ctx,R,allSlots);
 lay.innerHTML=`<div class="rpanel" id="rrPanel"><canvas id="rrTrk"></canvas>
   <div class="rrCenter" id="rrCenter"></div></div>
  <div class="rrHud"><div class="roundTag C" id="rrRound">Get ready</div>
   <button class="btn ghost rrQuit" id="rrQuit" aria-label="Quit">${A.ICON.home}</button>
   <div class="rrCheer" id="rrCheer" hidden><div class="bud" id="rrBud">${A.buddy('cheer',{talk:true})}</div><div class="bub"><b class="C" id="rrMsg"></b><span id="rrSub"></span></div></div>
   ${ctx.test?'<div class="rdbg" id="rrDbg"></div>':''}</div>`;
 const $=id=>lay.querySelector('#'+id);const panel=$('rrPanel');const gone2=()=>gone()||!panel.isConnected;
 $('rrQuit').onclick=()=>{quit=true;PTVoice.stop();ctx.home()};
 // ---- track panel drawing (background cached) ----
 const trk=$('rrTrk');let bg=null,bgK='';
 function drawTrack(t){const d=PTStage.dpr||1,w=Math.round(trk.clientWidth*d),h=Math.round(trk.clientHeight*d);if(w<4||h<4)return;
  if(trk.width!==w||trk.height!==h){trk.width=w;trk.height=h}
  if(bgK!==w+'x'+h){bg=document.createElement('canvas');bg.width=w;bg.height=h;RA.spaceBg(bg.getContext('2d'),0,0,w,h,9);bgK=w+'x'+h}
  const k=Math.min(1,(t-R.animT)/(K.ANIM*Math.max(sc,0.4))),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2,moving=k<1;
  const L=lanes.map(p=>{R.disp[p.id]=R.from[p.id]+(R.to[p.id]-R.from[p.id])*e;
   return {name:p.name,col:p.color,p:R.disp[p.id]/race.track,trail:moving&&R.to[p.id]>R.from[p.id],moving,boost:moving&&R.boost[p.id],badge:R.badges[p.id]||null,
    badgeCol:R.boost[p.id]?'#FFD84D':null,ghost:moving?R.from[p.id]/race.track:null}});
  const g=trk.getContext('2d');g.clearRect(0,0,w,h);RA.track(g,{x:0,y:0,w,h},L,{bg,rs:lanes.length>3?0.9:1})}
 // ---- camera frame: suits, name tags, balloons, pops ----
 const Hc=()=>PTStage.H,Wc=()=>PTStage.W;
 function videoTop(){return Math.max(0,PTStage.toScreen([{x:0,y:0}])[0].y)}
 function laneBounds(id){const i=allSlots.findIndex(s=>s.id===id),w=Wc();return [w*i/n,w*(i+1)/n]}
 function place(p,b){const pts=R.lastPts[p.id],w=Wc(),h=Hc(),top=videoTop(),[l0,l1]=laneBounds(p.id);
  let hd=pts&&headOf(pts);const S=hd?hd.S:Math.max(60,(h-top)*0.28);if(!hd)hd={x:(l0+l1)/2,y:top+(h-top)*0.45,S};
  const d=PTStage.dpr||1,fs=Math.max(18*d,Math.min(34*d,0.2*S)),tagTop=hd.y-0.42*S-fs*1.95;   // same geometry as the name tag
  const r=Math.max(K.R*S,K.RMIN*(h-top));let x=hd.x+b.side*S,y=tagTop-r*1.05-(K.GAP+b.up)*S;
  const m=r*0.3;x=Math.max(l0+r+m,Math.min(l1-r-m,x));x=Math.max(r+m,Math.min(w-r-m,x));
  y=Math.max(top+r*1.1+m,Math.min(h*0.8,y));        // never above the camera picture: hands can't reach there
  b.x=x;b.y=y;b.r=r}
 function handPts(pts){const out=[];HANDS.forEach(h=>h.forEach(j=>{const q=pts[j];if(q&&q.v>0.4)out.push(q)}));return out}
 function frame(f,dets){const t=f.t;PTPlayers.assign(allSlots,dets,t);
  lanes.forEach(p=>{const s=p.slot;if(!s.lm)return;const pts=ctx.stage.toScreen(s.lm);R.lastPts[p.id]=pts;
   ctx.stage.suit(pts,p.color,{cape:false});ctx.stage.tag(pts,p,p.color);
   const b=R.balloons[p.id];if(b&&b.state==='up'){const hs=handPts(pts);let best=1e9;hs.forEach(q=>{best=Math.min(best,Math.hypot(q.x-b.x,q.y-b.y))});b.near=best/b.r;
    if(best<=b.r*K.HIT){b.state='pop';b.popT=t;b.ms=t-b.at;PTSfx.hit();ctx.stage.sparkle(b.x,b.y,b.gold?'#FFD84D':p.color.hex,b.gold?24:16)}}});
  const g=PTStage.ctx;
  lanes.forEach(p=>{const b=R.balloons[p.id];if(!b)return;
   if(b.state==='up'){const bob=Math.sin((t-b.at)/260)*b.r*0.06;if(b.gold){const gl=g.createRadialGradient(b.x,b.y,b.r*0.5,b.x,b.y,b.r*2);gl.addColorStop(0,'rgba(255,216,77,.55)');gl.addColorStop(1,'rgba(255,216,77,0)');g.fillStyle=gl;g.beginPath();g.arc(b.x,b.y,b.r*2,0,7);g.fill();RA.goldBalloon(g,b.x,b.y+bob,b.r*1.05);popLabel(g,{x:b.x,y:b.y-b.r*1.9,r:b.r*0.75},'+2 BOOST',true)}else RA.balloon(g,b.x,b.y+bob,b.r,p.color);
    const left=Math.max(0,1-(t-b.at)/b.wait);g.save();g.lineWidth=Math.max(3,b.r*0.12);g.strokeStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(b.x,b.y,b.r*1.32,-Math.PI/2,-Math.PI/2+Math.PI*2*left);g.stroke();g.restore()}
   else if(b.state==='pop'&&t-b.popT<1600){RA.burst(g,b.x,b.y,b.r*(1+Math.min(1,(t-b.popT)/250)*0.25),b.gold?{hex:'#FFD84D'}:p.color,p.id+3);
    if(b.label)popLabel(g,b,b.label,b.gold)}});
  drawTrack(t);if(ctx.test)debug(f,dets)}
 function popLabel(g,b,txt,gold){const d=PTStage.dpr||1,fs=Math.round(Math.max(22*d,Math.min(40*d,b.r*0.7)));g.save();g.font=`800 ${fs}px "Barlow Condensed",sans-serif`;
  const tw=g.measureText(txt).width;let x=b.x+b.r*2.7,y=b.y;if(x+tw>Wc()-8)x=b.x-b.r*2.7-tw;x=Math.max(8,x);y=Math.max(fs,Math.min(Hc()-fs,y));
  g.lineJoin='round';g.lineWidth=fs*0.22;g.strokeStyle='#0B0D10';g.strokeText(txt,x,y);g.fillStyle=gold?'#FFD84D':'#fff';g.fillText(txt,x,y);g.restore()}
 let dbgT=0;
 function debug(f,dets){if(f.t-dbgT<120)return;dbgT=f.t;const d=$('rrDbg');if(!d)return;const p=lanes[0],b=R.balloons[p.id];
  d.innerHTML=`<span>fps</span><span><b>${f.fps.toFixed(0)}</b> · model ${f.detMs?f.detMs.toFixed(0)+' ms':'synthetic'} · people seen <b>${dets.length}</b> · tracked <b>${p.slot.lm?'yes':'NO, step into view'}</b> · level <b>${p.level}</b></span>
   <span>balloon</span><span>${b?`<b>${b.state}</b>${b.gold?' (golden)':''} · hand distance <b>${b.near!=null?b.near.toFixed(2):'—'}</b> r (pops ≤ ${K.HIT}) · wait ${(b.wait/1000).toFixed(1)} s${b.ms!=null?` · popped in <b>${Math.round(b.ms)} ms</b>`:''}`:'—'}</span>
   <span>race</span><span>round <b>${R.round}</b> · rocket <b>${race.byId(p.id).pos}</b> / ${race.track} steps</span>`}
 ctx.setFrame(frame);
 const center=$('rrCenter');
 const hold=async k=>{while(ctx.SY.rocketHold===k&&!gone2())await sleep(50)};   // test hook: pause on a screen for screenshots
 const cheer=(msg,sub,pose='cheer')=>{$('rrMsg').textContent=msg;$('rrSub').textContent=sub||'';$('rrSub').hidden=!sub;$('rrBud').innerHTML=A.buddy(pose,{talk:true});$('rrCheer').hidden=false};
 const hideCheer=()=>{$('rrCheer').hidden=true};
 // ---- line-up check ----
 R.phase='lineup';
 const lineup=async()=>{center.innerHTML=`<div class="rrView">${A.ICON.hand}<span>Stand on your spot</span></div>`;
  PTVoice.say(ctx.test?'Test mode. Stand where I can see your head and hands.':'Line up side by side. I need to see everyone.');
  const cap=performance.now()+9000*Math.max(sc,0.5);let seenT=0;
  while(!gone2()&&performance.now()<cap){const all=lanes.every(p=>p.slot.lm);if(all){seenT+=60;if(seenT>700)break}else seenT=0;await sleep(60)}
  if(gone2())return;const all=lanes.every(p=>p.slot.lm);
  center.innerHTML=all?`<div class="rrView ok">${A.ICON.star()}<span>Everyone in view!</span></div>`:`<div class="rrView">${A.ICON.hand}<span>Step into view!</span></div>`;
  await PTVoice.say(all?'Everyone in view!':"I can't see everyone, but let's go!");await hold('lineup')};
 await lineup();if(gone2())return 'quit';
 // ---- 3-2-1 blast off (in the track panel, never over a player) ----
 PTVoice.say('3, 2, 1, blast off!');
 for(const c of ['3','2','1']){if(gone2())return 'quit';center.innerHTML=`<div class="rrCount C">${c}</div>`;PTSfx.tick();await W(800);await hold('count'+c)}
 if(gone2())return 'quit';center.innerHTML=`<div class="rrCount go C">Blast off!</div>`;PTSfx.go();await W(900);await hold('go');center.innerHTML='';
 // ---- rounds ----
 let tense=false;
 while(!race.done&&!gone2()){
  const plan=race.plan();R.round=plan.round;R.phase='play';R.balloons={};R.badges={};R.boost={};
  $('rrRound').textContent='Round '+plan.round;hideCheer();
  const t0=performance.now();const sched=lanes.map(p=>{const b=plan.balloons[p.id];return {p,b,at:t0+b.at*sc}});
  const cap=t0+(plan.end+4000)*sc;
  while(!gone2()){const now=performance.now();
   sched.forEach(({p,b,at})=>{if(!R.balloons[p.id]&&now>=at){const B={state:'up',at:now,wait:b.wait*sc,up:b.up,side:b.side,gold:b.gold};place(p,B);R.balloons[p.id]=B;if(b.gold)PTSfx.join()}});
   lanes.forEach(p=>{const B=R.balloons[p.id];if(B&&B.state==='up'&&now-B.at>B.wait)B.state='miss'});
   if(lanes.every(p=>R.balloons[p.id]&&R.balloons[p.id].state!=='up')||now>cap)break;
   await sleep(30)}
  if(gone2())break;
  const pops={};lanes.forEach(p=>{const B=R.balloons[p.id];pops[p.id]=B&&B.state==='pop'?B.ms/sc:null});
  const res=race.score(pops,plan);R.log.push({round:res.round,pops,moves:res.moves,positions:res.positions});
  lanes.forEach(p=>{const m=res.moves[p.id],B=R.balloons[p.id];R.from[p.id]=R.disp[p.id];R.to[p.id]=m.to;
   R.badges[p.id]=m.miss?'+½':'+'+m.total;R.boost[p.id]=m.gold;
   if(B&&B.state==='pop')B.label=`+${m.pts} · ${ORD[m.place-1]}!${m.gold?' +2':''}`;if(B&&B.state==='miss')B.state='gone'});
  R.animT=performance.now();R.phase='result';
  const first=res.first!=null?lanes.find(p=>p.id===res.first):null,gp=lanes.find(p=>res.moves[p.id].gold);
  let msg,sub,line;
  if(lanes.length===1){msg=first?`Popped! +${res.moves[first.id].total}`:'Missed! +½';sub=first?`${Math.round(res.moves[first.id].ms)} ms`:'Rocket creeps up';line=first?(gp?'Golden balloon! Boost!':'Pop!'):'Missed!'}
  else if(first){msg=`${first.name} popped first! +${res.moves[first.id].total}`;sub=gp?`Golden balloon! ${gp.name} gets a +2 boost!`:'Rockets blast off!';line=gp&&gp!==first?`${first.name} popped first! Golden boost for ${gp.name}!`:gp?`Golden balloon! Go ${first.name}!`:`${first.name} popped first! Go ${first.name}!`}
  else{msg='All missed! +½ each';sub='Rockets creep up';line='Missed! The rockets creep up anyway.'}
  cheer(msg,sub,first?'cheer':'wave');
  if(!race.done&&!tense&&race.leaderFrac()>=0.8){tense=true;R.tense=true;el.classList.add('tension');
   await Promise.all([PTVoice.say(line),W(1300)]);if(gone2())break;
   cheer('Almost at the Moon!','First rocket to land wins!','handsUp');await Promise.all([PTVoice.say('Almost at the Moon! First rocket to land wins!'),W(1400)])}
  else await Promise.all([PTVoice.say(line),W(1500)]);
  if(gone2())break;
  if(race.done){await W(Math.max(0,K.ANIM-1200));break}
  R.balloons={};await W(400)}
 R.phase='over';
 if(gone2()){return 'quit'}
 el.classList.remove('tension');
 st.rocketFinal={winner:race.winner,rounds:race.round,positions:race.positions(),standings:race.standings()};
 const winner=lanes.find(p=>p.id===race.winner);
 await landing(ctx,winner,race,gone);if(gone())return 'quit';
 return podium(ctx,lanes,race)}
// ---------- landing screen ----------
function landing(ctx,p,race,gone){return new Promise(res=>{const lay=ctx.layer;ctx.SY.custom=null;ctx.setFrame(()=>{});
 lay.innerHTML=`<div class="rrWin"><canvas id="rrWinCv"></canvas>
  <div class="landTitle C"><b>${esc(p.name)} landed on the Moon!</b><span>What a race, superheroes!</span></div>
  <div class="rrHero"><div class="who C ${p.color.key==='yellow'?'y':''}" style="background:${p.color.hex}">${A.ICON.star()}${esc(p.name)}</div>${A.hero(p.color,'cheer')}</div>
  <button class="btn rrNext" id="rrNext">See the podium ${A.ICON.play}</button><div class="rrAuto" id="rrAuto"></div></div>`;
 const cv=lay.querySelector('#rrWinCv'),d=PTStage.dpr||1,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);cv.width=w;cv.height=h;const g=cv.getContext('2d');
 RA.spaceBg(g,0,0,w,h,21);RA.moon(g,w/2,h*1.48,h*0.7,{glow:false});RA.earth(g,w*0.875,h*0.95,h*0.14);
 for(let i=0;i<14;i++)RA.sparkle(g,((i*97+40)%1280)/1280*w,(180+(i*53)%260)/800*h,(6+(i%3)*3)*d);
 const fx=w*0.37,fy=h*0.59;g.save();g.strokeStyle='#E8E8E8';g.lineWidth=6*d;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-h*0.175);g.stroke();
 g.fillStyle=p.color.hex;g.strokeStyle='#0B0D10';g.lineWidth=4*d;g.beginPath();g.moveTo(fx,fy-h*0.172);g.lineTo(fx+h*0.15,fy-h*0.135);g.lineTo(fx,fy-h*0.092);g.closePath();g.fill();g.stroke();
 g.fillStyle='#FFD84D';RA.starPath(g,fx+h*0.052,fy-h*0.132,h*0.02);g.fill();g.restore();
 RA.rocket(g,w/2,h*0.65,h*0.29,p.color,{flame:false});
 PTSfx.fanfare();PTVoice.say(`${p.name} landed on the Moon! What a race!`);
 let left=K.LAND_AUTO;const a=lay.querySelector('#rrAuto');const tick=()=>{if(gone()){clearInterval(iv);res();return}a.textContent=`podium in ${left}`;if(left--<=0){clearInterval(iv);res()}};
 const iv=setInterval(tick,1000*ctx.fast);tick();lay.querySelector('#rrNext').onclick=()=>{clearInterval(iv);PTVoice.stop();res()}})}
// ---------- podium ----------
function podium(ctx,lanes,race){return new Promise(resolve=>{
 const lay=ctx.layer,rk=race.standings(),byId=Object.fromEntries(lanes.map(p=>[p.id,p]));ctx.SY.custom=null;
 const n=rk.length,disp=n>=3?[rk[1],rk[0],rk[2],...rk.slice(3)]:rk;
 const H={1:200,2:150,3:115,4:85},CL={1:'#FFD84D',2:'#C9D1D9',3:'#E0955A',4:'#8FB8D8'};
 const conf=Array.from({length:50},(_,i)=>`<i style="left:${(i*37)%100}%;top:-${(i*13)%40}px;background:${['#C6FF3D','#FF4D6D','#3DA5FF','#FFC83D','#B57BFF','#fff'][i%6]};animation-delay:${(i%10)*-0.3}s;animation-duration:${2.6+(i%5)*0.4}s"></i>`).join('');
 const lab=r=>r.id===race.winner?'Moon!':Math.round(r.pos/race.track*100)+'%';
 lay.innerHTML=`<div class="pod"><div class="conf">${conf}</div><h1 class="C">Great racing, superheroes!</h1><div class="sub">Everyone earns a star!</div>
  <div class="stand">${disp.map(r=>{const p=byId[r.id];return `<div class="col"><div class="who ${p.color.key==='yellow'?'y':''}" style="background:${p.color.hex}">${A.ICON.star()}${esc(p.name)}</div>
   ${A.hero(p.color,r.place===1?'cheer':r.place===2?'handsUp':'wave')}<div class="blk" style="height:${H[Math.min(4,r.place)]}px;background:${CL[Math.min(4,r.place)]}"><b>${r.place}</b><span>${A.ICON.star()}${lab(r)}</span></div></div>`}).join('')}</div>
  <div class="acts"><button class="btn ghost" id="pdHome" aria-label="Home">${A.ICON.home}</button><button class="btn" id="pdAgain">${A.ICON.play} Play again</button><button class="btn ghost" id="pdNew">New players</button></div></div>`;
 ctx.setFrame(()=>{});ctx.stageEl.classList.remove('rocket');
 const w=byId[race.winner].name;
 PTVoice.say(n===1?`Great racing, ${w}! You get a star!`:`Great racing, superheroes! ${w} wins! Everyone gets a star!`);
 lay.querySelector('#pdHome').onclick=()=>{ctx.home();resolve('home')};
 lay.querySelector('#pdAgain').onclick=()=>{PTVoice.stop();resolve('again')};
 lay.querySelector('#pdNew').onclick=()=>{PTVoice.stop();resolve('new')}})}
// ---------- synthetic players for ?synth=1 demos and the automated tests ----------
/* PT.SY.rocketBot = {playerId: 'fast'|'slow'|'miss'|ms} (default: player 0 fastest, then +350 ms each) */
function synthDriver(ctx,R,slots){const rng=PTSynth.rng(7),n=slots.length;
 const people=slots.map((s,i)=>({cx:1-(i+0.5)/n,H:[0.4,0.46,0.5,0.56][i%4]*(n===1?1.2:1)}));
 return t=>people.map((pp,i)=>{const base=PTSynth.pose({move:'neutral',cx:pp.cx,H:pp.H,footY:0.84,ar:16/9,rng,noise:0.002});
  const s=slots[i],B=R.balloons[s.id],mode=(ctx.SY.rocketBot||{})[s.id];
  const delay=(typeof mode==='number'?mode:mode==='fast'?250:mode==='slow'?1400:300+350*i)*ctx.fast;
  if(B&&(B.state==='up'||(B.state==='pop'&&t-B.popT<500))&&mode!=='miss'&&performance.now()-B.at>delay){
   const lm=PTStage.fromScreen(B.x,B.y),k=lm.x<base[0].x?1:0;   // landmark x is mirrored: smaller x = further right on screen
   const wi=k?16:15,ei=k?14:13,si=k?12:11;[wi,wi+2,wi+4,wi+6].forEach(j=>{base[j].x=lm.x;base[j].y=lm.y});
   base[ei].x=(base[si].x+lm.x)/2;base[ei].y=(base[si].y+lm.y)/2+0.03}
  return base})}
PT.register({id:'rocket',title:'Rocket Race',blurb:'Pop balloons, race to the Moon!',players:{min:2,max:4,tip:'2–3 players work best. Stand side by side, heads and hands in view.'},art:()=>RA.tile(),start});
})();
