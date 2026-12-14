import {parseTastes,describe} from './parser.js';
import {fuse} from './fusion.js';
import {inviteUrl,designUrl,readHash} from './share.js';

const $=s=>document.querySelector(s);
const IDEAS=['oversize','boxy','ajustada','crop','asimétrico','corsé','capas','volados','mangas anchas','cuello alto','negro','borgoña','pastel','gótico','gótico victoriano','streetwear','minimalista','cyberpunk','satén','cuero','encaje','cadenas','ojales','sigilos','costuras visibles','acid wash','en la espalda'];
let state={a:null,b:null,variant:0}, viewer=null;

function show(id){
  for(const s of ['form-screen','share-screen','result-screen']) $('#'+s).hidden=s!==id;
  scrollTo(0,0);
}
let toastTimer;
function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('on'),2600);
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);toast('Link copiado');}
  catch{prompt('Copia este link:',text);}
}
async function share(text,url){
  if(navigator.share){
    try{await navigator.share({title:'MatchTee 3D',text,url});}catch{/* el usuario canceló */}
  }else copy(url);
}

function form(second){
  document.body.classList.toggle('second',second);
  $('#form').reset(); $('#error').textContent=''; $('#understood').textContent='';
  $('#form-title').textContent=second?'Falta tu parte para revelar el match':'Camisetas en pareja, hechas con sus gustos';
  $('#form-lead').textContent=second?`${state.a.name} ya escribió lo suyo. No vas a ver sus respuestas: escribe lo tuyo y aparecen las dos camisetas.`:'Escribe lo tuyo, envíale el link a tu pareja y vean juntos las dos camisetas en 3D.';
  $('#submit').textContent=second?'Revelar el match':'Crear link para mi pareja';
  if(second) document.querySelector('[name=cut][value='+(state.a.cut==='m'?'f':'m')+']').checked=true;
  show('form-screen');
}

function shareScreen(){
  const url=inviteUrl(state.a);
  const msg=`${state.a.name} empezó un match de camisetas. Falta tu parte:`;
  $('#link').value=url;
  $('#wa-invite').href='https://wa.me/?text='+encodeURIComponent(`${msg} ${url}`);
  $('#copy-invite').onclick=()=>copy(url);
  $('#native-invite').hidden=!navigator.share;
  $('#native-invite').onclick=()=>share(msg,url);
  show('share-screen');
}

async function result(){
  const {a,b}=state;
  document.body.classList.remove('second');
  show('result-screen');
  $('#match-title').textContent=`${a.name} y ${b.name} hacen match`;
  $('#send-result').textContent='Enviar resultado a mi pareja';
  const tabs=[['both','Las dos'],[0,a.name],[1,b.name]];
  $('#views').replaceChildren(...tabs.map(([v,label])=>{
    const el=document.createElement('button');
    el.type='button'; el.textContent=label; el.setAttribute('aria-pressed',v==='both');
    el.onclick=()=>{
      viewer?.setView(v);
      for(const x of $('#views').children) x.setAttribute('aria-pressed',x===el);
    };
    return el;
  }));
  try{
    if(!viewer){
      const {createViewer}=await import('./scene.js');
      viewer=createViewer($('#viewer'));
    }
    viewer.setView('both'); viewer.reset(); $('#flip').textContent='Ver espalda';
    await render();
  }catch(err){
    console.error(err);
    viewer=null;
    $('#viewer').textContent='No se pudo iniciar el 3D. Abre el link en Chrome o Safari con la aceleración gráfica activada.';
    renderSummary(fuse(a,b,state.variant));
  }
}
function renderSummary(design){
  $('#summary').replaceChildren(...design.summary.map(t=>Object.assign(document.createElement('li'),{textContent:t})));
}
async function render(){
  const design=fuse(state.a,state.b,state.variant);
  renderSummary(design);
  const v=state.variant;
  $('#lead').textContent=v&4?`Manda ${state.a.name}`:v&8?`Manda ${state.b.name}`:'Gustos por igual';
  history.replaceState(null,'',designUrl(state.a,state.b,state.variant));
  await viewer?.show(design);
  document.body.dataset.ready='1';
}

// Formulario
for(const word of IDEAS){
  const b=Object.assign(document.createElement('button'),{type:'button',textContent:word});
  b.onclick=()=>{
    const t=$('#tastes'), v=t.value.trim().replace(/,$/,'');
    t.value=v?`${v}, ${word}`:word; t.dispatchEvent(new Event('input'));
  };
  $('.ideas').append(b);
}
$('#tastes').addEventListener('input',e=>{
  const found=describe(parseTastes(e.target.value));
  $('#understood').textContent=found.length?`Entendí: ${found.join(', ')}`:(e.target.value.trim().length>3?'Todavía no reconozco un color, corte o estilo. Prueba con las palabras de arriba.':'');
});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const p={name:$('#name').value.trim(),cut:new FormData(e.target).get('cut'),tastes:$('#tastes').value.trim()};
  if(!p.name||!p.tastes){
    $('#error').textContent=!p.name?'Escribe tu nombre.':'Escribe al menos un gusto.';
    $(!p.name?'#name':'#tastes').focus(); return;
  }
  if(state.a){state.b=p;result();}
  else{state.a=p;shareScreen();}
});

$('#same-device').onclick=()=>form(true);
$('#flip').onclick=()=>{if(viewer) $('#flip').textContent=viewer.flip()>0?'Ver espalda':'Ver frente';};
$('#copy-result').onclick=()=>copy(designUrl(state.a,state.b,state.variant));
$('#send-result').onclick=()=>share(`Mira el match de ${state.a.name} y ${state.b.name}`,designUrl(state.a,state.b,state.variant));
$('#lead').onclick=()=>{
  const v=state.variant, next=v&4?8:v&8?0:4;
  state.variant=(v&3)|next; render();
};
$('#swap').onclick=()=>{state.variant^=1;render();};
$('#invert').onclick=()=>{state.variant^=2;render();};
$('#light').onchange=e=>viewer?.setLight(e.target.value);
$('#power').oninput=e=>viewer?.setIntensity(+e.target.value);
$('#download').onclick=()=>{
  if(!viewer) return;
  viewer.capture(`${state.a.name} y ${state.b.name} en MatchTee 3D`).toBlob(blob=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download='matchtee.png'; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
};
$('#restart').onclick=()=>{history.replaceState(null,'',location.pathname);state={a:null,b:null,variant:0};form(false);};

function route(){
  const data=readHash(location.hash);
  state={a:null,b:null,variant:0};
  if(data?.type==='invite'){state.a=data.a;form(true);}
  else if(data?.type==='design'){Object.assign(state,{a:data.a,b:data.b,variant:data.variant});result();}
  else{form(false); if(data) $('#error').textContent='Ese link está incompleto o dañado. Pide que te lo envíen de nuevo, o empieza un match aquí.';}
}
addEventListener('hashchange',route);
route();
