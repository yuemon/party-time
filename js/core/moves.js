/* Party Time — pose move detectors (pure, no DOM). Landmarks: MediaPipe 33-point, normalised image coords, y down.
   Every detector returns {ok, c} where c is a 0..1 confidence (1 = clearly passing) used by the Test-mode debug strip.
   k = leniency (easy 1.25, medium 1, hard 0.9): >1 loosens thresholds. */
(function(root){
'use strict';
var I={nose:0,lsh:11,rsh:12,lel:13,rel:14,lwr:15,rwr:16,lhip:23,rhip:24,lkn:25,rkn:26,lan:27,ran:28};
var KEYS=[0,11,12,13,14,15,16,23,24,25,26,27,28];
var MOVES={
 handsUp:    {say:'hands up',            lvl:1,hold:300},
 handsOnHead:{say:'hands on your head',  lvl:1,hold:300},
 airplane:   {say:'airplane arms',       lvl:1,hold:300},
 squat:      {say:'squat down',          lvl:1,hold:300},
 freeze:     {say:'freeze',              lvl:1,still:true},
 touchToes:  {say:'touch your toes',     lvl:2,hold:300},
 oneLeg:     {say:'stand on one leg',    lvl:2,hold:400},
 star:       {say:'star jump',           lvl:2,hold:90}
};
var ORDER=['handsUp','handsOnHead','airplane','squat','touchToes','oneLeg','star','freeze'];
var COMBOS=[['handsOnHead','oneLeg'],['airplane','oneLeg'],['handsUp','oneLeg'],['handsUp','squat']];
function d(a,b){var x=a.x-b.x,y=a.y-b.y;return Math.sqrt(x*x+y*y)}
function cl(v){return v<0?0:v>1?1:v}
function geom(lm,ar){
 ar=ar||1;var p=new Array(33);
 for(var i=0;i<33;i++){var l=lm[i]||{x:0,y:0,visibility:0};p[i]={x:l.x*ar,y:l.y,v:l.visibility==null?1:l.visibility}}
 var g=function(k){return p[I[k]]},vis=function(k){return g(k).v>=0.35};
 var ms={x:(g('lsh').x+g('rsh').x)/2,y:(g('lsh').y+g('rsh').y)/2},mh={x:(g('lhip').x+g('rhip').x)/2,y:(g('lhip').y+g('rhip').y)/2};
 var sw=d(g('lsh'),g('rsh')),T=(vis('lhip')||vis('rhip'))?d(ms,mh):0;
 var leg=function(s){return vis(s+'kn')&&vis(s+'an')&&vis(s+'hip')?d(g(s+'hip'),g(s+'kn'))+d(g(s+'kn'),g(s+'an')):0};
 var S=Math.max(T,sw*1.45,Math.max(leg('l'),leg('r'))*0.48)||0.3;
 return {p:p,g:g,vis:vis,ms:ms,mh:mh,sw:sw,T:T,S:S};
}
function sideOut(G,s){ // signed sideways reach of the wrist beyond the shoulder, outward = positive
 var sh=G.g(s+'sh'),w=G.g(s+'wr'),sg=(sh.x-G.ms.x)>=0?1:-1;return ((w.x-sh.x)*sg)/G.S}
function both(f){var a=f('l'),b=f('r');return Math.min(a,b)}
function res(q){return {ok:q>=1,c:cl(q)}}
var DET={
 handsUp:function(G,k){if(!(G.vis('lwr')&&G.vis('rwr')))return res(0);
  return res(both(function(s){return ((G.g(s+'sh').y-G.g(s+'wr').y)/G.S)/(0.75/k)}))},
 handsOnHead:function(G,k){if(!(G.vis('lwr')&&G.vis('rwr')))return res(0);
  var n=G.g('nose'),top={x:n.x,y:n.y-0.2*G.S};
  return res(both(function(s){var w=G.g(s+'wr'),e=G.g(s+'el'),sh=G.g(s+'sh');
   var q1=(0.55*k*G.S)/Math.max(d(w,top),1e-4);           // wrist close to the top of the head
   var q2=(w.y-top.y+0.6*G.S)/(0.3*G.S);                     // ...but not stretched up above it
   var q3=(sh.y+0.45*k*G.S-e.y)/(0.3*G.S);                   // elbows lifted
   return Math.min(q1,q2,q3)}))},
 airplane:function(G,k){if(!(G.vis('lwr')&&G.vis('rwr')))return res(0);
  return res(both(function(s){var w=G.g(s+'wr'),e=G.g(s+'el'),sh=G.g(s+'sh');
   var q1=sideOut(G,s)/(0.7/k);
   var q2=(0.4*k*G.S)/Math.max(Math.abs(w.y-sh.y),1e-4);
   var q3=(0.38*k*G.S)/Math.max(Math.abs(e.y-sh.y),1e-4);
   return Math.min(q1,q2,q3)}))},
 squat:function(G,k){
  return res(both(function(s){if(!G.vis(s+'kn'))return 0;var h=G.g(s+'hip'),kn=G.g(s+'kn'),a=G.g(s+'an');
   if(G.vis(s+'an')&&a.y-kn.y>0.15*G.S){var r=(kn.y-h.y)/(a.y-kn.y);return (0.55*k)/Math.max(r,0.01)}
   return (0.4*k)/Math.max((kn.y-h.y)/G.S,0.01)}))},
 touchToes:function(G,k){if(!(G.vis('lwr')&&G.vis('rwr')))return res(0);
  var ky=(G.vis('lkn')&&G.vis('rkn'))?(G.g('lkn').y+G.g('rkn').y)/2:G.mh.y+0.7*G.S;
  var span=Math.max(ky-G.mh.y-(k-1)*0.8*G.S,0.2*G.S);
  return res(both(function(s){return (G.g(s+'wr').y-G.mh.y)/span}))},
 oneLeg:function(G,k){
  var qa=(G.vis('lan')&&G.vis('ran'))?(Math.abs(G.g('lan').y-G.g('ran').y)/G.S)/(0.28/k):0;
  var qk=(G.vis('lkn')&&G.vis('rkn'))?(Math.abs(G.g('lkn').y-G.g('rkn').y)/G.S)/(0.22/k):0;
  return res(Math.max(qa,qk))},
 star:function(G,k){if(!(G.vis('lwr')&&G.vis('rwr')))return res(0);
  var q1=both(function(s){return ((G.g(s+'sh').y-G.g(s+'wr').y)/G.S)/(0.2/k)});
  var q2=(Math.abs(G.g('lwr').x-G.g('rwr').x)/Math.max(G.sw,1e-4))/(2.0/k);
  var q3=(G.vis('lan')&&G.vis('ran'))?(Math.abs(G.g('lan').x-G.g('ran').x)/G.S)/(0.7/k):
         (G.vis('lkn')&&G.vis('rkn'))?(Math.abs(G.g('lkn').x-G.g('rkn').x)/G.S)/(0.55/k):0;
  return res(Math.min(q1,q2,q3))},
 freeze:function(){return {ok:false,c:0}}
};
function detect(move,lm,ar,k){if(!lm)return {ok:false,c:0};return DET[move](geom(lm,ar),k||1)}
function detectAll(lm,ar,k){var G=geom(lm,ar),o={};for(var i=0;i<ORDER.length;i++){var m=ORDER[i];o[m]=m==='freeze'?{ok:false,c:0}:DET[m](G,k||1)}return o}
// largest movement of any key joint between two frames, in body-size units
function deviation(a,b,ar){if(!a||!b)return 0;var A=geom(a,ar),B=geom(b,ar),S=(A.S+B.S)/2,m=0;
 for(var i=0;i<KEYS.length;i++){var j=KEYS[i],p=A.p[j],q=B.p[j];if(p.v<0.4||q.v<0.4)continue;var v=d(p,q)/S;if(v>m)m=v}return m}
function handRaised(lm){if(!lm)return false;var n=lm[0],l=lm[15],r=lm[16];
 var ok=function(w){return w&&(w.visibility==null||w.visibility>0.4)&&w.y<n.y};return ok(l)||ok(r)}
var API={I:I,MOVES:MOVES,ORDER:ORDER,COMBOS:COMBOS,geom:geom,detect:detect,detectAll:detectAll,deviation:deviation,handRaised:handRaised};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.PTMoves=API;
})(typeof window!=='undefined'?window:this);
