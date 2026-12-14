// Intérprete de gustos: texto libre o palabras sueltas -> parámetros visuales (MatchTee + TwinThread Lexicon).
export const COLORS = {
  negro:{hex:'#17161a',w:['negro','negra','negros','negras','black','azabache']},
  blanco:{hex:'#f1f0ec',w:['blanco','blanca','blancos','blancas','white']},
  hueso:{hex:'#e9e2d0',w:['hueso','blanco hueso','off white','crema','beige','marfil','arena']},
  gris:{hex:'#8b8b91',w:['gris','grises','plomo','gray','grey']},
  carbon:{hex:'#38383f',name:'gris carbón',w:['carbon','gris carbon','grafito','negro lavado','oscuro','oscura','oscuros']},
  plata:{hex:'#c6cad2',w:['plata','plateado','plateada','silver','cromado','metalico']},
  dorado:{hex:'#c9a24b',w:['dorado','dorada','oro','gold']},
  rojo:{hex:'#c4202f',w:['rojo','roja','rojos','rojas','red']},
  carmesi:{hex:'#8e1228',name:'carmesí',w:['carmesi','escarlata','bermellon','cereza','rojo sangre']},
  borgona:{hex:'#6d1027',name:'borgoña',w:['borgona','vinotinto','vino tinto','rojo vinotinto','vino','bordo','cabernet','burdeos','burgundy']},
  rosa:{hex:'#eeb3c3',name:'rosa pálido',w:['rosa','rosado','rosada','rosados','pink','palo de rosa']},
  fucsia:{hex:'#d92f86',w:['fucsia','magenta','rosa fuerte']},
  lila:{hex:'#bba6e3',w:['lila','lavanda','lilas']},
  morado:{hex:'#5b2e91',w:['morado','morada','purpura','violeta','purple','morado oscuro']},
  azul:{hex:'#2350c4',w:['azul','azules','blue','azul rey']},
  marino:{hex:'#1b2448',name:'azul marino',w:['azul marino','marino','navy','azul oscuro']},
  celeste:{hex:'#a9d3ea',w:['celeste','azul cielo','azul claro','azul bebe']},
  oliva:{hex:'#5d6337',name:'verde oliva',w:['verde oliva','oliva','verde militar','militar']},
  verde:{hex:'#24704f',w:['verde','verdes','esmeralda','green']},
  menta:{hex:'#b5e2cf',w:['menta','verde menta','verde claro']},
  amarillo:{hex:'#efc52f',w:['amarillo','amarilla','mostaza','yellow']},
  naranja:{hex:'#e8662b',w:['naranja','anaranjado','orange','terracota']},
  cafe:{hex:'#6b4632',name:'café',w:['cafe','marron','chocolate','brown','camel']},
};

export const FITS = {
  oversize:{label:'Oversize',w:['oversize','oversized','overzise','ancho','ancha','anchos','anchas','holgado','holgada','holgados','holgadas','suelto','suelta','grande','grandes','baggy','flojo','floja']},
  boxy:{label:'Boxy',w:['boxy','cuadrada','cuadrado']},
  slim:{label:'Ajustado',w:['ajustado','ajustada','ajustados','ajustadas','cenido','cenida','entallado','entallada','slim','pegado','pegada','apretado']},
  regular:{label:'Regular',w:['regular','normal','clasico','clasica','recto','recta']},
};
const CROP_WORDS = ['crop','crop top','croptop','cropped','corta','cortica','ombliguera'];

export const CUTS_EXTRA = {
  asimetrico:{label:'asimétrico',w:['asimetrico','asimetrica','diagonal','irregular']},
  capas:{label:'capas',w:['capas','capa','layering','superpuesto','doble capa']},
  corse_cut:{label:'estructurado',w:['estructurado','estructurada','varillas']},
  volados:{label:'volados',w:['volado','volados','ruffle','ruffles','olanes']},
  drapeado:{label:'drapeado',w:['drapeado','drapeada','fruncido']},
  mangas_anchas:{label:'mangas anchas',w:['mangas anchas','manga ancha','campana','bell sleeve']},
  cuello_alto:{label:'cuello alto',w:['cuello alto','tortuga','turtleneck','mock neck']},
  manga_larga:{label:'manga larga',w:['manga larga','mangas largas','long sleeve']},
  sin_mangas:{label:'sin mangas',w:['sin mangas','sleeveless','tank','esqueleto']},
};

