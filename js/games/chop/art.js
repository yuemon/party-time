/* Ninja Chop — canvas drawings: fruit, golden + frozen fruit, friendly bomb, cut halves, splash, puff. Sprites are cached. */
const ChopArt=(()=>{
 const B=100,SZ=300,cache={};
 function apple(g,r,gold){const body=()=>{g.beginPath();g.moveTo(0,-r*.7);g.bezierCurveTo(-r*1.25,-r*1.05,-r*1.2,r*.75,0,r*.95);g.bezierCurveTo(r*1.2,r*.75,r*1.25,-r*1.05,0,-r*.7);g.closePath()};
  body();if(gold){const gr=g.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#FFF6B8');gr.addColorStop(.35,'#FFD43B');gr.addColorStop(.7,'#E6A100');gr.addColorStop(1,'#A86A00');g.fillStyle=gr}else g.fillStyle='#E5322D';
  g.fill();g.strokeStyle=gold?'#7A4A00':'#7A1210';g.lineWidth=r*.09;g.stroke();
  g.strokeStyle=gold?'#8A5A00':'#6B4226';g.lineWidth=r*.12;g.lineCap='round';g.beginPath();g.moveTo(0,-r*.7);g.quadraticCurveTo(r*.05,-r*1.05,r*.2,-r*1.2);g.stroke();
  g.fillStyle=gold?'#FFE36A':'#5DBB63';g.strokeStyle=gold?'#8A5A00':'#2E6B33';g.lineWidth=r*.05;g.beginPath();g.ellipse(r*.42,-r*.95,r*.3,r*.13,-.5,0,7);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-r*.42,-r*.3,r*.14,r*.3,.4,0,7);g.fill()}
 function round(g,r,fill,stroke,leaf){g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=r*.09;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();
  if(leaf){g.fillStyle='#5DBB63';g.beginPath();g.ellipse(r*.15,-r*.95,r*.32,r*.13,-.3,0,7);g.fill()}
  g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(-r*.4,-r*.35,r*.14,r*.27,.4,0,7);g.fill()}
 const DRAW={
  apple:(g,r)=>apple(g,r,false),gold:(g,r)=>apple(g,r,true),
  orange:(g,r)=>{round(g,r,'#FF9A1F','#9A4E00',true);g.fillStyle='rgba(154,78,0,.35)';[[.3,.2],[-.1,.45],[.5,-.2],[-.45,.1]].forEach(([x,y])=>{g.beginPath();g.arc(x*r,y*r,r*.04,0,7);g.fill()})},
  lemon:(g,r)=>{g.fillStyle='#FFE14D';g.strokeStyle='#A08000';g.lineWidth=r*.09;g.beginPath();g.ellipse(0,0,r*1.05,r*.8,0,0,7);g.fill();g.stroke();
   g.fillStyle='#FFE14D';[-1,1].forEach(s=>{g.beginPath();g.ellipse(s*r*1.02,0,r*.16,r*.12,0,0,7);g.fill();g.stroke()});g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-r*.35,-r*.3,r*.25,r*.12,-.2,0,7);g.fill()},
  watermelon:(g,r)=>{g.fillStyle='#3E9B3A';g.strokeStyle='#1E5A1C';g.lineWidth=r*.09;g.beginPath();g.ellipse(0,0,r*1.05,r*.9,0,0,7);g.fill();g.stroke();
   g.strokeStyle='#2A7326';g.lineWidth=r*.12;[-.55,0,.55].forEach(x=>{g.beginPath();g.ellipse(x*r,0,r*.14,r*.85,0,0,7);g.stroke()});
   g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-r*.45,-r*.4,r*.14,r*.26,.4,0,7);g.fill()},
  banana:(g,r)=>{g.lineCap='round';g.strokeStyle='#8A6A00';g.lineWidth=r*.62;g.beginPath();g.arc(0,-r*.45,r*.95,.4,Math.PI-.4);g.stroke();
   g.strokeStyle='#FFD83D';g.lineWidth=r*.46;g.beginPath();g.arc(0,-r*.45,r*.95,.4,Math.PI-.4);g.stroke();
   g.strokeStyle='#5A4100';g.lineWidth=r*.18;[[.4],[Math.PI-.4]].forEach(([a])=>{const x=Math.cos(a)*r*.95,y=-r*.45+Math.sin(a)*r*.95;g.beginPath();g.moveTo(x,y);g.lineTo(x+(a<1?r*.12:-r*.12),y-r*.06);g.stroke()})},
  bomb:(g,r,o={})=>{g.strokeStyle='#6B4A2A';g.lineWidth=r*.13;g.lineCap='round';g.beginPath();g.moveTo(r*.2,-r*.9);g.quadraticCurveTo(r*.5,-r*1.35,r*.85,-r*1.2);g.stroke();
   g.fillStyle='#4A5260';g.beginPath();g.rect(-r*.25+r*.18,-r*1.08,r*.36,r*.28);g.fill();
   const gr=g.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);gr.addColorStop(0,'#5B6472');gr.addColorStop(1,'#1E2229');g.fillStyle=gr;g.strokeStyle='#0B0D10';g.lineWidth=r*.08;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();
   g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r*.4,-r*.4,r*.15,r*.26,.6,0,7);g.fill();
   if(o.dizzy){g.strokeStyle='#fff';g.lineWidth=r*.08;[-1,1].forEach(s=>{g.beginPath();g.moveTo(s*r*.3-r*.11,-r*.15);g.lineTo(s*r*.3+r*.11,r*.07);g.moveTo(s*r*.3+r*.11,-r*.15);g.lineTo(s*r*.3-r*.11,r*.07);g.stroke()});
    g.beginPath();g.ellipse(0,r*.38,r*.14,r*.1,0,0,7);g.stroke()}
   else{g.fillStyle='#fff';[-1,1].forEach(s=>{g.beginPath();g.arc(s*r*.3,-r*.05,r*.14,0,7);g.fill()});g.fillStyle='#0B0D10';[-1,1].forEach(s=>{g.beginPath();g.arc(s*r*.3,-r*.02,r*.075,0,7);g.fill()});
    g.strokeStyle='#fff';g.lineWidth=r*.07;g.beginPath();g.arc(0,r*.25,r*.2,.2*Math.PI,.8*Math.PI);g.stroke()}}};
 function frostify(g,r){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(120,215,255,.62)';g.fillRect(-r*2,-r*2,r*4,r*4);g.globalCompositeOperation='source-over';
  g.strokeStyle='#F2FDFF';g.lineWidth=r*.07;g.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(-Math.cos(a)*r*.5,-Math.sin(a)*r*.5);g.lineTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);g.stroke()}
  g.fillStyle='rgba(255,255,255,.8)';[[-.6,-.6],[.6,.4],[.1,-.8]].forEach(([x,y])=>{g.beginPath();g.arc(x*r,y*r,r*.07,0,7);g.fill()})}
 function sprite(kind,variant,o={}){const key=kind+'|'+(variant||'')+'|'+(o.dizzy?1:0);if(cache[key])return cache[key];
  const c=document.createElement('canvas');c.width=c.height=SZ;const g=c.getContext('2d');g.translate(SZ/2,SZ/2);
  if(variant==='gold'){DRAW.gold(g,B)}else{DRAW[kind](g,B,o);if(variant==='frost')frostify(g,B)}
  return cache[key]=c}
 function glow(variant){return variant==='gold'?'#FFD84D':variant==='frost'?'#8FE8FF':null}
 // it: {kind, variant, x,y (canvas px), r (canvas px), rot}
 function draw(ctx,it,x,y,r,o={}){const s=sprite(it.kind,it.variant,o),k=r/B,gl=glow(it.variant);ctx.save();ctx.translate(x,y);ctx.rotate(it.kind==='banana'||it.kind==='lemon'||it.kind==='watermelon'?it.rot:it.rot*0.25);
  if(gl){ctx.shadowColor=gl;ctx.shadowBlur=r*0.7}ctx.drawImage(s,-SZ/2*k,-SZ/2*k,SZ*k,SZ*k);ctx.restore();
  if(it.variant==='gold')sparkles(ctx,x,y,r,(o.t||0))}
 function sparkles(ctx,x,y,r,t){ctx.save();ctx.fillStyle='#FFF7C8';[[-1.05,-0.9,.3,0],[1.1,.45,.22,1.7],[.7,-1.15,.18,3.1]].forEach(([dx,dy,s,ph])=>{const q=r*s*(0.7+0.3*Math.sin(t/180+ph));
  ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?q*.35:q;ctx.lineTo(x+dx*r+Math.cos(a)*rr,y+dy*r+Math.sin(a)*rr)}ctx.closePath();ctx.fill()});ctx.restore()}
 const FACE={apple:'#FFF1E0',gold:'#FFF3B0',orange:'#FFC266',lemon:'#FFF6A8',watermelon:'#FF5C72',banana:'#FFF4C8'};
 // a cut piece: half of the sprite flying apart. h: {kind,variant,x,y,r,ang,side(-1|1),vx,vy,rot,vr}
 function half(ctx,h){const s=sprite(h.kind,h.variant),k=h.r/B;ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.rot);
  ctx.beginPath();if(h.side<0)ctx.rect(-SZ,-SZ,SZ*2,SZ);else ctx.rect(-SZ,0,SZ*2,SZ);ctx.clip();
  ctx.rotate(-h.ang);ctx.drawImage(s,-SZ/2*k,-SZ/2*k,SZ*k,SZ*k);ctx.rotate(h.ang);
  ctx.fillStyle=FACE[h.variant==='gold'?'gold':h.kind]||'#FFF1E0';ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(0,0,h.r*0.9,h.r*0.12,0,0,7);ctx.fill();ctx.restore()}
 // puff ring AROUND a bomb (centre stays clear so the bomb itself is still visible)
 function puff(ctx,x,y,r,p){ctx.save();const R=r*(1.35+p*0.9),a0=p*0.8;ctx.globalAlpha=Math.max(0,1-p*0.9);
  for(let i=0;i<12;i++){const a=a0+i/12*Math.PI*2,rr=r*(0.38+0.12*((i*7)%3));ctx.fillStyle=i%2?'#DDE2E7':'#F5F7F9';ctx.beginPath();ctx.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,rr,0,7);ctx.fill()}
  ctx.fillStyle='#FFD84D';for(let i=0;i<6;i++){const a=-a0+i/6*Math.PI*2,rr=R*1.25;star(ctx,x+Math.cos(a)*rr,y+Math.sin(a)*rr,r*.16)}ctx.restore()}
 function star(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill()}
 // glowing trail through recent hand points [{x,y,t}] (canvas px)
 function trail(ctx,pts,col,now,life,fast){if(pts.length<2)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const n=pts.length;
  for(let pass=0;pass<3;pass++){for(let i=1;i<n;i++){const u=Math.max(0,1-(now-pts[i].t)/life);if(u<=0)continue;ctx.beginPath();ctx.moveTo(pts[i-1].x,pts[i-1].y);ctx.lineTo(pts[i].x,pts[i].y);
    const w=(fast?1:0.55)*ctx.canvas.height/800;
    if(pass===0){ctx.strokeStyle=col;ctx.globalAlpha=.28*u;ctx.lineWidth=(46*u+8)*w}else if(pass===1){ctx.strokeStyle=col;ctx.globalAlpha=.95*u;ctx.lineWidth=(22*u+4)*w}else{ctx.strokeStyle='#fff';ctx.globalAlpha=.9*u*u;ctx.lineWidth=(8*u+1)*w}
    ctx.stroke()}}ctx.restore()}
 // simple SVG for the home tile
 const tile=`<svg viewBox="0 0 220 170" class="mv" style="width:auto;height:150px"><path d="M14 156C70 122 140 66 206 12" stroke="#FF4D6D" stroke-width="22" stroke-linecap="round" fill="none" opacity=".3"/>
  <path d="M20 152C74 120 140 66 200 18" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
  <g transform="translate(104 92) rotate(-38)"><path d="M-46 -6a46 40 0 0 1 92 0z" fill="#3E9B3A" stroke="#1E5A1C" stroke-width="4" transform="translate(0 -10)"/><path d="M-40 -16a40 32 0 0 1 80 0z" fill="#FF4F6A"/>
   <path d="M-46 6a46 40 0 0 0 92 0z" fill="#3E9B3A" stroke="#1E5A1C" stroke-width="4" transform="translate(0 10)"/><path d="M-40 16a40 32 0 0 0 80 0z" fill="#FF4F6A"/>
   <ellipse cx="-14" cy="-24" rx="3" ry="5" fill="#1B1208"/><ellipse cx="12" cy="-26" rx="3" ry="5" fill="#1B1208"/><ellipse cx="0" cy="24" rx="3" ry="5" fill="#1B1208"/></g>
  <circle cx="176" cy="122" r="26" fill="#FF9A1F" stroke="#9A4E00" stroke-width="4"/><ellipse cx="182" cy="96" rx="10" ry="5" fill="#5DBB63"/>
  <g fill="#FF4F6A" opacity=".8"><circle cx="60" cy="70" r="6"/><circle cx="150" cy="54" r="5"/><circle cx="140" cy="140" r="7"/><circle cx="70" cy="128" r="4"/></g>
  <path d="M40 40c-12-6-18-18-14-30 8 6 16 8 26 6-4 10-6 18-12 24z" fill="#5DBB63" stroke="#2E6B33" stroke-width="3"/></svg>`;
 return {sprite,draw,half,puff,trail,star,tile,B};
})();
