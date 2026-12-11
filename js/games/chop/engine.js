/* Ninja Chop — rules + physics for one player's turn. Pure (no DOM), so it runs in node tests.
   World units: screen height = 1, width = aspect. Hands come in as world points every camera frame.
   Only FAST swipes slice: hand speed is measured over a short window and compared with the player's shoulder width,
   so standing closer or further from the tablet needs the same arm motion. */
(function(root){
'use strict';
var LEVELS={
 easy:  {lives:5,time:40,bombP:0,   spawn:[1150,1600],burst:[1,2],speed:0.82,size:1.3, goldP:0.10,frostP:0.07,minSpeed:2.6},
 medium:{lives:3,time:30,bombP:0.13,spawn:[850,1250], burst:[1,3],speed:1.0, size:1.1, goldP:0.08,frostP:0.06,minSpeed:3.0},
 hard:  {lives:3,time:30,bombP:0.22,spawn:[600,950],  burst:[2,3],speed:1.18,size:0.95,goldP:0.07,frostP:0.06,minSpeed:3.3}};
var KINDS=['apple','orange','watermelon','banana','lemon'];
var JUICE={apple:'#FF5A55',orange:'#FFA53A',watermelon:'#FF4F6A',banana:'#FFE680',lemon:'#FFF27A',gold:'#FFD84D',frost:'#9BE7FF'};
var R0=0.075,G=1.25,WIN=90,HAND_R=0.035,STROKE_GAP=140,SLOW_MS=3500,SLOW_K=0.45,INVULN=900,NO_BOMB_MS=1500,MAX_SPEED=40;/* MAX_SPEED: shoulder-widths/s; faster = tracking glitch (hand teleport), ignored */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function segCircle(ax,ay,bx,by,cx,cy,r){var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,u=l2?((cx-ax)*dx+(cy-ay)*dy)/l2:0;u=Math.max(0,Math.min(1,u));
 var px=ax+dx*u-cx,py=ay+dy*u-cy;return px*px+py*py<=r*r}
/* o: {level, aspect, seed, rate (game clock multiplier, tests use >1), noBombs, forceBombs} */
function Turn(o){
 var L=Object.assign({},LEVELS[o.level]||LEVELS.easy,o.override||{});
 this.L=L;this.level=o.level||'easy';this.ar=o.aspect||16/9;this.rnd=rng(o.seed||7);this.rate=o.rate||1;
 this.items=[];this.score=0;this.lives=L.lives;this.maxLives=L.lives;this.done=false;this.reason=null;this.events=[];
 this.stats={sliced:0,combos:0,bestCombo:0,golden:0,frozen:0,bombs:0};this.hands=[this.newHand(),this.newHand()];
 this.t0=null;this.gt=0;this.last=null;this.slowUntil=-1;this.invulnUntil=-1;this.nextSpawn=0;this.id=0}
Turn.prototype.newHand=function(){return {hist:[],speed:0,fast:false,stroke:null,lastFast:-1e9,pos:null}};
Turn.prototype.start=function(t){this.t0=t;this.last=t;this.gt=0;this.nextSpawn=350};
Turn.prototype.elapsed=function(t){return (t-this.t0)*this.rate};
Turn.prototype.timeLeft=function(t){return Math.max(0,this.L.time*1000-this.elapsed(t))};
Turn.prototype.slowmo=function(){return this.gt<this.slowUntil};
Turn.prototype.spawn=function(){var L=this.L,r=this.rnd,n=L.burst[0]+Math.floor(r()*(L.burst[1]-L.burst[0]+1));
 for(var i=0;i<n;i++){var x=this.ar*(0.18+r()*0.64),apex=0.14+r()*0.3,vy=-Math.sqrt(2*G*(1.08-apex))*1.0,
   tf=-2*vy/G,tx=this.ar*(0.3+r()*0.4),vx=(tx-x)/tf*0.9;
  var bomb=!this.noBombs&&L.bombP>0&&this.gt>NO_BOMB_MS&&r()<L.bombP,kind=bomb?'bomb':KINDS[Math.floor(r()*KINDS.length)],v=null;
  if(!bomb){var q=r();if(q<L.goldP){v='gold';kind='apple'}else if(q<L.goldP+L.frostP)v='frost'}
  var sp=L.speed;this.items.push({id:++this.id,kind:kind,variant:v,x:x,y:1.08,vx:vx*sp,vy:vy*sp,g:G*sp*sp,r:R0*L.size*(kind==='watermelon'?1.15:kind==='bomb'?0.9:1),rot:r()*6.28,vr:(r()-.5)*3,born:this.gt,hit:false})}};
Turn.prototype.forceItem=function(it){it.id=++this.id;it.hit=false;it.born=this.gt;it.rot=it.rot||0;it.vr=it.vr||0;it.r=it.r||R0*this.L.size;this.items.push(it);return it};
/* hands: [{x,y}|null, {x,y}|null] world coords; sw: shoulder width in world units (for speed scaling) */
Turn.prototype.input=function(t,hands,sw){if(this.done||this.t0==null)return;sw=Math.max(0.05,Math.min(0.6,sw||0.2));this.sw=sw;
 var thr=this.L.minSpeed*sw,self=this;
 hands.forEach(function(p,hi){var h=self.hands[hi];
  if(!p){h.hist=[];h.speed=0;h.fast=false;h.pos=null;self.endStroke(h,t);return}
  var prev=h.pos;h.pos={x:p.x,y:p.y,t:t};h.hist.push(h.pos);while(h.hist.length>2&&t-h.hist[1].t>=WIN)h.hist.shift();
  var a=h.hist[0],dt=Math.max(16,t-a.t);h.speed=Math.hypot(p.x-a.x,p.y-a.y)/(dt/1000);
  if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y)/(Math.max(16,t-prev.t)/1000)>MAX_SPEED*sw){h.hist=[h.pos];h.speed=0;h.fast=false;self.endStroke(h,t);return}
  h.fast=h.speed>=thr&&h.hist.length>1;
  if(h.fast){h.lastFast=t;if(!h.stroke)h.stroke={n:0,t0:t,ids:[]}}
  else if(h.stroke&&t-h.lastFast>STROKE_GAP)self.endStroke(h,t);
  if(h.fast&&prev)self.cut(t,hi,prev,h.pos)})};
