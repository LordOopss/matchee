// Texturas procedurales en Canvas 2D.
import * as THREE from 'three';

const W=2048,H=2048;
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};
export const loadFonts=()=>Promise.all([
  '400 100px Anton','400 100px Gothic','800 100px Display','600 100px Body'
].map(f=>document.fonts.load(f).catch(()=>{})));

function canvas(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function texture(c){
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  return t;
}

// Tela: fibras, lavado ácido y desgaste.
function fabric(g,w,h,color,finishes,r){
  g.fillStyle=color; g.fillRect(0,0,w,h);
  if(finishes.includes('acid')){
    for(let i=0;i<700;i++){
      const x=r()*w,y=r()*h,s=20+r()*130;
      const light=r()>.35;
      const gr=g.createRadialGradient(x,y,0,x,y,s);
      gr.addColorStop(0,light?'rgba(255,255,255,.14)':'rgba(0,0,0,.2)');
      gr.addColorStop(1,light?'rgba(255,255,255,0)':'rgba(0,0,0,0)');
      g.fillStyle=gr; g.fillRect(x-s,y-s,s*2,s*2);
    }
  }
  for(let i=0;i<w*h/160;i++){
    g.fillStyle=r()>.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.08)';
    g.fillRect(r()*w,r()*h,2,3);
  }
}
function distress(g,w,h,r){
  g.lineCap='round';
  for(let i=0;i<260;i++){
    const x=r()*w,y=r()<.6?h-r()*h*.22:r()*h,l=8+r()*50;
    g.strokeStyle=r()>.4?'rgba(230,225,215,.35)':'rgba(0,0,0,.45)';
    g.lineWidth=1+r()*4;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+(r()-.5)*8);g.stroke();
  }
}

const path=(g,fn)=>{g.beginPath();fn();};
function text(g,str,x,y,size,font,color,maxW){
  g.font=`${size}px ${font}`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=color;
  g.fillText(str,x,y,maxW);
}
function arcText(g,str,radius,size,font,color,from=-Math.PI/2){
  g.font=`${size}px ${font}`; g.fillStyle=color; g.textAlign='center'; g.textBaseline='middle';
  const chars=[...str], widths=chars.map(c=>g.measureText(c).width+size*.06);
  const total=widths.reduce((a,b)=>a+b,0)/radius;
  let a=from-total/2;
  chars.forEach((c,i)=>{
    a+=widths[i]/radius/2;
    g.save();g.rotate(a+Math.PI/2);g.fillText(c,0,-radius);g.restore();
    a+=widths[i]/radius/2;
  });
}
function star(g,x,y,R,color,points=4,inner=.22){
  path(g,()=>{for(let i=0;i<points*2;i++){const a=i*Math.PI/points-Math.PI/2,d=i%2?R*inner:R;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}});
  g.closePath();g.fillStyle=color;g.fill();
}
function flower(g,x,y,R,c1,c2,r){
  g.save();g.translate(x,y);g.rotate(r()*6);
  const n=5+(r()*4|0);
  for(let i=0;i<n;i++){g.rotate(Math.PI*2/n);g.fillStyle=c1;path(g,()=>g.ellipse(0,-R*.55,R*.27,R*.52,0,0,7));g.fill();}
  g.fillStyle=c2;path(g,()=>g.arc(0,0,R*.25,0,7));g.fill();g.restore();
}
function leaf(g,x,y,len,a,color){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color;
  path(g,()=>{g.moveTo(0,0);g.quadraticCurveTo(len*.5,-len*.38,len,0);g.quadraticCurveTo(len*.5,len*.38,0,0);});
  g.fill();g.restore();
}

