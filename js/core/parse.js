/* spoken-answer parsing (also exported for tests) */
(function(root){
var PTParse={
 name(text){if(!text)return '';let t=' '+String(text).toLowerCase().replace(/[.,!?]/g,' ')+' ';
  t=t.replace(/\b(hi|hello|hey|um+|uh+|er|so|okay|ok|well)\b/g,' ').replace(/.*\b(my name is|my name's|name is|i am|i'm|im|it's|its|it is|call me|this is|they call me)\b/,' ');
  const w=t.trim().split(/\s+/).filter(x=>/^[\p{L}'-]+$/u.test(x)&&!/^(and|the|a|is|it|name|please)$/.test(x)).slice(0,2);
  let n=w.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ');if(n.length>12)n=n.slice(0,12).trim();return n},
 level(text){if(!text)return null;const t=String(text).toLowerCase();
  if(/\b(hard|harder|hardest|rocket|difficult|heart|hart)\b/.test(t))return 'hard';
  if(/\b(medium|middle|rabbit|bunny|normal|medium's|meeting|median|mid)\b/.test(t))return 'medium';
  if(/\b(easy|easiest|turtle|e z|eazy|easier|easy peasy)\b/.test(t))return 'easy';return null}
};
if(typeof module!=='undefined'&&module.exports)module.exports=PTParse;else root.PTParse=PTParse;
})(typeof window!=='undefined'?window:this);