Turn.prototype.cut=function(t,hi,a,b){var self=this,h=this.hands[hi],ang=Math.atan2(b.y-a.y,b.x-a.x);
 this.items.forEach(function(it){if(it.hit||!segCircle(a.x,a.y,b.x,b.y,it.x,it.y,it.r+HAND_R))return;if(it.kind==='bomb'&&t<self.invulnUntil)return;it.hit=true;it.cutAng=ang;
  if(it.kind==='bomb'){self.lives=Math.max(0,self.lives-1);self.stats.bombs++;self.invulnUntil=t+INVULN/self.rate;
   self.events.push({type:'bomb',item:it,t:t,lives:self.lives});if(self.lives<=0)self.finish(t,'lives');return}
  var pts=it.variant==='gold'?2:1;self.score+=pts;self.stats.sliced++;if(it.variant==='gold')self.stats.golden++;
  if(it.variant==='frost'){self.stats.frozen++;self.slowUntil=self.gt+SLOW_MS;self.events.push({type:'slow',t:t})}
  h.stroke&&(h.stroke.n++,h.stroke.ids.push(it.id));
  self.events.push({type:'slice',item:it,hand:hi,pts:pts,t:t,ang:ang,juice:JUICE[it.variant||it.kind]})})};
Turn.prototype.endStroke=function(h,t){var s=h.stroke;h.stroke=null;if(!s||s.n<3||this.done)return;var bonus=s.n;this.score+=bonus;this.stats.combos++;
 this.stats.bestCombo=Math.max(this.stats.bestCombo,s.n);this.events.push({type:'combo',n:s.n,bonus:bonus,t:t})};
Turn.prototype.step=function(t){if(this.done||this.t0==null)return [];var dtr=Math.min(100,t-this.last)*this.rate;this.last=t;
 var k=this.slowmo()?SLOW_K:1,dt=dtr*k/1000;this.gt+=dtr*k;
 this.items.forEach(function(it){if(it.hit)return;it.vy+=(it.g!=null?it.g:G)*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;it.rot+=it.vr*dt});
 this.items=this.items.filter(function(it){return !it.hit&&!(it.vy>0&&it.y>1.15)});
 if(this.gt>=this.nextSpawn){this.spawn();var s=this.L.spawn;this.nextSpawn=this.gt+s[0]+this.rnd()*(s[1]-s[0])}
 var self=this;this.hands.forEach(function(h){if(h.stroke&&t-h.lastFast>STROKE_GAP)self.endStroke(h,t)});
 if(this.timeLeft(t)<=0)this.finish(t,'time');
 var ev=this.events;this.events=[];return ev};
Turn.prototype.finish=function(t,reason){if(this.done)return;var self=this;this.hands.forEach(function(h){self.endStroke(h,t)});this.done=true;this.reason=reason;
 this.events.push({type:'end',reason:reason,t:t})};
Turn.prototype.result=function(){return {score:this.score,reason:this.reason,livesLeft:this.lives,maxLives:this.maxLives,stats:Object.assign({},this.stats)}};
/* ranking: ties share a place (1,1,3) */
function ranking(list){var s=list.slice().sort(function(a,b){return b.score-a.score});var out=[];
 s.forEach(function(r,i){out.push(Object.assign({},r,{place:i&&r.score===s[i-1].score?out[i-1].place:i+1}))});return out}
var API={LEVELS:LEVELS,KINDS:KINDS,JUICE:JUICE,Turn:Turn,ranking:ranking,segCircle:segCircle,consts:{R0:R0,G:G,WIN:WIN,HAND_R:HAND_R,STROKE_GAP:STROKE_GAP,SLOW_MS:SLOW_MS,SLOW_K:SLOW_K,MAX_SPEED:MAX_SPEED}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.ChopEngine=API;
})(typeof window!=='undefined'?window:this);
