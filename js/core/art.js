/* Party Time — drawings: Buddy (from the Buddy app), move pictures, level icons, hero figures. All inline SVG. */
const PTArt=(()=>{
 const N={head:[100,52],neck:[100,86],ls:[72,94],rs:[128,94],le:[58,128],re:[142,128],lw:[50,165],rw:[150,165],lh:[88,160],rh:[112,160],lk:[86,212],rk:[114,212],la:[84,262],ra:[116,262]};
 const P=Object.assign;
 const POSES={
  neutral:N,
  wave:P({},N,{re:[150,70],rw:[166,36]}),
  cheer:P({},N,{le:[60,60],re:[140,60],lw:[44,26],rw:[156,26]}),
  handsUp:P({},N,{le:[64,58],re:[136,58],lw:[58,18],rw:[142,18]}),
  handsOnHead:P({},N,{le:[42,68],re:[158,68],lw:[78,24],rw:[122,24]}),
  airplane:P({},N,{le:[34,96],re:[166,96],lw:[-4,98],rw:[204,98]}),
  star:P({},N,{le:[46,62],re:[154,62],lw:[20,28],rw:[180,28],lh:[90,160],rh:[110,160],lk:[66,212],rk:[134,212],la:[48,262],ra:[152,262]}),
  squat:{head:[100,96],neck:[100,130],ls:[72,138],rs:[128,138],le:[66,166],re:[134,166],lw:[82,178],rw:[118,178],lh:[86,200],rh:[114,200],lk:[54,214],rk:[146,214],la:[70,262],ra:[130,262]},
  oneLeg:P({},N,{le:[46,116],re:[154,116],lw:[26,136],rw:[174,136],rk:[142,188],ra:[120,228]}),
  touchToes:{side:true,head:[176,224],neck:[160,196],ls:[156,196],rs:[160,198],le:[140,228],re:[146,230],lw:[120,256],rw:[128,256],lh:[98,160],rh:[104,160],lk:[96,212],rk:[106,212],la:[94,262],ra:[106,262]},
  freeze:P({},N,{le:[52,122],re:[148,122],lw:[42,158],rw:[158,158]})
 };
 const seg=(a,b)=>`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
 function bones(p){const hip=[(p.lh[0]+p.rh[0])/2,(p.lh[1]+p.rh[1])/2],sh=[(p.ls[0]+p.rs[0])/2,(p.ls[1]+p.rs[1])/2];
  return {limbs:[seg(p.ls,p.le)+seg(p.le,p.lw),seg(p.rs,p.re)+seg(p.re,p.rw),seg(p.lh,p.lk)+seg(p.lk,p.la),seg(p.rh,p.rk)+seg(p.rk,p.ra)],
   torso:seg(p.ls,p.rs)+seg(sh,hip)+seg(p.lh,p.rh)+(p.side?'':seg(p.neck,sh))}}
 // Buddy, neon-green stick pal with a cyan headband
 function buddy(pose='neutral',o={}){const p=POSES[pose]||N,F='#B5F032',O='#3E5A0A',b=bones(p),[hx,hy]=p.head;
  const stk=d=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${F}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cape=o.cape?`<path d="M${p.ls[0]} ${p.ls[1]}L${p.rs[0]} ${p.rs[1]}L${p.rs[0]+16} ${p.lh[1]+60}Q100 ${p.lh[1]+74} ${p.ls[0]-16} ${p.lh[1]+60}Z" fill="${o.cape}" stroke="#1d0b3a" stroke-width="3.5" stroke-linejoin="round" opacity=".95"/>`:'';
  const mouth=o.talk?`<ellipse cx="${hx}" cy="${hy+26}" rx="9" ry="7" fill="#1B2A06"/>`:`<path d="M${hx-14} ${hy+21}Q${hx} ${hy+40} ${hx+14} ${hy+21}Z" fill="#1B2A06"/>`;
  const ice=pose==='freeze'?`<g opacity=".85">${snow(178,40,22)}${snow(22,200,14)}</g>`:'';
  return `<svg viewBox="-34 -6 268 290" class="buddy ${o.cls||''}" aria-hidden="true">${cape}
  ${b.limbs.slice(2).map(stk).join('')}<ellipse cx="${p.la[0]-4}" cy="${p.la[1]+6}" rx="15" ry="7.5" fill="${F}" stroke="${O}" stroke-width="3.5"/><ellipse cx="${p.ra[0]+4}" cy="${p.ra[1]+6}" rx="15" ry="7.5" fill="${F}" stroke="${O}" stroke-width="3.5"/>
  ${stk(b.torso)}${b.limbs.slice(0,2).map(stk).join('')}
  <circle cx="${p.lw[0]}" cy="${p.lw[1]}" r="8.5" fill="${F}" stroke="${O}" stroke-width="3.5"/><circle cx="${p.rw[0]}" cy="${p.rw[1]}" r="8.5" fill="${F}" stroke="${O}" stroke-width="3.5"/>
  <g transform="translate(${hx-100} ${hy-52})">
   <path d="M90 24L94 8L101 21L108 6L111 24" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 24L94 8L101 21L108 6L111 24" fill="none" stroke="${F}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
   <circle cx="100" cy="52" r="32" fill="${F}" stroke="${O}" stroke-width="4.5"/>
   <path d="M70 44Q100 28 130 44L128 54Q100 40 72 54Z" fill="#4DE3FF" stroke="#136E82" stroke-width="2.5" stroke-linejoin="round"/><path d="M128 46L152 38L148 52Z" fill="#4DE3FF" stroke="#136E82" stroke-width="2.5" stroke-linejoin="round"/>
   <ellipse cx="87" cy="62" rx="6" ry="7.5" fill="#fff" stroke="#1B2A06" stroke-width="2"/><circle cx="88.5" cy="63.5" r="3.4" fill="#1B2A06"/>
   <ellipse cx="113" cy="62" rx="6" ry="7.5" fill="#fff" stroke="#1B2A06" stroke-width="2"/><circle cx="111.5" cy="63.5" r="3.4" fill="#1B2A06"/></g>
  ${mouth}${ice}</svg>`}
 function snow(x,y,r){return `<g transform="translate(${x} ${y})" stroke="#BFF3FF" stroke-width="${r/4}" stroke-linecap="round" fill="none"><path d="M0 ${-r}V${r}M${-r*.87} ${-r/2}L${r*.87} ${r/2}M${-r*.87} ${r/2}L${r*.87} ${-r/2}"/></g>`}
 // big, bold move picture (a plain silhouette so it reads from across the room)
 function move(m,col='#C6FF3D'){const p=POSES[m]||N,b=bones(p),s=d=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
  const floor=`<path d="M-10 276H210" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity=".45"/>`;
  const extra=m==='freeze'?snow(176,40,26)+snow(24,52,16):m==='star'?`<path d="M14 250l10 0M186 250l-10 0M30 236l6 6M170 236l-6 6" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity=".6"/>`:'';
  return `<svg viewBox="-34 -6 268 290" class="mv" aria-hidden="true">${floor}${b.limbs.map(s).join('')}${s(b.torso)}<circle cx="${p.head[0]}" cy="${p.head[1]}" r="28" fill="${col}"/>
   ${[p.lw,p.rw].map(w=>`<circle cx="${w[0]}" cy="${w[1]}" r="11" fill="${col}"/>`).join('')}${extra}</svg>`}
 const LEVEL={
  easy:`<svg viewBox="0 0 100 100"><ellipse cx="46" cy="58" rx="32" ry="22" fill="#5DBB63" stroke="#1F5A26" stroke-width="5"/><path d="M30 50Q46 36 62 50M46 38V78M22 60H70" stroke="#1F5A26" stroke-width="4" fill="none"/><circle cx="84" cy="50" r="11" fill="#8FD694" stroke="#1F5A26" stroke-width="5"/><circle cx="87" cy="48" r="2.5" fill="#0B0D10"/><rect x="22" y="74" width="14" height="12" rx="5" fill="#8FD694" stroke="#1F5A26" stroke-width="4"/><rect x="54" y="74" width="14" height="12" rx="5" fill="#8FD694" stroke="#1F5A26" stroke-width="4"/></svg>`,
  medium:`<svg viewBox="0 0 100 100"><ellipse cx="40" cy="24" rx="8" ry="20" fill="#F2F2F2" stroke="#6B6B76" stroke-width="4"/><ellipse cx="58" cy="24" rx="8" ry="20" fill="#F2F2F2" stroke="#6B6B76" stroke-width="4"/><circle cx="49" cy="56" r="26" fill="#F2F2F2" stroke="#6B6B76" stroke-width="4"/><circle cx="40" cy="52" r="3.5" fill="#0B0D10"/><circle cx="58" cy="52" r="3.5" fill="#0B0D10"/><ellipse cx="49" cy="63" rx="5" ry="3.5" fill="#FF8FB0"/><path d="M82 66L72 78H82L74 92" stroke="#FFD84D" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>`,
  hard:`<svg viewBox="0 0 100 100"><path d="M50 6Q72 28 66 64H34Q28 28 50 6Z" fill="#F2F2F2" stroke="#6B6B76" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="36" r="9" fill="#4DE3FF" stroke="#136E82" stroke-width="4"/><path d="M34 48L20 68L34 64M66 48L80 68L66 64" fill="#FF4D6D" stroke="#6E0F26" stroke-width="4" stroke-linejoin="round"/><path d="M42 66Q50 92 58 66Z" fill="#FFB13D" stroke="#9A5400" stroke-width="3"/></svg>`};
 const ICON={
  star:(f='#FFD84D')=>`<svg viewBox="0 0 100 100"><path d="M50 4L61 36L95 37L68 57L78 90L50 70L22 90L32 57L5 37L39 36Z" fill="${f}" stroke="#8A6400" stroke-width="5" stroke-linejoin="round"/></svg>`,
  hand:`<svg viewBox="0 0 100 100"><path d="M30 52V22a7 7 0 0 1 14 0v22V14a7 7 0 0 1 14 0v30V18a7 7 0 0 1 14 0v30V30a7 7 0 0 1 14 0v34c0 18-12 30-28 30S30 84 26 70L16 54a7 7 0 0 1 12-7z" fill="#FFD9B8" stroke="#0B0D10" stroke-width="5" stroke-linejoin="round"/></svg>`,
  mic:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`,
  sound:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>`,
  mute:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`,
  play:`<svg viewBox="0 0 100 100"><path d="M30 16L84 50L30 84Z" fill="currentColor" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/></svg>`,
  back:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
  home:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7M5 10v10h14V10"/></svg>`,
  bug:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="7" y="7" width="10" height="13" rx="5"/><path d="M12 7V4M9 4l1 3M15 4l-1 3M3 12h4M17 12h4M4 18l3-2M20 18l-3-2M4 6l3 3M20 6l-3 3"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`};
 // simple hero figure for the podium (a Buddy-style silhouette in the player's colour, with a cape)
 function hero(col,pose='cheer'){const p=POSES[pose],b=bones(p),s=d=>`<path d="${d}" fill="none" stroke="${col.hex}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="-34 -6 268 290" class="hero"><path d="M${p.ls[0]} ${p.ls[1]}L${p.rs[0]} ${p.rs[1]}L${p.rs[0]+20} 228Q100 244 ${p.ls[0]-20} 228Z" fill="${col.dark}" opacity=".9"/>
   ${b.limbs.map(s).join('')}${s(b.torso)}<circle cx="${p.head[0]}" cy="${p.head[1]}" r="30" fill="${col.hex}"/>
   <circle cx="100" cy="122" r="15" fill="#fff"/><path d="M100 110l3.5 7.5 8 .5-6 5 2 8-7.5-4.5-7.5 4.5 2-8-6-5 8-.5z" fill="${col.hex}"/>
   <circle cx="90" cy="50" r="4.5" fill="#0B0D10"/><circle cx="110" cy="50" r="4.5" fill="#0B0D10"/><path d="M88 62Q100 74 112 62" fill="none" stroke="#0B0D10" stroke-width="4" stroke-linecap="round"/></svg>`}
 return {buddy,move,LEVEL,ICON,hero,POSES};
})();
