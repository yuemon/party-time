/* Simon Says — game rules (pure, no DOM): round plan, per-player judging, scoring. Times in ms. */
(function(root){
'use strict';
var M=(typeof module!=='undefined'&&module.exports)?require('../../core/moves.js'):root.PTMoves;
var LEVELS={
 easy:  {time:5000,k:1.25,still:0.65,trick:0.20,label:'Easy'},
 medium:{time:3500,k:1.00,still:0.50,trick:0.30,label:'Medium'},
 hard:  {time:2000,k:0.90,still:0.42,trick:0.40,label:'Hard'}};
var REACT=900,FREEZE_MIN=2500,MOVE_FRAMES=3,GAP_OK=160;
function pick(arr,rng){return arr[Math.floor(rng()*arr.length)%arr.length]}
function simpler(c){var a=M.MOVES[c[0]].lvl,b=M.MOVES[c[1]].lvl;return a<=b?c[0]:c[1]}
function phrase(moves){return moves.map(function(m){return M.MOVES[m].say}).join(' and ')}
/* players: [{id, level}]  ->  [{kind:'simon'|'trick', moves:[..], text, need:{id:[moves]}}] */
function planRounds(players,n,rng){
 rng=rng||Math.random;n=n||10;var out=[],prev=null,prevTrick=false;
 var lv=players.map(function(p){return LEVELS[p.level]||LEVELS.easy});
 var trickP=lv.reduce(function(s,l){return s+l.trick},0)/Math.max(1,lv.length);
 var allEasy=players.every(function(p){return (p.level||'easy')==='easy'}),anyHard=players.some(function(p){return p.level==='hard'});
 var L1=M.ORDER.filter(function(m){return M.MOVES[m].lvl===1}),ALL=M.ORDER.slice();
 for(var r=0;r<n;r++){
  var trick=r>=1&&!prevTrick&&rng()<trickP/(0.9-trickP);  // first round never a trick, never two tricks in a row
  var moves;
  if(!trick&&anyHard&&r>=2&&rng()<0.3){do{moves=pick(M.COMBOS,rng).slice()}while(moves.join('+')===prev)}
  else{var pool=(allEasy&&rng()<0.8)?L1:ALL;if(trick)pool=pool.filter(function(m){return m!=='freeze'});
   var m;do{m=pick(pool,rng)}while(m===prev&&pool.length>1);moves=[m]}
  var key=moves.join('+');
  prev=moves.length===1?moves[0]:key;prevTrick=trick;
  var need={};players.forEach(function(p){need[p.id]=moves.length>1&&p.level!=='hard'?[simpler(moves)]:moves.slice()});
  var said=phrase(moves);
  out.push({kind:trick?'trick':'simon',moves:moves,need:need,
   text:(trick?'':'Simon says, ')+said+'!',caption:said.charAt(0).toUpperCase()+said.slice(1)+'!'});
 }
 return out}
/* Judge one round. begin(t, lastPoses) at the start of Buddy's call; speechEnd(t) when the call ends (starts the timers);
   frame(t,id,lm) for every tracked player frame; tick(t) checks deadlines. results[id] = {res, delta, at} */
function Judge(round,players,opt){
 opt=opt||{};this.round=round;this.ar=opt.ar||16/9;this.scale=opt.scale||1;this.results={};this.p={};this.t0=null;this.tEnd=null;
 var self=this;players.forEach(function(pl){var L=LEVELS[pl.level]||LEVELS.easy;
  self.p[pl.id]={L:L,need:round.need[pl.id]||round.moves,deadline:null,ref:null,over:0,streak:null,seen:false,dev:0,conf:{},okNow:false}})}
Judge.prototype.begin=function(t,last){this.t0=t;last=last||{};for(var id in this.p){if(this.round.kind==='trick'&&last[id])this.p[id].ref=last[id]}};
Judge.prototype.speechEnd=function(t){if(this.tEnd!=null)return;this.tEnd=t;var sc=this.scale;
 for(var id in this.p){var s=this.p[id],T=s.L.time*sc;if(this.isFreeze())T=Math.max(T,FREEZE_MIN*sc)+REACT*sc;s.deadline=t+T;s.dur=T}};
Judge.prototype.isFreeze=function(){return this.round.kind==='simon'&&this.round.moves.length===1&&this.round.moves[0]==='freeze'};
Judge.prototype.decide=function(id,res,delta,t){if(this.results[id])return;this.results[id]={res:res,delta:delta,at:t}};
Judge.prototype.frame=function(t,id,lm){
 var s=this.p[id];if(!s||this.t0==null||this.results[id]||!lm)return;s.seen=true;
 var k=s.L.k,ok=true,ar=this.ar,self=this;
 if(this.round.kind==='trick'){
  if(!s.ref){s.ref=lm;return}
  s.dev=M.deviation(s.ref,lm,ar);s.over=s.dev>s.L.still?s.over+1:0;
  var did=this.round.moves.every(function(m){var r=M.detect(m,lm,ar,k);s.conf[m]=r.c;return r.ok});s.okNow=did;
  if(did){if(!s.streak)s.streak={a:t,b:t};else if(t-s.streak.b<=GAP_OK)s.streak.b=t;else s.streak={a:t,b:t}}else if(s.streak&&t-s.streak.b>GAP_OK)s.streak=null;
  if(s.over>=MOVE_FRAMES||(s.streak&&s.streak.b-s.streak.a>=200*this.scale))this.decide(id,'moved',-1,t);
  return}
 if(this.isFreeze()){
  if(this.tEnd==null||t<this.tEnd+REACT*this.scale){s.ref=lm;return}
  s.dev=M.deviation(s.ref,lm,ar);s.over=s.dev>s.L.still?s.over+1:0;
  if(s.over>=MOVE_FRAMES)this.decide(id,'miss',-1,t);return}
 s.need.forEach(function(m){var r=M.detect(m,lm,ar,k);s.conf[m]=r.c;if(!r.ok)ok=false});s.okNow=ok;
 if(ok){if(!s.streak)s.streak={a:t,b:t};else if(t-s.streak.b<=GAP_OK)s.streak.b=t;else s.streak={a:t,b:t}}
 else if(s.streak&&t-s.streak.b>GAP_OK)s.streak=null;
 var hold=Math.max.apply(null,s.need.map(function(m){return M.MOVES[m].hold||300}))*this.scale;
 if(s.streak&&s.streak.b-s.streak.a>=hold&&(s.deadline==null||t<=s.deadline+GAP_OK))this.decide(id,'hit',1,t)};
Judge.prototype.tick=function(t){
 for(var id in this.p){var s=this.p[id];if(this.results[id]||s.deadline==null||t<s.deadline)continue;
  if(!s.seen)this.decide(id,'unseen',0,t);
  else if(this.round.kind==='trick')this.decide(id,'still',1,t);
  else if(this.isFreeze())this.decide(id,'hit',1,t);
  else this.decide(id,'miss',-1,t)}};
Judge.prototype.timeLeft=function(id,t){var s=this.p[id];if(!s||s.deadline==null)return 1;return Math.max(0,Math.min(1,(s.deadline-t)/s.dur))};
Object.defineProperty(Judge.prototype,'done',{get:function(){for(var id in this.p)if(!this.results[id])return false;return true}});
/* scores */
function applyResults(scores,results){var o={};for(var id in scores)o[id]=scores[id];
 for(var k in results){o[k]=Math.max(0,(o[k]||0)+results[k].delta)}return o}
function ranking(players,scores){
 var list=players.map(function(p){return {id:p.id,score:scores[p.id]||0}});
 list.forEach(function(a){a.place=1+list.filter(function(b){return b.score>a.score}).length});
 return list.sort(function(a,b){return a.place-b.place||a.id-b.id})}
var API={LEVELS:LEVELS,planRounds:planRounds,Judge:Judge,applyResults:applyResults,ranking:ranking,REACT:REACT};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.SimonEngine=API;
})(typeof window!=='undefined'?window:this);
