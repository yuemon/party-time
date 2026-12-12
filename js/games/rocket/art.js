/* Rocket Race — drawing (canvas): balloons, pop burst, rockets, the Earth-to-Moon track. Ported from the approved mockups (no storm cloud). */
const RocketArt=(()=>{
function mul(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function starPath(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()}
function balloon(g,x,y,r,col,o={}){g.save();g.translate(x,y);
 g.strokeStyle=o.string||'rgba(255,255,255,.85)';g.lineWidth=Math.max(2,r*.06);g.beginPath();g.moveTo(0,r*1.22);g.quadraticCurveTo(r*.25,r*1.7,0,r*2.1);g.stroke();
 const c1=o.c1||col.hex,c2=o.c2||col.dark;let gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.2);gr.addColorStop(0,o.hi||'#fff');gr.addColorStop(.35,c1);gr.addColorStop(1,c2);
 g.fillStyle=gr;g.beginPath();g.ellipse(0,0,r*.86,r,0,0,7);g.fill();g.strokeStyle='rgba(11,13,16,.55)';g.lineWidth=Math.max(2,r*.05);g.stroke();
 g.fillStyle=c2;g.beginPath();g.moveTo(-r*.12,r*.96);g.lineTo(r*.12,r*.96);g.lineTo(0,r*1.24);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(-r*.32,-r*.42,r*.13,r*.26,-.5,0,7);g.fill();
 if(o.star){g.fillStyle='#FFF6C2';starPath(g,0,r*.02,r*.42);g.fill()}
 g.restore()}
function goldBalloon(g,x,y,r){balloon(g,x,y,r,null,{c1:'#FFD84D',c2:'#B77A00',hi:'#FFFBE0',star:true,string:'#FFE9A0'});
 g.save();sparkle(g,x+r*.95,y-r*.8,r*.3);sparkle(g,x-r*.9,y+r*.3,r*.22);g.restore()}
function sparkle(g,x,y,r){g.save();g.fillStyle='#FFF6C2';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.35:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill();g.restore()}
function burst(g,x,y,r,col,seed=4){const rnd=mul(seed);g.save();g.translate(x,y);
 g.strokeStyle='#fff';g.lineWidth=r*.09;g.globalAlpha=.85;g.beginPath();g.arc(0,0,r*1.15,0,7);g.stroke();g.globalAlpha=1;
 for(let i=0;i<12;i++){const a=i*Math.PI/6+rnd()*.3,d=r*(1.3+rnd()*.9),s=r*(.18+rnd()*.16);
  g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d);g.rotate(a+rnd());g.fillStyle=i%3?col.hex:'#fff';g.beginPath();g.moveTo(0,-s);g.lineTo(s*.7,s*.6);g.lineTo(-s*.7,s*.6);g.closePath();g.fill();g.restore()}
 g.strokeStyle=col.hex;g.lineWidth=r*.08;for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;g.beginPath();g.moveTo(Math.cos(a)*r*2.2,Math.sin(a)*r*2.2);g.lineTo(Math.cos(a)*r*2.6,Math.sin(a)*r*2.6);g.stroke()}
 g.restore()}
function flame(g,x,y,w,h,boost){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#FFF3A0');gr.addColorStop(.5,boost?'#FFD84D':'#FF9A3D');gr.addColorStop(1,'rgba(255,80,40,0)');
 g.fillStyle=gr;g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.6,y+h*.6,x,y+h);g.quadraticCurveTo(x+w*.6,y+h*.6,x+w/2,y);g.closePath();g.fill();
 g.fillStyle='#FFFBE0';g.beginPath();g.moveTo(x-w/4,y);g.quadraticCurveTo(x,y+h*.55,x,y+h*.6);g.quadraticCurveTo(x,y+h*.55,x+w/4,y);g.closePath();g.fill()}