// Cada motivo se dibuja centrado en (0,0) dentro de un cuadro de 600x600.
const MOTIFS={
  gotico(g,c){
    g.strokeStyle=c.accent;g.fillStyle=c.accent;
    // cruz apuntada
    path(g,()=>{const p=[[0,-270],[34,-200],[30,-95],[120,-105],[185,-60],[120,-15],[30,-28],[40,150],[0,270],[-40,150],[-30,-28],[-120,-15],[-185,-60],[-120,-105],[-30,-95],[-34,-200]];p.forEach(q=>g.lineTo(...q));});
    g.closePath();g.fill();
    g.strokeStyle=c.accent2;g.lineWidth=12;
    for(const s of [-1,1]){ // tribales
      g.save();g.scale(s,1);
      for(const [a,b] of [[0,1],[70,.75],[140,.5]]){
        path(g,()=>{g.moveTo(45,a);g.bezierCurveTo(230*b+40,a-20,270*b+30,a-170,190*b+40,a-200);g.bezierCurveTo(230*b,a-90,160*b,a+10,45,a+38);});
        g.fillStyle=c.accent2;g.fill();
      }
      g.restore();
    }
    for(let i=0;i<19;i++){ // cadena
      const t=(i-9)/9,x=t*270,y=190-t*t*190+30;
      g.save();g.translate(x,y);g.rotate(Math.atan(-t*1.4));g.lineWidth=9;g.strokeStyle=c.accent;
      path(g,()=>g.ellipse(0,0,i%2?20:23,i%2?7:14,0,0,7));g.stroke();g.restore();
    }
  },
  romantico(g,c){
    const blade=a=>{g.save();g.rotate(a);g.fillStyle=c.accent;
      path(g,()=>{[[-9,-245],[9,-245],[9,-205],[40,-205],[40,-188],[11,-188],[0,-70],[-11,-188],[-40,-188],[-40,-205],[-9,-205]].forEach(p=>g.lineTo(...p));});g.fill();
      path(g,()=>g.arc(0,-260,17,0,7));g.fill();g.restore();};
    g.save();g.translate(0,25);
    for(const a of [-1.9,-1.27,-.63,0,.63,1.27,1.9]) blade(a);
    path(g,()=>{g.moveTo(0,160);g.bezierCurveTo(-230,20,-150,-175,0,-70);g.bezierCurveTo(150,-175,230,20,0,160);});
    g.fillStyle=c.accent2;g.fill();g.lineWidth=12;g.strokeStyle=c.accent;g.stroke();
    path(g,()=>{g.moveTo(0,-90);g.bezierCurveTo(-60,-140,-20,-165,0,-200);g.bezierCurveTo(10,-160,65,-140,0,-90);});g.fillStyle=c.accent;g.fill();
    g.fillRect(-9,-35,18,115);g.fillRect(-38,-8,76,18);
    g.restore();
  },
  lirios(g,c){
    g.strokeStyle=c.accent;g.lineWidth=8;
    for(const [x,y] of [[-110,-70],[100,-130],[60,90]]){path(g,()=>{g.moveTo(0,285);g.quadraticCurveTo(x*.15,y+170,x,y);});g.stroke();}
    leaf(g,0,280,190,-2.25,c.accent);leaf(g,0,270,170,-.8,c.accent);
    const lily=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
      for(let i=0;i<6;i++){g.rotate(Math.PI/3);leaf(g,0,0,i%2?140:165,0,c.accent);g.strokeStyle=c.accent2;g.lineWidth=5;path(g,()=>{g.moveTo(10,0);g.lineTo(100,0);});g.stroke();}
      g.fillStyle=c.accent2;for(let i=0;i<5;i++){path(g,()=>g.arc(Math.cos(i*1.26)*45,Math.sin(i*1.26)*45,9,0,7));g.fill();}g.restore();};
    lily(-110,-80,1,.3);lily(105,-140,.8,0);
    g.save();g.translate(65,90); // orquídea
    for(const a of [-Math.PI/2,Math.PI/6,Math.PI*5/6]) leaf(g,0,0,95,a,c.accent);
    g.fillStyle=c.accent;for(const s of [-1,1]){path(g,()=>g.ellipse(s*55,-12,58,42,s*-.25,0,7));g.fill();}
    g.fillStyle=c.accent2;path(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-75,35,-30,105,0,68);g.bezierCurveTo(30,105,75,35,0,0);});g.fill();g.restore();
  },
  catedral(g,c){
    g.strokeStyle=c.accent;g.lineWidth=13;g.lineJoin='round';
    path(g,()=>{g.moveTo(-200,285);g.lineTo(-200,-30);g.quadraticCurveTo(-190,-200,0,-285);g.quadraticCurveTo(190,-200,200,-30);g.lineTo(200,285);g.closePath();});g.stroke();
    g.save();g.translate(0,-70);
    for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillStyle=i%2?c.accent:c.accent2;path(g,()=>g.ellipse(0,-72,31,58,0,0,7));g.fill();}
    g.lineWidth=11;for(const R of [35,142]){path(g,()=>g.arc(0,0,R,0,7));g.stroke();}
    g.restore();
    for(const x of [-132,0,132]){path(g,()=>{g.moveTo(x-48,255);g.lineTo(x-48,160);g.quadraticCurveTo(x-42,110,x,90);g.quadraticCurveTo(x+42,110,x+48,160);g.lineTo(x+48,255);g.closePath();});g.stroke();}
  },
  cine(g,c){
    g.rotate(-.1);g.fillStyle=c.accent;g.fillRect(-280,-190,560,380);
    g.fillStyle=c.base;
    for(let x=-262;x<250;x+=58){g.fillRect(x,-172,32,32);g.fillRect(x,140,32,32);}
    g.fillRect(-250,-115,500,230);
    g.fillStyle=c.accent2;
    for(const s of [-1,1]) for(let i=0;i<3;i++){path(g,()=>g.ellipse(s*(232-i*38),0,26,115,0,0,7));g.fill();}
    text(g,'función',0,-28,62,'Gothic, serif',c.accent,240);text(g,'para dos',0,42,62,'Gothic, serif',c.accent,240);
  },
  musica(g,c,a){
    g.fillStyle=c.accent;path(g,()=>g.arc(0,-30,240,0,7));g.fill();
    g.strokeStyle=c.base;g.lineWidth=4;for(let R=110;R<230;R+=20){path(g,()=>g.arc(0,-30,R,0,7));g.stroke();}
    g.fillStyle=c.accent2;path(g,()=>g.arc(0,-30,85,0,7));g.fill();
    g.fillStyle=c.base;path(g,()=>g.arc(0,-30,14,0,7));g.fill();
    text(g,'lado a · lado b',0,262,62,'Gothic, serif',c.accent,520);
  },
  luna(g,c){
    g.fillStyle=c.accent;path(g,()=>{g.arc(0,0,220,.55,Math.PI*2-.55,false);g.bezierCurveTo(10,-90,10,90,188,115);});g.fill();
    for(const [x,y,R] of [[150,-40,55],[215,95,30],[75,30,24]]) star(g,x,y,R,c.accent2);
  },
  calaveras(g,c){
    const skull=(x,y,s,color)=>{
      g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;
      path(g,()=>{g.moveTo(-105,80);g.bezierCurveTo(-215,30,-200,-210,0,-210);g.bezierCurveTo(200,-210,215,30,105,80);g.lineTo(90,160);g.quadraticCurveTo(0,190,-90,160);g.closePath();});
      g.fill();g.fillStyle=c.base;
      for(const k of [-1,1]){path(g,()=>g.ellipse(k*68,-25,48,55,k*.35,0,7));g.fill();}
      path(g,()=>{g.moveTo(0,28);g.lineTo(27,80);g.lineTo(-27,80);});g.fill();
      for(let i=-2;i<=2;i++) g.fillRect(i*32-5,120,10,58);
      g.fillRect(-88,116,176,9);g.restore();
    };
    skull(0,0,1.15,c.accent);star(g,-230,-190,48,c.accent2);star(g,235,150,34,c.accent2);
  },
  streetwear(g,c,a){
    g.fillStyle=c.accent;g.fillRect(-280,-150,560,200);
    text(g,'MATCH',0,-42,196,'Anton, Impact, sans-serif',c.base,520);
    text(g,`${a.names[0]} × ${a.names[1]}`.toUpperCase(),0,108,70,'Anton, Impact, sans-serif',c.accent,560);
    let x=-280;const r=rng(a.seed);
    while(x<40){const w=4+r()*12;g.fillRect(x,175,w,85);x+=w+5+r()*7;}
    text(g,'EDICIÓN DE DOS',170,198,34,'Body, sans-serif',c.accent2,220);
    text(g,'Nº 002',170,242,42,'Anton, sans-serif',c.accent2,220);
  },
  minimal(g,c,a){
    g.strokeStyle=c.accent;g.lineWidth=7;
    path(g,()=>g.arc(-55,-30,110,0,7));g.stroke();
    g.strokeStyle=c.accent2;path(g,()=>g.arc(55,-30,110,0,7));g.stroke();
    text(g,a.names.map(n=>n[0].toUpperCase()).join('  '),0,160,74,'Body, sans-serif',c.accent);
  },
  floral(g,c,a){
    const r=rng(a.seed+3);
    g.strokeStyle=c.accent;g.lineWidth=7;
    for(const s of [-1,0,1]){path(g,()=>{g.moveTo(0,270);g.quadraticCurveTo(s*30,80,s*165,-70-(s?0:90));});g.stroke();}
    for(let i=0;i<14;i++){const y=230-i*18,s=i%2?1:-1;leaf(g,s*i*4,y,70+r()*40,s>0?-.5-r():Math.PI+.5+r(),c.accent2===c.base?c.accent:c.accent2);}
    flower(g,0,-165,120,c.accent,c.accent2,r);flower(g,-170,-60,95,c.accent,c.accent2,r);flower(g,170,-60,95,c.accent,c.accent2,r);
    flower(g,-80,50,55,c.accent2,c.accent,r);flower(g,95,70,48,c.accent2,c.accent,r);
  },
  soft(g,c){
    const heart=(x,y,s,color)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;path(g,()=>{g.moveTo(0,70);g.bezierCurveTo(-130,-10,-80,-120,0,-50);g.bezierCurveTo(80,-120,130,-10,0,70);});g.fill();g.restore();};
    heart(0,0,2.1,c.accent);heart(-205,-160,.6,c.accent2);heart(205,-110,.8,c.accent2);heart(150,200,.45,c.accent);
    star(g,-190,150,55,c.accent2);star(g,130,-220,42,c.accent);
    arcText(g,'contigo es más bonito',250,54,'Body, sans-serif',c.accent,Math.PI/2+Math.PI);
  },
  y2k(g,c){
    star(g,0,0,280,c.accent);star(g,0,0,150,c.accent2,8,.55);star(g,-200,-180,80,c.accent2);star(g,210,170,100,c.accent);
    g.strokeStyle=c.accent;g.lineWidth=8;
    for(const a of [-.45,.45]){path(g,()=>g.ellipse(0,0,270,80,a,0,7));g.stroke();}
  },
  vintage(g,c){
    g.save();path(g,()=>g.arc(0,-20,220,0,7));g.clip();
    for(let i=0;i<12;i++){g.fillStyle=i%2?c.accent2:c.accent;const y=-240+i*44;g.fillRect(-240,y,480,i<6?44:36-(i-6)*4);}
    g.restore();
    text(g,'BUENOS TIEMPOS',0,255,72,'Anton, sans-serif',c.accent,560);
  },
  anime(g,c){
    g.fillStyle=c.accent2;path(g,()=>g.arc(30,-20,205,0,7));g.fill();
    g.strokeStyle=c.accent;g.lineWidth=9;
    for(let y=60;y<230;y+=55) for(let x=-240+(y%2?35:0);x<250;x+=80) for(const R of [38,22]){path(g,()=>g.arc(x,y,R,Math.PI,0));g.stroke();}
    ['相','思','相','愛'].forEach((ch,i)=>text(g,ch,-255,-235+i*84,78,'serif',c.accent));
    star(g,30,-20,100,c.accent,5,.42);
  },
  naturaleza(g,c){
    g.fillStyle=c.accent2;path(g,()=>g.arc(90,-130,85,0,7));g.fill();
    g.fillStyle=c.accent;path(g,()=>{[[-290,150],[-110,-130],[-30,0],[70,-90],[290,150]].forEach(p=>g.lineTo(...p));});g.fill();
    for(let i=-6;i<=6;i++){const x=i*44,h=60+(i*i%5)*14;path(g,()=>{g.moveTo(x-22,215);g.lineTo(x,215-h);g.lineTo(x+22,215);});g.fill();}
    text(g,'RUTA DE DOS',0,265,58,'Anton, sans-serif',c.accent);
  },
  espacio(g,c,a){
    const r=rng(a.seed+9);
    for(let i=0;i<40;i++) star(g,(r()-.5)*580,(r()-.5)*580,5+r()*18,c.accent);
    g.fillStyle=c.accent2;path(g,()=>g.arc(0,0,140,0,7));g.fill();
    g.strokeStyle=c.accent;g.lineWidth=18;path(g,()=>g.ellipse(0,0,250,65,-.35,-.25,Math.PI+.25));g.stroke();
  },
  deportivo(g,c,a){
    const n=String(a.seed%90+10);
    arcText(g,'EQUIPO DE DOS',320,70,'Anton, sans-serif',c.accent);
    g.lineJoin='round';g.lineWidth=28;g.strokeStyle=c.accent2;g.font='360px Anton, Impact';g.textAlign='center';g.textBaseline='middle';
    g.strokeText(n,0,30);g.fillStyle=c.accent;g.fillText(n,0,30);
  },
  cyberpunk(g,c){
    g.strokeStyle=c.accent;g.lineWidth=10;
    path(g,()=>{g.moveTo(0,-230);g.lineTo(230,0);g.lineTo(0,230);g.lineTo(-230,0);g.closePath();});g.stroke();
    g.strokeStyle=c.accent2;g.lineWidth=6;
    for(const y of [-90,0,90]){path(g,()=>{g.moveTo(-260,y);g.lineTo(-90,y);g.moveTo(90,y);g.lineTo(260,y);});g.stroke();}
    text(g,'CYBER // 02',0,0,58,'Anton, sans-serif',c.accent,420);
  },
  nocturno(g,c){
    g.strokeStyle=c.accent;g.lineWidth=8;
    path(g,()=>g.arc(0,-20,190,0,7));g.stroke();
    star(g,0,-20,120,c.accent2,8,.35);
    text(g,'NOCTURNA',0,235,60,'Gothic, serif',c.accent,480);
  },
};

