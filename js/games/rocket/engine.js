/* Rocket Race — rules for a race from Earth to the Moon. Pure (no DOM), so it runs in node tests.
   Each round every player gets one balloon above their head. Popping order sets the move: 1st +4, 2nd +3, 3rd +2, 4th +1.
   A miss (balloon timed out) still creeps +0.5. An occasional golden balloon adds +2 when popped.
   Order is by reaction time: time from YOUR balloon appearing to the pop (balloons appear at slightly different moments). */
(function(root){
'use strict';
var TRACK=60;                  // steps from Earth to the Moon: always placing 1st (+4) lands in 15 rounds
var POINTS=[4,3,2,1],CREEP=0.5,GOLD_BONUS=2,GOLD_P=0.15,NO_GOLD_FIRST=2;
/* balloon height: extra lift in the player's own body size (S = torso length) above the name tag over the head; side = sideways offset in S */
var LEVELS={
 easy:  {wait:5000,up:0,side:0},
 medium:{wait:3500,up:0.12,side:0.25},
 hard:  {wait:2000,up:0.28,side:0.7}};
var SPAWN=[300,1500];          // ms after round start when a balloon appears (random per player)
function rng(a){a=a>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function Race(o){o=o||{};this.track=o.track||TRACK;this.rnd=rng(o.seed||17);this.goldP=o.goldP==null?GOLD_P:o.goldP;
 this.players=(o.players||[]).map(function(p){return {id:p.id,level:p.level||'easy',pos:0}});
 this.round=0;this.done=false;this.winner=null;this.history=[];this.finishOrder=[]}
Race.prototype.byId=function(id){for(var i=0;i<this.players.length;i++)if(this.players[i].id===id)return this.players[i];return null};
/* plan the next round: when each balloon appears, how long it waits, which side, and whether one is golden */
Race.prototype.plan=function(){var self=this,r=this.rnd,n=this.round+1,gold=null;
 if(n>NO_GOLD_FIRST&&r()<this.goldP)gold=this.players[Math.floor(r()*this.players.length)].id;
 var plan={round:n,balloons:{}};
 this.players.forEach(function(p){var L=LEVELS[p.level]||LEVELS.easy,side=L.side?(r()<0.5?-1:1)*L.side*(0.5+r()*0.5):0;
  plan.balloons[p.id]={at:Math.round(SPAWN[0]+r()*(SPAWN[1]-SPAWN[0])),wait:L.wait,up:L.up,side:side,gold:p.id===gold}});
 plan.end=Math.max.apply(null,Object.keys(plan.balloons).map(function(k){var b=plan.balloons[k];return b.at+b.wait}));
 this.current=plan;return plan};
/* pops: {id: reaction ms (time from appearing to pop) | null for a miss}. Returns the round result. */
Race.prototype.score=function(pops,plan){plan=plan||this.current;var self=this;if(this.done)return null;this.round++;
 var hits=this.players.filter(function(p){return pops[p.id]!=null}).sort(function(a,b){return pops[a.id]-pops[b.id]||a.id-b.id});
 var moves={};hits.forEach(function(p,i){var g=plan&&plan.balloons[p.id]&&plan.balloons[p.id].gold;moves[p.id]={place:i+1,pts:POINTS[Math.min(i,POINTS.length-1)],gold:!!g,bonus:g?GOLD_BONUS:0,ms:pops[p.id]}});
 this.players.forEach(function(p){if(!moves[p.id])moves[p.id]={place:null,pts:CREEP,gold:false,bonus:0,ms:null,miss:true}});
 var before={};this.players.forEach(function(p){before[p.id]=p.pos;var m=moves[p.id];m.total=m.pts+m.bonus;p.pos=Math.min(self.track,p.pos+m.total);m.from=before[p.id];m.to=p.pos});
 // finish: anyone who reached the Moon this round. Tie-break: further over the line (uncapped), then better place this round, then lower id.
 var landed=this.players.filter(function(p){return p.pos>=self.track});var winner=null;
 if(landed.length){landed.sort(function(a,b){var ma=moves[a.id],mb=moves[b.id];var oa=before[a.id]+ma.total,ob=before[b.id]+mb.total;
   return (ob-oa)||((ma.place||99)-(mb.place||99))||(a.id-b.id)});
  winner=landed[0].id;this.done=true;this.winner=winner}
 var res={round:this.round,moves:moves,order:hits.map(function(p){return p.id}),first:hits.length?hits[0].id:null,
  positions:this.positions(),landed:landed.map(function(p){return p.id}),winner:winner,done:this.done};
 this.history.push(res);return res};
Race.prototype.positions=function(){var o={};this.players.forEach(function(p){o[p.id]=p.pos});return o};
Race.prototype.leaderFrac=function(){var self=this;return Math.max.apply(null,this.players.map(function(p){return p.pos/self.track}))};
/* final standings: winner first, then by position; ties share a place */
Race.prototype.standings=function(){var self=this;var s=this.players.slice().sort(function(a,b){if(a.id===self.winner)return -1;if(b.id===self.winner)return 1;return b.pos-a.pos||a.id-b.id});
 var out=[];s.forEach(function(p,i){var same=i&&p.pos===s[i-1].pos&&s[i-1].id!==self.winner;out.push({id:p.id,pos:p.pos,place:same?out[i-1].place:i+1})});return out};
var API={TRACK:TRACK,POINTS:POINTS,CREEP:CREEP,GOLD_BONUS:GOLD_BONUS,GOLD_P:GOLD_P,LEVELS:LEVELS,SPAWN:SPAWN,Race:Race,rng:rng};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.RocketEngine=API;
})(typeof window!=='undefined'?window:this);