function rocket(g,x,y,s,col,o={}){ // x,y = centre of body; s = height
 const w=s*.42;g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);
 if(o.flame!==false)flame(g,0,s*.42,w*.7,s*(o.boost?1.1:.6)*(o.flameK||1),o.boost);
 // fins
 g.fillStyle=col.dark;g.strokeStyle='#0B0D10';g.lineWidth=Math.max(2,s*.03);
 [[-1],[1]].forEach(([d])=>{g.beginPath();g.moveTo(d*w*.4,-s*.05);g.lineTo(d*w*.95,s*.42);g.lineTo(d*w*.4,s*.42);g.closePath();g.fill();g.stroke()});
 // body
 let gr=g.createLinearGradient(-w/2,0,w/2,0);gr.addColorStop(0,'#B9C3CF');gr.addColorStop(.45,'#F4F7FA');gr.addColorStop(1,'#9AA6B4');
 g.fillStyle=gr;g.beginPath();g.moveTo(-w/2,s*.42);g.lineTo(-w/2,-s*.1);g.quadraticCurveTo(-w*.45,-s*.38,0,-s*.55);g.quadraticCurveTo(w*.45,-s*.38,w/2,-s*.1);g.lineTo(w/2,s*.42);g.closePath();g.fill();g.strokeStyle='#0B0D10';g.lineWidth=Math.max(2,s*.035);g.stroke();
 // nose in player colour
 g.fillStyle=col.hex;g.beginPath();g.moveTo(-w*.47,-s*.14);g.quadraticCurveTo(-w*.45,-s*.38,0,-s*.55);g.quadraticCurveTo(w*.45,-s*.38,w*.47,-s*.14);g.closePath();g.fill();g.stroke();
 // window
 g.fillStyle=col.hex;g.beginPath();g.arc(0,s*.02,w*.27,0,7);g.fill();g.stroke();
 g.fillStyle='#BFE9FF';g.beginPath();g.arc(0,s*.02,w*.18,0,7);g.fill();
 g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(-w*.06,-s*.01,w*.06,0,7);g.fill();
 // band
 g.fillStyle=col.hex;g.fillRect(-w/2,s*.3,w,s*.08);
 g.restore()}
function spaceBg(g,x,y,w,h,seed=9){const rnd=mul(seed);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 let gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#070A1C');gr.addColorStop(.55,'#141A3A');gr.addColorStop(1,'#1D2A55');g.fillStyle=gr;g.fillRect(x,y,w,h);
 for(let i=0;i<Math.round(w*h/1400);i++){const sx=x+rnd()*w,sy=y+rnd()*h,r=rnd()*1.6+.4;g.fillStyle=`rgba(255,255,255,${.35+rnd()*.6})`;g.beginPath();g.arc(sx,sy,r,0,7);g.fill()}
 // planets
 const planet=(px,py,r,c1,c2,ring)=>{let q=g.createRadialGradient(px-r*.3,py-r*.3,r*.1,px,py,r);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.beginPath();g.arc(px,py,r,0,7);g.fill();
  if(ring){g.strokeStyle='rgba(255,220,160,.6)';g.lineWidth=r*.18;g.beginPath();g.ellipse(px,py,r*1.6,r*.45,-.35,0,7);g.stroke()}};
 planet(x+w*.84,y+h*.40,Math.min(w,h)*.055,'#F2A65A','#9A4B1E',true);planet(x+w*.12,y+h*.58,Math.min(w,h)*.04,'#C7A6FF','#5A3A9E');
 g.restore()}
function earth(g,cx,cy,r){g.save();let q=g.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r*1.05);q.addColorStop(0,'#6FC3FF');q.addColorStop(1,'#1D5FB8');
 g.fillStyle=q;g.beginPath();g.arc(cx,cy,r,Math.PI,2*Math.PI);g.lineTo(cx+r,cy+r);g.lineTo(cx-r,cy+r);g.closePath();g.fill();
 g.fillStyle='#4FAE5A';[[-.6,.18,.22],[.1,.1,.3],[.7,.3,.18]].forEach(([a,b,s])=>{g.beginPath();g.ellipse(cx+a*r,cy+b*r,s*r,s*r*.55,.3,0,7);g.fill()});
 g.strokeStyle='rgba(150,220,255,.7)';g.lineWidth=r*.06;g.beginPath();g.arc(cx,cy,r*1.03,Math.PI*1.05,Math.PI*1.95);g.stroke();g.restore()}
function moon(g,cx,cy,r,o={}){g.save();if(o.glow!==false){let gl=g.createRadialGradient(cx,cy,r*.8,cx,cy,r*1.7);gl.addColorStop(0,'rgba(255,250,220,.35)');gl.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=gl;g.beginPath();g.arc(cx,cy,r*1.7,0,7);g.fill()}
 let q=g.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);q.addColorStop(0,'#F6F1DE');q.addColorStop(1,'#B9B29A');g.fillStyle=q;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();
 g.fillStyle='rgba(140,132,110,.45)';[[-.35,-.2,.22],[.3,.25,.16],[.15,-.45,.1],[-.2,.45,.12]].forEach(([a,b,s])=>{g.beginPath();g.arc(cx+a*r,cy+b*r,s*r,0,7);g.fill()});g.restore()}