export const STYLES = {
  gotico:{label:'gótico',colors:['negro','carbon','plata','carmesi'],w:['gotico','gotica','gotico streetwear','goth','dark','emo','vampiro','cruz','cruces','tribal','tribales','cadenas','cadena','metal','metalero','satanico','espinas']},
  romantico:{label:'gótico romántico',colors:['negro','borgona','plata'],w:['gotico romantico','gotica romantica','gotico victoriano','gotica victoriana','romantico','romantica','victoriano','victoriana','prerrafaelita','daga','dagas','corazon sagrado','corazones religiosos','rosario','rosarios','lady macbeth','femme fatale','la femme','vampirico','mcqueen','demeulemeester']},
  lirios:{label:'lirios y orquídeas',colors:['negro','borgona','hueso'],w:['lirio','lirios','orquidea','orquideas','azucenas','ophelia','ofelia']},
  catedral:{label:'vitrales',colors:['negro','borgona','dorado'],w:['catedral','catedrales','vitral','vitrales','iglesia','capilla','praga','arquitectura gotica','san vito','vela','velas']},
  cine:{label:'cine de autor',colors:['negro','borgona','hueso'],w:['cine','peliculas','pelicula','letterboxd','wong kar wai','david lynch','lynch','cronenberg','in the mood for love','kore eda','akerman','body horror']},
  musica:{label:'vinilos',colors:['negro','plata','borgona'],w:['vinilo','vinilos','musica','ethel cain','deftones','pj harvey','jeff buckley','nick cave','loathe','playlists','guitarra','gibson','shoegaze','grunge rock']},
  luna:{label:'luna',colors:['negro','plata'],w:['luna','lunar','medialuna','media luna']},
  calaveras:{label:'calaveras',colors:['negro','hueso'],w:['calavera','calaveras','craneo','craneos','skull','skulls','esqueleto','esqueletos']},
  streetwear:{label:'streetwear',colors:['negro','hueso','oliva'],w:['streetwear','urbano','urbana','street','hip hop','hiphop','rap','trap','skate','skater','reggaeton','graffiti','grafiti']},
  minimal:{label:'minimalista',colors:['hueso','negro','gris'],w:['minimalista','minimalistas','minimal','minimalismo','simple','sencillo','sencilla','limpio','elegante','sobrio','discreto','pocos detalles']},
  floral:{label:'flores',colors:['hueso','rosa','verde'],w:['flor','flores','floral','florales','rosas','girasol','girasoles','margaritas','tulipan','tulipanes','botanico','plantas','primavera']},
  soft:{label:'soft pastel',colors:['hueso','rosa','lila'],w:['pastel','pasteles','soft','tierno','tierna','kawaii','coquette','delicado','delicada','corazon','corazones','mono','monos','lindo']},
  y2k:{label:'Y2K',colors:['lila','plata','fucsia'],w:['y2k','dosmiles','2000s','brillos','glitter','estrella','estrellas','futurista']},
  cyberpunk:{label:'cyberpunk',colors:['negro','morado','plata'],w:['cyberpunk','cyber','techwear','circuito','circuitos','neon']},
  vintage:{label:'retro',colors:['hueso','naranja','cafe'],w:['vintage','retro','antiguo','ochentas','noventas','80s','90s','atardecer','playa','surf','verano']},
  nocturno:{label:'estética nocturna',colors:['negro','borgona','plata'],w:['estetica nocturna','nocturna','nocturno','melancolica','melancolico']},
  anime:{label:'anime',colors:['negro','hueso','rojo'],w:['anime','manga','otaku','japones','japonesa','japon','naruto','samurai']},
  naturaleza:{label:'naturaleza',colors:['oliva','hueso','cafe'],w:['naturaleza','montana','montanas','bosque','camping','senderismo','aventura','viajes','viajar']},
  espacio:{label:'espacio',colors:['marino','lila','plata'],w:['espacio','galaxia','planetas','planeta','astronomia','universo','astros','cosmos']},
  deportivo:{label:'deportivo',colors:['marino','blanco','rojo'],w:['deporte','deportes','deportivo','deportiva','futbol','basket','baloncesto','gym','gimnasio','jersey']},
};

export const FABRICS = {
  saten:{label:'satén',w:['saten','satin','seda','silk']},
  algodon_pesado:{label:'algodón pesado',w:['algodon pesado','heavyweight']},
  cuero:{label:'cuero / vinilo',w:['cuero','vinilo','leather','vinyl','latex']},
  terciopelo:{label:'terciopelo',w:['terciopelo','velvet']},
  tul:{label:'tul',w:['tul','tulle']},
};

export const FINISHES = {
  acid:{label:'lavado ácido',w:['acid','acid wash','lavado','desteñido','destenido','tie dye']},
  roto:{label:'desgastado',w:['desgastado','desgastada','roto','rota','rotos','rasgado','distressed','grunge']},
  encaje:{label:'encaje',w:['encaje','encajes','boleros','lenceria','lencero','lencera','lace']},
  transparencias:{label:'transparencias',w:['transparencia','transparencias','transparente','malla','mesh','velo']},
  corse:{label:'corsé',w:['corse','corset','corsets','cordones','lazos']},
  parches:{label:'parches',w:['parche','parches','patch','patches','bordado','bordados']},
  tipografia:{label:'letras grandes',w:['tipografia','letras','letras goticas','frase','frases','texto','lettering']},
  cadenas:{label:'cadenas',w:['cadenas','cadena','chain','chains']},
  ojales:{label:'ojales / arandelas',w:['ojales','ojal','arandelas','arandela','grommets']},
  sigilos:{label:'sigilos / tribales',w:['sigilo','sigilos','estampado tribal','tribal','tribales']},
  costuras_visibles:{label:'costuras visibles',w:['costuras visibles','costuras contrastantes','costuras']},
};