// Medio corazón: en la vista conjunta las dos mitades se completan.
function halfHeart(g,leftHalf,color){
  g.fillStyle=color;const s=leftHalf?-1:1;
  path(g,()=>{g.moveTo(0,80);g.bezierCurveTo(s*150,-10,s*95,-135,0,-58);g.closePath();});g.fill();
}

export function bodyTexture(spec,art,index,side,holder){
  const {m,perimeter}=holder.userData;
  const r=rng(art.seed+index);
  const [c,g]=canvas();
  fabric(g,W,H,spec.base,art.finishes,r);
  const sx=W/perimeter, sy=H/m.top;
  // Dibuja en unidades del mundo para que el estampado no se deforme.
  const at=(u,y,size,draw)=>{
    g.save();g.translate(u*W,H-y*sy);g.scale(sx*size/600,sy*size/600);draw();g.restore();
  };
  const colors={base:spec.base,accent:spec.accent,accent2:spec.accent2};
  const [main,second]=art.styles;
  const span=Math.min(m.chest*1.25,(m.armY)*.7);
  const chestY=m.armY-span*.22;
  const paint=(style,u,y,size)=>at(u,y,size,()=>MOTIFS[style](g,colors,art));
  const bigBack=art.back;
  // Frente (u=.25) y espalda (u=.75).
  if(main==='minimal'){
    paint('minimal',bigBack?.75:.25+.075,bigBack?chestY:m.armY+.02,bigBack?span:.34);
  }else{
    paint(main,bigBack?.75:.25,chestY,span*(bigBack?1.12:1));
  }
  const otherU=bigBack?.25:.75;
  if(second) paint(second,otherU,bigBack?m.armY:chestY+.05,bigBack?.4:span*.85);
  else if(!bigBack) paint('minimal',.75,m.armY+.08,.4);
  const phrase=art.names.join(' & ');
  const gothic=['gotico','calaveras','romantico','catedral','lirios','cine','musica','luna'].some(s=>art.styles.includes(s));
  at(.75,chestY-span*.66,span,()=>text(g,phrase,0,0,gothic?92:72,gothic?'Gothic, serif':'Display, sans-serif',spec.accent,640));
  if(art.finishes.includes('tipografia')) at(.25,chestY-span*.68,span,()=>text(g,'SIEMPRE LOS DOS',0,0,110,'Anton, sans-serif',spec.accent,620));
  // Firma del match: medio corazón con el nombre de la pareja. Las mitades se miran entre sí.
  const signY=Math.max(.17,chestY-span*(art.finishes.includes('tipografia')?.92:.76));
  at(.25+(index===0?.06:-.06),signY,.5,()=>{
    const d=index===0?1:-1;
    g.save();g.translate(d*220,0);g.scale(1.25,1.25);halfHeart(g,index===0,spec.accent);g.restore();
    g.textAlign=index===0?'right':'left';g.textBaseline='middle';g.fillStyle=spec.accent;
    g.font='88px Anton, sans-serif';g.fillText(art.names[1-index].toUpperCase(),d*10,-20,290);
  });
  if(art.finishes.includes('encaje')){
    g.strokeStyle=g.fillStyle=spec.accent;g.lineWidth=5;
    g.fillRect(0,H-105,W,9);
    for(let x=0;x<W;x+=64){path(g,()=>g.arc(x+32,H-96,30,0,Math.PI));g.stroke();path(g,()=>g.arc(x+32,H-82,7,0,7));g.fill();path(g,()=>g.arc(x,H-52,4,0,7));g.fill();}
  }
  if(art.finishes.includes('corse')){
    g.strokeStyle=spec.accent;g.lineWidth=9;
    for(const u of [.095,.405]){
      const x=u*W,gap=28,top=H-m.armY*.72*sy,step=70;
      for(let y=top;y<H-150;y+=step){path(g,()=>{g.moveTo(x-gap,y);g.lineTo(x+gap,y+step);g.moveTo(x+gap,y);g.lineTo(x-gap,y+step);});g.stroke();}
    }
  }
  if(art.finishes.includes('parches')){
    for(const [u,y,label] of [[.08,m.armY*.55,'NOSOTROS'],[.64,m.armY*.35,'2 DE 2']]){
      at(u,y,.3,()=>{g.rotate(u<.5?-.14:.12);g.fillStyle=spec.accent2;g.fillRect(-260,-150,520,300);g.setLineDash([24,18]);g.strokeStyle=spec.base;g.lineWidth=14;g.strokeRect(-232,-122,464,244);text(g,label,0,6,110,'Anton, sans-serif',spec.base,420);});
    }
  }
  if(art.finishes.includes('costuras_visibles')){
    g.save();g.strokeStyle=spec.accent;g.lineWidth=7;g.setLineDash([28,18]);
    g.strokeRect(48,48,W*.45,H-96);g.strokeRect(W*.52,48,W*.45,H-96);g.restore();
  }
  if(art.finishes.includes('ojales')){
    g.save();g.strokeStyle=spec.accent;g.lineWidth=8;
    for(let i=0;i<5;i++){path(g,()=>g.arc(W*.14,H*.32+i*56,16,0,7));g.stroke();}
    g.restore();
  }
  if(art.finishes.includes('sigilos')){
    at(.25,chestY,span*.75,()=>{
      g.strokeStyle=spec.accent2;g.lineWidth=9;
      path(g,()=>{g.moveTo(0,-220);g.lineTo(0,220);g.moveTo(-140,-40);g.lineTo(140,-40);});g.stroke();
      path(g,()=>g.arc(0,-40,95,0,7));g.stroke();
    });
  }
  if(art.finishes.includes('cadenas')&&!art.styles.includes('gotico')){
    at(.25,m.armY+.12,span*.9,()=>{
      g.strokeStyle=spec.accent;g.lineWidth=10;g.setLineDash([18,12]);
      path(g,()=>g.arc(0,-60,220,.2,Math.PI-.2));g.stroke();
    });
  }
  if(art.finishes.includes('roto')) distress(g,W,H,r);
  return texture(c);
}