function track(g,R,lanes,o={}){const {x,y,w,h}=R;g.save();
 if(o.bg)g.drawImage(o.bg,x,y,w,h);else spaceBg(g,x,y,w,h,o.seed||9);
 const top=y+h*.14,bot=y+h*.86,er=Math.min(w*.55,h*.12),mr=Math.min(w*.16,h*.07);
 moon(g,x+w/2,y+h*.075,mr);earth(g,x+w/2,y+h-h*.045,er*1.15);
 const n=lanes.length,lw=w*.92/n,x0=x+w*.04;
 lanes.forEach((L,i)=>{const lx=x0+lw*(i+.5);
  g.strokeStyle=L.col.hex+'66';g.lineWidth=lw*.55;g.setLineDash([]);g.lineCap='butt';g.beginPath();g.moveTo(lx,top+10);g.lineTo(lx,bot);g.stroke();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([8,10]);g.beginPath();g.moveTo(lx,top+10);g.lineTo(lx,bot);g.stroke();g.setLineDash([])});
 lanes.forEach((L,i)=>{const lx=x0+lw*(i+.5),ry=bot-(bot-top)*L.p,s=Math.min(lw*.95,h*.13)*(o.rs||1);
  if(L.trail){const gr=g.createLinearGradient(0,ry,0,bot);gr.addColorStop(0,L.col.hex);gr.addColorStop(1,L.col.hex+'00');g.fillStyle=gr;g.globalAlpha=.55;g.fillRect(lx-s*.12,ry+s*.3,s*.24,Math.max(0,bot-ry-s*.3));g.globalAlpha=1}
  if(L.ghost!=null){const gy=bot-(bot-top)*L.ghost;g.save();g.globalAlpha=.35;rocket(g,lx,gy,s,L.col,{flame:false});g.restore()}
  if(L.stall){g.save();g.globalAlpha=.6;g.fillStyle='#A3ADBB';[[-.5,.55,.22],[.5,.55,.2],[0,.62,.28]].forEach(([a,b,r])=>{g.beginPath();g.arc(lx+a*s,ry+b*s,r*s,0,7);g.fill()});g.restore()}
  rocket(g,lx,ry,s,L.col,{flame:L.stall?false:true,boost:L.boost,flameK:L.moving?1.5:1});
  if(L.badge){g.font="800 "+Math.round(s*.42)+"px 'Barlow Condensed'";const tw=g.measureText(L.badge).width+s*.3,bh=s*.5;let bx=lx-tw/2,by=ry-s*.55-bh-4;if(by<y+h*.14+14){by=ry-bh/2;bx=L.badgeSide==='L'?lx-s*.32-tw-6:lx+s*.32+6}
   g.fillStyle=L.badgeCol||'#C6FF3D';g.strokeStyle='#0B0D10';g.lineWidth=3;rrect(g,bx,by,tw,bh,bh/2);g.fill();g.stroke();g.fillStyle='#0B0D10';g.textAlign='center';g.textBaseline='middle';g.fillText(L.badge,bx+tw/2,by+bh/2+1);g.textAlign='left'}
  // colour chip + name at bottom of lane
  const ch=h*.042,cw=lw*.86;g.fillStyle=L.col.hex;g.strokeStyle='#0B0D10';g.lineWidth=3;rrect(g,lx-cw/2,y+h-ch-12,cw,ch,ch/2);g.fill();g.stroke();
  g.fillStyle=L.col.key==='yellow'?'#0B0D10':'#fff';g.font="800 "+Math.round(ch*.66)+"px 'Barlow Condensed'";g.textAlign='center';g.textBaseline='middle';g.fillText(L.name.toUpperCase(),lx,y+h-ch/2-11);g.textAlign='left'});
 if(o.finishLine!==false){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(x+8,top);g.lineTo(x+w-8,top);g.stroke();g.setLineDash([])}
 g.restore()}
/* home tile: drawn once to an image (bigger art than a tiny icon) */
let tileURL=null;
function tile(){if(!tileURL){try{const c=document.createElement('canvas');c.width=440;c.height=300;const g=c.getContext('2d');
  g.save();g.beginPath();rrect(g,0,0,440,300,36);g.clip();spaceBg(g,0,0,440,300,4);g.restore();
  moon(g,360,62,44);earth(g,90,330,120);
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.setLineDash([10,10]);g.beginPath();g.moveTo(150,250);g.quadraticCurveTo(230,150,330,92);g.stroke();g.setLineDash([]);
  rocket(g,236,150,150,{hex:'#FF4D6D',dark:'#A8153A'},{rot:0.75,boost:true});
  balloon(g,74,92,36,{hex:'#3DA5FF',dark:'#0F4E9E'});goldBalloon(g,394,206,30);sparkle(g,170,52,12);sparkle(g,300,250,9);
  tileURL=c.toDataURL('image/png')}catch(e){tileURL=''}}
 return tileURL?`<img class="rrTile" src="${tileURL}" alt="">`:''}
return {mul,rrect,starPath,balloon,goldBalloon,sparkle,burst,flame,rocket,spaceBg,earth,moon,track,tile};
})();