const PLACE_BACK = ['espalda','atras','back'];
const NEGATORS = ['no','sin','odio','nada','ni','tampoco','detesto','evitar','menos'];
const NEVER_FUZZY = new Set(['gusta','gustan','rosario','rosarios','corre','corte','lineas','gustaria','color','colores','estilo','detalle','detalles','tonos','camisa','camiseta','quiero','algo','mucho','poco','sobre','tambien','prefiero','encanta','encantan','cosas','claro','clara','forma','marca','grandes','corto','cortas','negro','manga','mangas']);

export const normalize = s => String(s).toLowerCase().replace(/ñ/g,'n').normalize('NFD').replace(/[̀-ͯ]/g,'');

export function distance(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i,...Array(b.length).fill(0)]);
  for(let j=0;j<=b.length;j++) d[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){
    const c=a[i-1]===b[j-1]?0:1;
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}

const DICT=[];
const add=(type,key,words)=>words.forEach(w=>DICT.push({type,key,w:normalize(w)}));
for(const [k,v] of Object.entries(COLORS)) add('color',k,v.w);
for(const [k,v] of Object.entries(FITS)) add('fit',k,v.w);
for(const [k,v] of Object.entries(CUTS_EXTRA)) add('cutExtra',k,v.w);
for(const [k,v] of Object.entries(STYLES)) add('style',k,v.w);
for(const [k,v] of Object.entries(FABRICS)) add('fabric',k,v.w);
for(const [k,v] of Object.entries(FINISHES)) add('finish',k,v.w);
add('crop','crop',CROP_WORDS);
add('back','back',PLACE_BACK);

function lookup(term,fuzzy){
  const exact=DICT.find(e=>e.w===term);
  if(exact||!fuzzy||term.length<5||NEVER_FUZZY.has(term)) return exact;
  const max=term.length>=9?2:1;
  let best,bd=max+1;
  for(const e of DICT){
    if(e.w.length<4||e.w[0]!==term[0]||Math.abs(e.w.length-term.length)>max) continue;
    const d=distance(term,e.w); if(d<bd){bd=d;best=e;}
  }
  return best;
}

export function parseTastes(text){
  const out={colors:[],styles:[],finishes:[],fabrics:[],cutsExtra:[],customHex:null,fit:null,crop:false,back:false,avoid:[]};
  const hexMatch=String(text||'').match(/#[0-9a-fA-F]{6}\b/);
  if(hexMatch) out.customHex=hexMatch[0].toLowerCase();
  const push=(arr,v)=>{if(!arr.includes(v))arr.push(v);};

  for(const clause of normalize(text).split(/[.;!?\n]|\bpero\b|\baunque\b|\bsino\b/)){
    let neg=false;
    for(const part of clause.split(',')){
      const words=part.match(/[a-z0-9]+/g)||[];
      neg=false;
      for(let i=0;i<words.length;){
        if(NEGATORS.includes(words[i])){neg=true;i++;continue;}
        if(['y','prefiero','quiero','amo','encanta','encantan'].includes(words[i])){neg=false;i++;continue;}
        let hit,len=1;
        for(const n of [3,2,1]){
          if(i+n>words.length) continue;
          hit=lookup(words.slice(i,i+n).join(' '),n===1);
          if(hit){len=n;break;}
        }
        i+=len;
        if(!hit) continue;
        if(neg){push(out.avoid,hit.key);continue;}
        if(hit.type==='color') push(out.colors,hit.key);
        else if(hit.type==='style') push(out.styles,hit.key);
        else if(hit.type==='finish') push(out.finishes,hit.key);
        else if(hit.type==='fabric') push(out.fabrics,hit.key);
        else if(hit.type==='cutExtra') push(out.cutsExtra,hit.key);
        else if(hit.type==='fit') out.fit=out.fit||hit.key;
        else out[hit.type]=true;
      }
    }
  }
  for(const k of ['colors','styles','finishes','fabrics','cutsExtra']) out[k]=out[k].filter(v=>!out.avoid.includes(v));
  return out;
}

export function describe(p){
  return [
    p.fit&&FITS[p.fit].label, p.crop&&'Crop',
    ...(p.cutsExtra||[]).map(c=>CUTS_EXTRA[c]?.label),
    ...(p.customHex?[p.customHex]:[]),
    ...p.colors.map(c=>COLORS[c].name||c),
    ...p.styles.map(s=>STYLES[s].label),
    ...(p.fabrics||[]).map(f=>FABRICS[f]?.label),
    ...p.finishes.map(f=>FINISHES[f].label),
    p.back&&'diseño en la espalda',
  ].filter(Boolean);
}
