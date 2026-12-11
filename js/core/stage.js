/* Party Time — the live stage: mirrored camera picture + a superhero suit over each player
   (coloured body outline, slim cape behind the body, chest star, name tag with timer ring). */
const PTStage=(()=>{
 let cv,ctx,off,octx,W=0,H=0,dpr=1,map={s:1,ox:0,oy:0,vw:1280,vh:720},fx=[],bgCache=null;
 function init(canvas){cv=canvas;ctx=cv.getContext('2d');off=document.createElement('canvas');octx=off.getContext('2d');resize();addEventListener('resize',resize)}
 function resize(){if(!cv)return;dpr=Math.min(1.5,window.devicePixelRatio||1);const r=cv.getBoundingClientRect();W=Math.max(2,Math.round(r.width*dpr));H=Math.max(2,Math.round(r.height*dpr));
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;off.width=W;off.height=H;bgCache=null}}
 function setMap(vw,vh){const s=W/vw,h=vh*s,oy=h<H?H-h:(H-h)/2;const k=W+'x'+H+':'+vw+'x'+vh;if(map.k!==k)bgCache=null;map={s,ox:0,oy,vw,vh,k}}
 // landmark (video coords, un-mirrored) -> canvas px (mirrored like a mirror)
 function fromScreen(x,y){return {x:(W-x-map.ox)/(map.vw*map.s),y:(y-map.oy)/(map.vh*map.s)}}
 function toScreen(lm){return lm.map(l=>({x:W-(l.x*map.vw*map.s+map.ox),y:l.y*map.vh*map.s+map.oy,v:l.visibility==null?1:l.visibility}))}
 function screenX(lm){const a=lm[23],b=lm[24],c=lm[11],d=lm[12];const x=(a.x+b.x+c.x+d.x)/4;return (W-(x*map.vw*map.s+map.ox))/W}
 function scaleOf(p){const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const ms={x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2},mh={x:(p[23].x+p[24].x)/2,y:(p[23].y+p[24].y)/2};
  const leg=Math.max(D(p[23],p[25])+D(p[25],p[27]),D(p[24],p[26])+D(p[26],p[28]));return {S:Math.max(D(ms,mh),D(p[11],p[12])*1.45,leg*0.48),ms,mh}}
 function drawVideo(video){if(!video||!video.videoWidth)return false;ctx.save();ctx.translate(W,0);ctx.scale(-1,1);
  if(map.oy>0){const c=Math.max(W/map.vw,H/map.vh);ctx.globalAlpha=.28;ctx.drawImage(video,(W-map.vw*c)/2,(H-map.vh*c)/2,map.vw*c,map.vh*c);ctx.globalAlpha=1;ctx.fillStyle='rgba(11,13,16,.55)';ctx.fillRect(0,0,W,map.oy)}
  ctx.drawImage(video,map.ox,map.oy,map.vw*map.s,map.vh*map.s);ctx.restore();return true}
 // --- synthetic demo background + stand-in people (no real images) ---
 function drawRoom(){if(!bgCache){const W=Math.round(map.vw*map.s),H=Math.round(map.vh*map.s);bgCache=document.createElement('canvas');bgCache.width=W;bgCache.height=H;const g=bgCache.getContext('2d'),fy=H*0.6;
   let gr=g.createLinearGradient(0,0,0,fy);gr.addColorStop(0,'#D9CBB6');gr.addColorStop(1,'#C4B39B');g.fillStyle=gr;g.fillRect(0,0,W,fy);
   gr=g.createLinearGradient(0,fy,0,H);gr.addColorStop(0,'#B08A5E');gr.addColorStop(1,'#8E6B45');g.fillStyle=gr;g.fillRect(0,fy,W,H-fy);
   g.strokeStyle='rgba(122,90,56,.35)';g.lineWidth=2*dpr;for(let i=1;i<7;i++){g.beginPath();g.moveTo(0,fy+i*(H-fy)/7);g.lineTo(W,fy+i*(H-fy)/7);g.stroke()}
   g.fillStyle='#EFE7DA';g.fillRect(0,fy-8*dpr,W,10*dpr);
   g.fillStyle='#BBDDF2';g.strokeStyle='#F7F3EC';g.lineWidth=10*dpr;g.fillRect(W*.42,H*.08,W*.16,H*.3);g.strokeRect(W*.42,H*.08,W*.16,H*.3);
   g.fillStyle='#6E8C7A';rr(g,W*.03,fy-H*.2,W*.24,H*.2,18*dpr);g.fill();g.fillStyle='#7E9C8A';rr(g,W*.02,fy-H*.1,W*.26,H*.12,14*dpr);g.fill();
   g.fillStyle='#9C7A55';rr(g,W*.76,fy-H*.16,W*.2,H*.17,6*dpr);g.fill();g.fillStyle='rgba(201,162,122,.5)';g.beginPath();g.ellipse(W/2,fy+(H-fy)*.55,W*.46,(H-fy)*.4,0,0,7);g.fill()}
  if(map.oy>0){ctx.drawImage(bgCache,0,0,W,H);ctx.fillStyle='rgba(11,13,16,.82)';ctx.fillRect(0,0,W,H)}
  ctx.drawImage(bgCache,map.ox,map.oy)}
 const KIDLOOK=[{skin:'#F0C29E',shirt:'#F4A3C4',pants:'#6C5B8E',hair:'#2A1A10'},{skin:'#C98E66',shirt:'#5DBB63',pants:'#34405E',hair:'#1E140D'},
  {skin:'#EBB991',shirt:'#F08A4B',pants:'#3C4A6B',hair:'#4A2E1A'},{skin:'#8D5B3E',shirt:'#8C8C9A',pants:'#2B2B33',hair:'#140D08'}];
 function drawPerson(p,i){const L=KIDLOOK[i%4],{S}=scaleOf(p),c=ctx;c.lineCap='round';c.lineJoin='round';
  const line=(a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[a].x,p[a].y);c.lineTo(p[b].x,p[b].y);c.stroke()};
  [[23,25],[25,27],[24,26],[26,28]].forEach(s=>line(s[0],s[1],0.2*S,L.pants));
  [27,28].forEach(k=>{c.fillStyle='#F2F2F2';c.beginPath();c.ellipse(p[k].x,p[k].y+0.04*S,0.12*S,0.06*S,0,0,7);c.fill()});
  c.fillStyle=L.shirt;c.beginPath();c.moveTo(p[11].x,p[11].y);c.lineTo(p[12].x,p[12].y);c.lineTo(p[24].x,p[24].y);c.lineTo(p[23].x,p[23].y);c.closePath();c.fill();c.strokeStyle=L.shirt;c.lineWidth=0.18*S;c.stroke();
  [[11,13],[13,15],[12,14],[14,16]].forEach(s=>line(s[0],s[1],s[0]%2?0.16*S:0.14*S,s[0]<13?L.shirt:L.skin));line(13,15,0.13*S,L.skin);line(14,16,0.13*S,L.skin);
  [15,16].forEach(k=>{c.fillStyle=L.skin;c.beginPath();c.arc(p[k].x,p[k].y,0.08*S,0,7);c.fill()});
  const n=p[0],hr=0.3*S,hy=n.y-0.06*S;line(0,0,0,L.skin);c.fillStyle=L.skin;c.beginPath();c.arc(n.x,hy,hr,0,7);c.fill();
  c.fillStyle=L.hair;c.beginPath();c.arc(n.x,hy-0.05*S,hr*1.02,Math.PI*1.05,Math.PI*1.95);c.fill();
  c.fillStyle='#2B1B12';[-1,1].forEach(s=>{c.beginPath();c.arc(n.x+s*0.1*S,hy+0.02*S,0.03*S,0,7);c.fill()});
  c.strokeStyle='#8A4A3A';c.lineWidth=0.025*S;c.beginPath();c.arc(n.x,hy+0.08*S,0.08*S,0.2,Math.PI-0.2);c.stroke()}
 // --- the suit ---
 function bodyPath(g,p,S,extra){const ok=i=>p[i].v>0.35;g.lineCap='round';g.lineJoin='round';
  const seg=(a,b,w)=>{if(!ok(a)||!ok(b))return;g.lineWidth=w+extra;g.beginPath();g.moveTo(p[a].x,p[a].y);g.lineTo(p[b].x,p[b].y);g.stroke()};
  [[11,13],[13,15],[12,14],[14,16]].forEach(s=>seg(s[0],s[1],0.2*S));[[23,25],[25,27],[24,26],[26,28]].forEach(s=>seg(s[0],s[1],0.26*S));
  if(ok(11)&&ok(12)&&ok(23)&&ok(24)){g.lineWidth=0.22*S+extra;g.beginPath();g.moveTo(p[11].x,p[11].y);g.lineTo(p[12].x,p[12].y);g.lineTo(p[24].x,p[24].y);g.lineTo(p[23].x,p[23].y);g.closePath();g.fill();g.stroke()}
  else if(ok(11)&&ok(12))seg(11,12,0.25*S);
  const ms={x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2};if(ok(0)){g.lineWidth=0.18*S+extra;g.beginPath();g.moveTo(ms.x,ms.y);g.lineTo(p[0].x,p[0].y);g.stroke();
   g.beginPath();g.arc(p[0].x,p[0].y-0.06*S,0.34*S+extra/2,0,7);g.fill()}
  [15,16].forEach(i=>{if(ok(i)){g.beginPath();g.arc(p[i].x,p[i].y,0.11*S+extra/2,0,7);g.fill()}});
  [27,28].forEach(i=>{if(ok(i)){g.beginPath();g.ellipse(p[i].x,p[i].y+0.04*S,0.14*S+extra/2,0.08*S+extra/2,0,0,7);g.fill()}})}
 function suit(p,col,o={}){const {S,ms,mh}=scaleOf(p),g=octx;if(!(S>4))return null;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation='source-over';
  // slim cape hanging from the shoulders, flaring a little, down to about the knees (drawn first, then cut where the body is)
  if(o.cape!==false&&p[11].v>0.35&&p[12].v>0.35){const L=p[11],R=p[12],dx=(L.x-R.x),cx=ms.x;const bottom=mh.y+0.62*S,half=Math.abs(dx)*0.72;
   g.fillStyle=col.hex;g.globalAlpha=.9;g.beginPath();g.moveTo(L.x,L.y);g.lineTo(R.x,R.y);
   g.quadraticCurveTo(cx-Math.sign(dx)*half*1.05,(R.y+bottom)/2,cx-Math.sign(dx)*half,bottom);g.quadraticCurveTo(cx,bottom+0.12*S,cx+Math.sign(dx)*half,bottom);
   g.quadraticCurveTo(cx+Math.sign(dx)*half*1.05,(L.y+bottom)/2,L.x,L.y);g.fill();
   g.globalAlpha=1;g.strokeStyle=col.dark;g.lineWidth=Math.max(2,0.03*S);g.stroke()}
  const b=Math.max(4*dpr,0.055*S)*(o.highlight?1.8:1);
  g.globalAlpha=.35;g.fillStyle=g.strokeStyle=col.hex;bodyPath(g,p,S,2*b+0.14*S);
  g.globalAlpha=1;g.fillStyle=g.strokeStyle=o.highlight?'#ffffff':col.hex;bodyPath(g,p,S,2*b+(o.highlight?0.04*S:0));
  if(o.highlight){g.fillStyle=g.strokeStyle=col.hex;bodyPath(g,p,S,2*b-0.02*S)}
  g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fillStyle=g.strokeStyle='#000';bodyPath(g,p,S,0);g.globalCompositeOperation='source-over';
  ctx.drawImage(off,0,0);
  // chest star
  if(p[11].v>0.35&&p[23].v>0.35){const cx=ms.x+(mh.x-ms.x)*0.3,cy=ms.y+(mh.y-ms.y)*0.3,r=Math.max(9*dpr,0.11*S);
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.lineWidth=Math.max(2,r*.22);ctx.strokeStyle=col.hex;ctx.stroke();star(ctx,cx,cy,r*.72,col.hex)}
  return {S,ms,mh}}
 function star(c,x,y,r,fill,stroke){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=r*.15;c.stroke()}}
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 // name tag above the head (+ optional timer ring). Returns the tag box so callers can stack badges above it.
 function tag(p,info,col,o={}){const {S}=scaleOf(p),fs=Math.round(Math.max(18*dpr,Math.min(34*dpr,0.2*S)));ctx.font=`800 ${fs}px "Barlow Condensed",sans-serif`;
  const tw=ctx.measureText(info.name).width,h=fs*1.45,ring=o.ring!=null,w=tw+fs*1.1+(ring?h*0.95:0);
  let x=p[0].x-w/2,y=p[0].y-0.42*S-h-fs*0.5;x=Math.max(6,Math.min(W-w-6,x));y=Math.max(6,Math.min(H-h-6,y));
  ctx.fillStyle=col.hex;rr(ctx,x,y,w,h,h/2);ctx.fill();ctx.lineWidth=3*dpr;ctx.strokeStyle='#0B0D10';ctx.stroke();
  ctx.fillStyle=col.key==='yellow'?'#0B0D10':'#fff';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(info.name,x+(ring?h*0.95:0)+fs*0.55,y+h/2+1);
  if(ring){const cx=x+h*0.52,cy=y+h/2,r=h*0.36;ctx.lineWidth=h*0.16;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
   ctx.strokeStyle=o.ringColor||'#fff';ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,o.ring));ctx.stroke()}
  return {x,y,w,h,fs}}
 function badge(box,kind,delta,pulse){const s=box.h*1.25,cx=box.x+box.w/2,cy=box.y-s*0.7*(1+0.06*Math.sin(pulse||0));
  const col=kind==='good'?'#1F9E4A':kind==='bad'?'#C9243F':'#5B6673';
  ctx.fillStyle=col;ctx.strokeStyle='#fff';ctx.lineWidth=4*dpr;ctx.beginPath();ctx.arc(cx-s*0.45,cy,s*0.5,0,7);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=s*0.13;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  if(kind==='good'){ctx.moveTo(cx-s*.68,cy);ctx.lineTo(cx-s*.5,cy+s*.2);ctx.lineTo(cx-s*.2,cy-s*.2)}else if(kind==='bad'){ctx.moveTo(cx-s*.65,cy-s*.2);ctx.lineTo(cx-s*.25,cy+s*.2);ctx.moveTo(cx-s*.25,cy-s*.2);ctx.lineTo(cx-s*.65,cy+s*.2)}
  else{ctx.font=`800 ${s*0.62}px "Barlow Condensed",sans-serif`;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('?',cx-s*.45,cy+2)}ctx.stroke();
  if(delta!=null){ctx.font=`800 ${s*0.62}px "Barlow Condensed",sans-serif`;const t=(delta>0?'+':delta<0?'−':'')+Math.abs(delta);const tw=ctx.measureText(t).width+s*.4;
   ctx.fillStyle=col;rr(ctx,cx+s*0.15,cy-s*.38,tw,s*.76,s*.38);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,cx+s*0.15+tw/2,cy+2)}}
 function arrow(box,t){const cx=box.x+box.w/2,y=box.y-14*dpr-Math.abs(Math.sin(t/220))*14*dpr,s=26*dpr;ctx.fillStyle='#fff';ctx.strokeStyle='#0B0D10';ctx.lineWidth=3*dpr;
  ctx.beginPath();ctx.moveTo(cx,y);ctx.lineTo(cx-s,y-s);ctx.lineTo(cx-s*.4,y-s);ctx.lineTo(cx-s*.4,y-s*2);ctx.lineTo(cx+s*.4,y-s*2);ctx.lineTo(cx+s*.4,y-s);ctx.lineTo(cx+s,y-s);ctx.closePath();ctx.fill();ctx.stroke()}
 function sparkle(x,y,col,n=14){for(let i=0;i<n;i++){const a=Math.random()*7,v=(2+Math.random()*5)*dpr;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3*dpr,life:1,col:i%3?col:'#FFD84D',r:(6+Math.random()*8)*dpr})}}
 function drawFx(){fx=fx.filter(f=>f.life>0);fx.forEach(f=>{f.x+=f.vx;f.y+=f.vy;f.vy+=0.25*dpr;f.life-=0.022;ctx.globalAlpha=Math.max(0,f.life);star(ctx,f.x,f.y,f.r,f.col)});ctx.globalAlpha=1}
 function zones(slots,t){const n=slots.length;slots.forEach((s,i)=>{const x0=i*W/n;if(s.joined)return;
  ctx.fillStyle=s.color.hex+'26';ctx.fillRect(x0,0,W/n,H);ctx.strokeStyle=s.color.hex;ctx.lineWidth=4*dpr;ctx.setLineDash([16*dpr,12*dpr]);ctx.strokeRect(x0+6*dpr,6*dpr,W/n-12*dpr,H-12*dpr);ctx.setLineDash([]);
  const cx=x0+W/n/2,cy=H*0.9;ctx.lineWidth=10*dpr;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-26*dpr,cy-16*dpr);ctx.lineTo(cx+26*dpr,cy+16*dpr);ctx.moveTo(cx+26*dpr,cy-16*dpr);ctx.lineTo(cx-26*dpr,cy+16*dpr);ctx.stroke()})}
 function clear(){ctx.fillStyle='#0B0D10';ctx.fillRect(0,0,W,H)}
 return {init,resize,setMap,toScreen,fromScreen,screenX,drawVideo,drawRoom,drawPerson,suit,tag,badge,arrow,sparkle,drawFx,zones,clear,star,
  get W(){return W},get H(){return H},get dpr(){return dpr},get ctx(){return ctx},scaleOf};
})();
