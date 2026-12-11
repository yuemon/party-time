/* Party Time — shared players lobby for every game: stand on your colour and wave to join, then Buddy asks each player
   "What's your name?" and "Easy, medium, or hard?". Every voice step has a tap fallback (tap the name tag, tap a picture, Skip). */
const PTLobby=(()=>{
 const LV=[['easy','Easy'],['medium','Medium'],['hard','Hard']];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function nameDialog(cur){return new Promise(res=>{const d=document.getElementById('dlgName'),i=document.getElementById('inName');i.value=cur||'';
  d.onclose=()=>{const v=d.returnValue==='ok'?PTParse.name(i.value)||i.value.trim().slice(0,12):'';res(v||null)};
  try{d.returnValue='';d.showModal();setTimeout(()=>{i.focus();i.select()},50)}catch(e){res(null)}})}
 function run(ctx,o={}){return new Promise(resolve=>{
  const prev=o.prev||[];let L;
  function make(){const n=ctx.test?1:(ctx.state.count||o.count||4);ctx.state.count=ctx.test?ctx.state.count:n;
   const s=PTPlayers.create(n,{joined:!!o.autoJoin});s.forEach((x,i)=>{const p=prev[i];if(p&&!ctx.test){x.name=p.name;x.level=p.level}});
   L={slots:s,phase:'join',ask:-1,step:null,manual:null,noVoice:false,said:{}};ctx.state.lobby=L;ctx.setNumPoses(ctx.test?1:4);render()}
  const lay=ctx.layer;
  function render(){const t=ctx.test;
   lay.innerHTML=`<div class="bar"><button class="btn ghost round" id="lbBack" aria-label="Home">${PTArt.ICON.back}</button>
    <div class="say"><div class="mini">${PTArt.buddy('wave')}</div><div class="t C" id="lbSay"></div><div class="ic">${PTArt.ICON.hand}</div></div>
    ${t?'':`<div class="seg" id="lbCount">${[1,2,3,4].map(k=>`<button data-n="${k}" aria-pressed="${k===L.slots.length}">${k}</button>`).join('')}</div>`}
    <button class="pill ${t?'on':''}" id="lbTest">${PTArt.ICON.bug}${t?'Test: ON':'Test mode'}</button>
    <button class="btn" id="lbGo" disabled>Go! ${PTArt.ICON.play}</button></div>
    <div class="cards" id="lbCards">${L.slots.map(cardHTML).join('')}</div><div class="hint" id="lbHint" hidden></div>`;
   lay.querySelector('#lbBack').onclick=()=>{PTVoice.stop();ctx.home()};
   lay.querySelector('#lbTest').onclick=()=>{if(L.phase!=='join')return;ctx.setTest(!ctx.test);make()};
   lay.querySelectorAll('#lbCount button').forEach(b=>b.onclick=()=>{if(L.phase!=='join')return;ctx.state.count=+b.dataset.n;make()});
   lay.querySelector('#lbGo').onclick=go;wire();update()}
  function cardHTML(s){return `<div class="card" data-i="${s.id}" style="--c:${s.color.hex}"><div class="nm"><span class="dot"></span><button class="name" data-act="name">${esc(s.name)}</button></div>
   <div class="lv">${LV.map(([k,l])=>`<button class="lvl" data-act="lvl" data-l="${k}" aria-pressed="${s.level===k}">${PTArt.LEVEL[k]}<small>${l}</small></button>`).join('')}</div>
   <button class="st" data-act="join"></button></div>`}
  function wire(){lay.querySelectorAll('.card').forEach(c=>{const s=L.slots[+c.dataset.i];
   c.querySelector('[data-act=name]').onclick=async()=>{const v=await nameDialog(s.name);if(v){s.name=v;update();if(L.manual&&L.ask===s.id&&L.step==='name')L.manual({typed:v})}};
   c.querySelectorAll('[data-act=lvl]').forEach(b=>b.onclick=()=>{s.level=b.dataset.l;update();if(L.manual&&L.ask===s.id&&L.step==='level')L.manual({level:s.level})});
   c.querySelector('[data-act=join]').onclick=()=>{if(!s.joined&&L.phase==='join'){s.joined=true;joined(s)}}})}
  function update(){const n=L.slots.filter(s=>s.joined).length;
   L.slots.forEach(s=>{const c=lay.querySelector(`.card[data-i="${s.id}"]`);if(!c)return;c.classList.toggle('joined',s.joined);c.classList.toggle('ask',L.ask===s.id);
    c.querySelector('.name').textContent=s.name;c.querySelectorAll('.lvl').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===s.level));
    c.querySelector('.st').innerHTML=o.autoJoin?`Turn ${s.id+1}`:s.joined?'✓ Ready':(ctx.test?'Step into view':(s.lm?PTArt.ICON.hand+'Wave!':'Wave or tap to join'))});
   const go=lay.querySelector('#lbGo');if(go)go.disabled=!n||L.phase!=='join';
   const say=lay.querySelector('#lbSay');if(say&&L.phase==='join')say.innerHTML=o.autoJoin?(ctx.test?'Test mode: tap <em>Go</em> to play':`${n} player${n>1?'s':''} · take turns! Tap <em>Go</em>`):ctx.test?'Test mode: <em>step into view</em>, then Go':(n?`${n} player${n>1?'s':''} ready! Tap <em>Go</em>`:'Stand on a colour &amp; <em>wave!</em>');else if(say&&L.phase==='names')say.innerHTML='Your turn? <em>Say your name!</em>'}
  function joined(s){PTSfx.join();update();if(!L.said[s.id]){L.said[s.id]=1;PTVoice.say(ctx.test?'I can see you!':`${s.color.name} player is in!`)}}
  function frame(f,dets){const t=f.t;PTPlayers.assign(L.slots,dets,t);
   if(L.phase==='join'&&!o.autoJoin){PTPlayers.claim(L.slots,{auto:ctx.test}).forEach(joined);if(!ctx.test)PTStage.zones(L.slots,t)}
   L.slots.forEach(s=>{if(!s.lm)return;const p=PTStage.toScreen(s.lm);
    if(s.joined){PTStage.suit(p,s.color,{...(o.suit||{}),highlight:L.ask===s.id&&Math.floor(t/350)%2===0});const box=PTStage.tag(p,s,s.color);if(L.ask===s.id)PTStage.arrow(box,t)}
    else PTStage.tag(p,{name:'Wave!'},s.color)});
   if(!L.tick||t-L.tick>400){L.tick=t;update()}}
  ctx.setFrame(frame);make();
  // ---- names + levels, one player at a time ----
  function pop(html,cls,c){let e=lay.querySelector('.ask-pop');if(!e){e=document.createElement('div');e.className='ask-pop';lay.appendChild(e)}
   e.style.setProperty('--c',c||'#fff');e.className='ask-pop '+(cls||'')+' '+side();e.innerHTML=html;return e}
  function side(){const n=L.slots.length,i=L.ask;if(i<0||n<2)return '';return (i+.5)/n<0.5?'R':'L'}
  function manualP(){return new Promise(r=>{L.manual=v=>{L.manual=null;PTVoice.stop();r(v)}})}
  const race=(p,m)=>Promise.race([p,m]);
  async function listenTwice(retryLine,m,parse){
   for(let k=0;k<2;k++){if(k){const r=await race(PTVoice.say(retryLine).then(()=>null),m);if(r)return r}
    const el=lay.querySelector('.ask-pop');el&&el.classList.add('listening');
    const r=await race(PTVoice.listen({timeout:6000,disabled:L.noVoice}),m);el&&el.classList.remove('listening');
    if(r&&r.error==='not-allowed'){L.noVoice=true;showHint('Microphone is blocked — tap the name and pictures instead');return null}
    if(r&&(r.typed||r.level||r.skip||r.skipAll))return r;
    if(r&&r.alts){for(const a of r.alts){const v=parse(a);if(v)return {voice:v}}}
    if(L.noVoice||!PTVoice.hasListen)return null}return null}
  function showHint(t){const h=lay.querySelector('#lbHint');if(h){h.textContent=t;h.hidden=false}}
  async function askOne(s){
   L.ask=s.id;update();const col=s.color;
   const btns=`<div class="row"><button class="btn ghost" data-k="type">✎ Type it</button><button class="btn ghost" data-k="skip">Skip</button><button class="btn ghost" data-k="all">Skip all</button></div>`;
   const wireBtns=e=>{e.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const k=b.dataset.k;
    if(k==='skip')L.manual&&L.manual({skip:1});else if(k==='all')L.manual&&L.manual({skipAll:1});
    else{const v=await nameDialog(s.name);if(v){s.name=v;update();L.manual&&L.manual({typed:v})}}})};
   // name
   L.step='name';let m=manualP();
   wireBtns(pop(`<div class="q C"><i>${col.name}</i> player,<br>what's your name?</div><div class="mic">${PTArt.ICON.mic}<span>${PTVoice.hasListen&&!L.noVoice?'Say your name…':'Tap ✎ to type your name'}</span></div>${btns}`,'',col.hex));
   let r=await race(PTVoice.say(`${col.name} player, what's your name?`).then(()=>null),m);
   if(!r)r=await listenTwice("Sorry, I didn't catch that. What's your name?",m,PTParse.name);
   if(r&&r.skipAll)return 'all';
   if(r&&r.skip){L.manual=null;return 'ok'}   // Skip keeps Player N + its level
   if(r&&r.voice){s.name=r.voice;update()}
   await race(PTVoice.say(r&&(r.voice||r.typed)?`Hi ${s.name}!`:`Okay, you're ${s.name}!`),m=manualP())
   // level
   L.step='level';m=manualP();
   const e=pop(`<div class="q C"><i>${esc(s.name)}</i>: easy, medium<br>or hard?</div><div class="big">${LV.map(([k,l])=>`<button class="lvl" data-l="${k}" aria-pressed="${s.level===k}">${PTArt.LEVEL[k]}<small>${l}</small></button>`).join('')}</div>
    <div class="mic">${PTArt.ICON.mic}<span>${PTVoice.hasListen&&!L.noVoice?'Say it, or tap a picture':'Tap a picture'}</span></div><div class="row"><button class="btn ghost" data-k="skip">Skip</button><button class="btn ghost" data-k="all">Skip all</button></div>`,'',col.hex);
   e.querySelectorAll('.big .lvl').forEach(b=>b.onclick=()=>{s.level=b.dataset.l;update();L.manual&&L.manual({level:s.level})});wireBtns(e);
   r=await race(PTVoice.say('Easy, medium, or hard?').then(()=>null),m);
   if(!r)r=await listenTwice('Say easy, medium, or hard.',m,PTParse.level);
   if(r&&r.skipAll)return 'all';
   if(r&&r.voice)s.level=r.voice;if(r&&r.level)s.level=r.level;update();
   if(!(r&&r.skip))await race(PTVoice.say(`${s.level.charAt(0).toUpperCase()+s.level.slice(1)} it is!`),m=manualP());
   L.manual=null;return 'ok'}
  async function go(){if(L.phase!=='join')return;const js=L.slots.filter(s=>s.joined);if(!js.length)return;L.phase='names';PTSfx.go();update();
   if(!o.skipNames){for(const s of js){const r=await askOne(s);if(r==='all')break}}
   L.ask=-1;L.step=null;const e=lay.querySelector('.ask-pop');e&&e.remove();update();ctx.state.lobby=null;
   resolve(js.map(s=>({id:s.id,name:s.name,level:s.level,color:s.color,slot:s})))}
 })}
 return {run,nameDialog};
})();
