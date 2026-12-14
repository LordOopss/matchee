// Estado en el hash de la URL. El hash no se envía al servidor.
const LZ=()=>globalThis.LZString;

const person=p=>{
  if(!Array.isArray(p)||p.length!==3||!p.every(x=>typeof x==='string')) throw new Error('perfil');
  const [name,cut,tastes]=p;
  if(!name.trim()||!tastes.trim()) throw new Error('vacío');
  return {name:name.slice(0,24),cut:cut==='f'?'f':'m',tastes:tastes.slice(0,600)};
};
const pack=p=>[p.name,p.cut,p.tastes];
const url=(key,data)=>`${location.origin}${location.pathname}#${key}=${LZ().compressToEncodedURIComponent(JSON.stringify(data))}`;

export const inviteUrl=a=>url('i',[1,pack(a)]);
export const designUrl=(a,b,variant)=>url('d',[1,pack(a),pack(b),variant]);

export function readHash(hash){
  const m=/^#([id])=(.+)$/.exec(hash);
  if(!m) return hash.length>1?{type:'error'}:null;
  try{
    const d=JSON.parse(LZ().decompressFromEncodedURIComponent(m[2]));
    if(d[0]!==1) throw new Error('versión');
    if(m[1]==='i') return {type:'invite',a:person(d[1])};
    return {type:'design',a:person(d[1]),b:person(d[2]),variant:(d[3]|0)&15};
  }catch{return {type:'error'};}
}
