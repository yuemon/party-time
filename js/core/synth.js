/* Party Time — synthetic pose generator. Used by the test harness and the ?synth=1 demo (no camera).
   Produces MediaPipe-style 33-landmark poses in normalised image coords (camera NOT mirrored). */
(function(root){
'use strict';
var ARMS={down:[10,8,1],up:[170,175,1],head:[144,-90,1],plane:[90,90,1],star:[135,135,1],forward:[35,55,0.55],wave:[150,170,1]};
var MOVE_CFG={neutral:{},freeze:{},handsUp:{arms:'up'},handsOnHead:{arms:'head'},airplane:{arms:'plane'},squat:{arms:'forward',body:'squat'},
 touchToes:{body:'bent'},oneLeg:{legs:'oneLeg'},star:{arms:'star',legs:'wide'}};
function cfgFor(moves){var c={};(Array.isArray(moves)?moves.slice().sort(function(a,b){return (b==='squat')-(a==='squat')}):[moves]).forEach(function(m){var o=MOVE_CFG[m]||{};for(var k in o)c[k]=o[k]});return c}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pose(o){
 o=o||{};var c=o.cfg||cfgFor(o.move||'neutral'),H=o.H||0.62,ar=o.ar||16/9,cx=(o.cx==null?0.5:o.cx)*ar,top=(o.footY||0.92)-H;
 var rnd=o.rng||Math.random,nz=o.noise==null?0.004:o.noise,sway=o.sway||0,t=o.t||0;
 var P={},body=c.body||'up',legs=c.legs||(body==='squat'?'squat':'stand'),arms=c.arms||(body==='bent'?'hang':'down');
 var sy=body==='squat'?0.18:0;
 function put(i,x,y){P[i]=[x,y]}
 // head + face
 var nose=body==='bent'?[0,0.52]:[0,0.09+sy];put(0,nose[0],nose[1]);
 [[1,-.015,-.012],[2,-.022,-.012],[3,-.03,-.012],[4,.015,-.012],[5,.022,-.012],[6,.03,-.012],[7,-.05,0],[8,.05,0],[9,-.015,.02],[10,.015,.02]].forEach(function(f){put(f[0],nose[0]+f[1],nose[1]+f[2])});
 var shY=body==='bent'?0.45:0.2+sy,shX=body==='bent'?0.10:0.11;put(11,shX,shY);put(12,-shX,shY);
 var hipY=body==='squat'?0.68:0.52,hipX=legs==='wide'?0.07:0.06;put(23,hipX,hipY);put(24,-hipX,hipY);
 if(legs==='wide'){put(25,.14,.73);put(26,-.14,.73);put(27,.21,.95);put(28,-.21,.95)}
 else if(legs==='squat'){put(25,.15,.75);put(26,-.15,.75);put(27,.08,.96);put(28,-.08,.96)}
 else if(legs==='oneLeg'){put(25,.065,.74);put(27,.065,.96);put(26,-.12,.64);put(28,-.09,.80)}
 else {put(25,.065,.74);put(26,-.065,.74);put(27,.065,.96);put(28,-.065,.96)}
 [[29,27,0,.02],[31,27,.03,.03],[30,28,0,.02],[32,28,-.03,.03]].forEach(function(f){var a=P[f[1]];put(f[0],a[0]+f[2],a[1]+f[3])});
 // arms
 [['l',1,11,13,15],['r',-1,12,14,16]].forEach(function(s){var sh=P[s[2]],side=s[1];
  if(arms==='hang'){put(s[3],side*.09,.67);put(s[4],side*.07,.88);return}
  var A=ARMS[arms]||ARMS.down,L1=.17*A[2],L2=.16*A[2],r=Math.PI/180;
  var a1=A[0]+(sway?Math.sin(t/300+side)*sway:0),a2=A[1]+(sway?Math.sin(t/260+side)*sway:0);
  var e=[sh[0]+side*L1*Math.sin(a1*r),sh[1]-L1*Math.cos((180-a1)*r)*-1];
  e=[sh[0]+side*L1*Math.sin(a1*r),sh[1]+L1*Math.cos(a1*r)];
  var w=[e[0]+side*L2*Math.sin(a2*r),e[1]+L2*Math.cos(a2*r)];put(s[3],e[0],e[1]);put(s[4],w[0],w[1])});
 [[17,15],[19,15],[21,15],[18,16],[20,16],[22,16]].forEach(function(f){var a=P[f[1]];put(f[0],a[0],a[1]+.015)});
 var out=[];for(var i=0;i<33;i++){var q=P[i];out.push({x:(cx+q[0]*H+(rnd()-.5)*2*nz)/ar,y:top+q[1]*H+(rnd()-.5)*2*nz,z:0,visibility:o.vis==null?0.99:o.vis})}
 return out}
var API={pose:pose,cfgFor:cfgFor,MOVE_CFG:MOVE_CFG,rng:mulberry};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.PTSynth=API;
})(typeof window!=='undefined'?window:this);