export function sleeveTexture(spec,art){
  const r=rng(art.seed+77);
  const [c,g]=canvas(1024,512);
  fabric(g,1024,512,spec.base,art.finishes,r);
  g.fillStyle=spec.accent;
  if(art.styles.includes('deportivo')||art.styles.includes('streetwear')){g.fillRect(0,70,1024,22);g.fillRect(0,116,1024,22);}
  else if(art.styles.includes('gotico')||art.styles.includes('romantico')){for(let x=0;x<1024;x+=64) star(g,x+32,110,30,spec.accent);}
  else if(art.styles.includes('floral')){for(let x=0;x<1024;x+=128) flower(g,x+64,100,28,spec.accent,spec.accent2,r);}
  else g.fillRect(0,86,1024,7);
  if(art.finishes.includes('roto')) distress(g,1024,512,r);
  if(art.finishes.includes('transparencias')){
    g.strokeStyle=spec.accent; g.lineWidth=2;
    for(let x=-512;x<1024;x+=24){
      g.beginPath();
      g.moveTo(x,0); g.lineTo(x+512,512);
      g.moveTo(x+512,0); g.lineTo(x,512);
      g.stroke();
    }
  }
  return texture(c);
}

let knit;
export function knitMap(){
  if(knit) return knit;
  const [c,g]=canvas(256,256);
  g.fillStyle='#808080';g.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=4) for(let x=0;x<256;x+=4){
    g.fillStyle='#b0b0b0';g.fillRect(x,y,2,3);g.fillStyle='#606060';g.fillRect(x+2,y+1,1,3);
  }
  knit=new THREE.CanvasTexture(c);knit.wrapS=knit.wrapT=THREE.RepeatWrapping;knit.repeat.set(10,10);
  return knit;
}

export function laceAlphaMap(type='encaje'){
  const [c,g]=canvas(512,512);
  g.fillStyle='#ffffff';g.fillRect(0,0,512,512);
  if(type==='encaje'||type==='tul'){
    g.strokeStyle='#444444';g.lineWidth=3;
    for(let y=16;y<512;y+=32) for(let x=16;x<512;x+=32){path(g,()=>g.arc(x,y,11,0,7));g.stroke();}
  }else{
    g.fillStyle='#52525b';
    for(let y=0;y<512;y+=10) for(let x=0;x<512;x+=10) g.fillRect(x+2,y+2,5,5);
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);
  return t;
}
