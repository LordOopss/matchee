import {parseTastes,describe,COLORS,STYLES,FITS,FINISHES,FABRICS,CUTS_EXTRA} from './parser.js';

const lum=h=>{const n=parseInt(h.slice(1),16);return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255;};
const uniq=a=>[...new Set(a)];
const hash=s=>[...s].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,7);
export const colorName=k=>COLORS[k].name||k;

// variant: 0..3. El bit 1 cambia quién pone el color base; el bit 2 invierte la camiseta de B.
export function fuse(a,b,variant=0){
  const people=[a,b].map(p=>({...p,t:parseTastes(p.tastes)}));
  const avoid=uniq(people.flatMap(p=>p.t.avoid));
  const palette=p=>uniq([...p.t.colors,...p.t.styles.flatMap(s=>STYLES[s].colors)]).filter(c=>!avoid.includes(c));
  const score=p=>p.t.colors.length*3+p.t.styles.length+(p.t.customHex?4:0);
  const lead=(variant&4)?0:(variant&8)?1:null;
  let base=score(people[1])>score(people[0])?1:0;
  if(variant&1) base=1-base;
  if(lead!==null) base=lead;
  const P=people[base], Q=people[1-base];
  const pal=palette(P), qal=palette(Q);
  const baseKey=pal[0]||qal[0]||'negro';
  const baseHex=P.t.customHex||COLORS[baseKey].hex;
  const contrast=k=>Math.abs(lum(COLORS[k].hex)-lum(baseHex));
  const pick=(list,not)=>list.find(k=>!not.includes(k)&&contrast(k)>0.2);
  const fallback=lum(baseHex)<0.5?['hueso','plata','rosa']:['negro','marino','carmesi'];
  const accent=(lead!==null&&pick(pal,[baseKey]))||pick(qal,[baseKey])||pick(pal,[baseKey])||fallback.find(k=>!avoid.includes(k))||fallback[0];
  const accent2=[...qal,...pal,...fallback].find(k=>k!==baseKey&&k!==accent&&contrast(k)>0.15)||accent;

  const [M,N]=lead!==null?[P,Q]:[Q,P];
  let styles=uniq([M.t.styles[0],N.t.styles.find(s=>s!==M.t.styles[0]),...M.t.styles,...N.t.styles].filter(Boolean)).filter(s=>!avoid.includes(s));
  if(!styles.length) styles=['minimal'];
  const finishes=uniq(people.flatMap(p=>p.t.finishes)).filter(f=>!avoid.includes(f));
  const allFabrics=uniq(people.flatMap(p=>p.t.fabrics)).filter(f=>!avoid.includes(f));
  const back=people.some(p=>p.t.back);

  const shirts=people.map((p,i)=>{
    const other=people[1-i];
    const fit=p.t.fit||other.t.fit||'regular';
    const crop=p.t.crop;
    const invert=(variant&2)&&i===1;
    const cutsExtra=uniq([...(p.t.cutsExtra||[]), ...(p.t.finishes.includes('corse')?['corse_cut']:[])]);
    const ownFabrics=p.t.fabrics?.length?p.t.fabrics:allFabrics;
    const pbr=ownFabrics[0]||(p.t.finishes.includes('encaje')?'encaje':p.t.finishes.includes('transparencias')?'mesh':'algodon_pesado');
    const shirtBase=p.t.customHex&&!invert?p.t.customHex:COLORS[invert?accent:baseKey].hex;
    const shirtBaseFinal=(!p.t.customHex&&!invert)?baseHex:shirtBase;
    return {
      name:p.name, cut:p.cut, fit, crop, cutsExtra, pbr, fabrics:ownFabrics,
      fitFrom:p.t.fit?p.name:(other.t.fit?other.name:null),
      base:shirtBaseFinal, accent:COLORS[invert?baseKey:accent].hex,
      accent2:COLORS[accent2].hex,
      detected:describe(p.t)
    };
  });

  const art={
    styles:styles.slice(0,2), finishes, fabrics:allFabrics, back,
    seed:hash(a.name+a.tastes+b.name+b.tastes), names:[a.name,b.name]
  };

  const summary=[];
  if(lead!==null) summary.push(`Manda el gusto de ${P.name}.`);
  summary.push(`Color base ${P.t.customHex?P.t.customHex:colorName(baseKey)}${pal.length?` por ${P.name}`:qal.length?` por ${Q.name}`:' (nadie pidió color)'}, con detalles en ${colorName(accent)}${qal.includes(accent)?` de ${Q.name}`:''}.`);
  const from=people.map(p=>({p,s:p.t.styles.filter(s=>art.styles.includes(s))})).filter(x=>x.s.length);
  const owner=s=>(M.t.styles.includes(s)?M:N).name;
  const [main,second]=art.styles;
  const piece=s=>`${STYLES[s].label} de ${owner(s)}`;
  if(!from.length) summary.push('Como no hubo un estilo claro, quedó un diseño minimalista.');
  else if(!second) summary.push(`Gráficos: ${piece(main)}.`);
  else summary.push(back?`En la espalda, ${piece(main)}. Al frente, ${piece(second)}.`:`Al frente, ${piece(main)}. En la espalda, ${piece(second)}.`);
  for(const s of shirts){
    const extras=s.cutsExtra.length?` (${s.cutsExtra.map(c=>CUTS_EXTRA[c]?.label||c).join(', ')})`:'';
    summary.push(`${s.name}: corte ${s.cut==='m'?'masculino':'femenino'}, ${FITS[s.fit].label.toLowerCase()}${s.crop?' crop':''}${extras}${s.fitFrom&&s.fitFrom!==s.name?` (tomado de ${s.fitFrom})`:''}.`);
  }
  if(allFabrics.length) summary.push(`Telas PBR: ${allFabrics.map(f=>FABRICS[f]?.label||f).join(', ')}.`);
  if(finishes.length) summary.push(`Acabados y detalles: ${finishes.map(f=>FINISHES[f].label).join(', ')}.`);
  if(avoid.length) summary.push('Dejamos por fuera lo que alguno dijo que no quería.');
  for(const s of shirts){
    if(s.detected.length) summary.push(`Detectado de ${s.name}: ${s.detected.join(', ')}.`);
  }
  summary.push('Cada camiseta lleva medio corazón y el nombre de la pareja.');
  return {shirts,art,summary};
}
