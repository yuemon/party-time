/* Party Time — player slots: who is who. Each slot owns a floor spot (left->right on screen) and a colour.
   Detected people are matched to slots by screen position with continuity, so players keep their colour while they move. Pure. */
(function(root){
'use strict';
var M=(typeof module!=='undefined'&&module.exports)?require('./moves.js'):root.PTMoves;
var COLORS=[{key:'red',name:'Red',hex:'#FF4D6D',dark:'#A8153A'},{key:'blue',name:'Blue',hex:'#3DA5FF',dark:'#0F4E9E'},
 {key:'yellow',name:'Yellow',hex:'#FFC83D',dark:'#9A6A00'},{key:'purple',name:'Purple',hex:'#B57BFF',dark:'#5A2AA8'}];
function create(n,opt){opt=opt||{};var s=[];for(var i=0;i<n;i++)s.push({id:i,color:COLORS[i],name:'Player '+(i+1),level:'easy',
 joined:!!opt.joined,cx:(i+0.5)/n,pos:(i+0.5)/n,lm:null,sx:null,seenT:-1e9,raiseT:0,presentT:0,lastT:null});return s}
/* dets: [{lm, sx}] sx = person's centre on screen 0..1 (after mirroring). Returns the slot for each matched det. */
function assign(slots,dets,t,opt){
 opt=opt||{};var n=slots.length,gate=n===1?1.0:0.75/n,best={cost:Infinity,map:null};
 var exp=slots.map(function(s){return 0.5*s.pos+0.5*s.cx});
 (function rec(i,used,map,cost){
  if(cost>=best.cost)return;if(i===dets.length){best={cost:cost,map:map.slice()};return}
  map.push(-1);rec(i+1,used,map,cost+gate);map.pop();
  for(var j=0;j<n;j++){if(used&(1<<j))continue;var c=Math.abs(dets[i].sx-exp[j]);if(Math.abs(dets[i].sx-slots[j].cx)>gate)continue;
   map.push(j);rec(i+1,used|(1<<j),map,cost+c);map.pop()}})(0,0,[],0);
 var hit={};(best.map||[]).forEach(function(j,i){if(j<0)return;var s=slots[j],d=dets[i];hit[j]=1;
  var dt=s.lastT==null?0:Math.min(250,t-s.lastT);
  s.lm=d.lm;s.sx=d.sx;s.pos=s.pos+(d.sx-s.pos)*0.5;s.presentT=(t-s.seenT<400?s.presentT+dt:0);s.seenT=t;
  s.raiseT=M.handRaised(d.lm)?s.raiseT+dt:0;s.lastT=t});
 slots.forEach(function(s,j){if(!hit[j]){if(t-s.seenT>350){s.lm=null;s.raiseT=0;s.presentT=0;s.pos=s.pos+(s.cx-s.pos)*0.1}s.lastT=t}});
 return best.map||[]}
/* lobby: a slot joins when its person waves (hand above head ~0.4s) — or, in test mode, simply stands in view ~1s */
function claim(slots,opt){opt=opt||{};var j=[];slots.forEach(function(s){if(s.joined||!s.lm)return;
 if(s.raiseT>=(opt.raiseMs||400)||(opt.auto&&s.presentT>=(opt.autoMs||1000))){s.joined=true;j.push(s)}});return j}
var API={COLORS:COLORS,create:create,assign:assign,claim:claim};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.PTPlayers=API;
})(typeof window!=='undefined'?window:this);
