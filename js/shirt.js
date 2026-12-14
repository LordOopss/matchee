// Geometría procedural de la camiseta: torso, mangas, cuello y dobladillos (MatchTee + TwinThread cutsExtra).
import * as THREE from 'three';

const lerp=THREE.MathUtils.lerp, smooth=THREE.MathUtils.smoothstep;
const SEG=160;

export function measures({cut,fit,crop,cutsExtra=[]}){
  const f=cut==='f';
  const m=f
    ?{chest:.66,waist:.56,hip:.65,depth:.31,shoulder:.67,length:2.0,armY:1.3,neck:.29,drop:.25,sleeve:.34,sleeveR:.19,bust:.075}
    :{chest:.78,waist:.74,hip:.74,depth:.33,shoulder:.86,length:2.2,armY:1.38,neck:.29,drop:.15,sleeve:.5,sleeveR:.23,bust:0};
  const k={oversize:{w:1.22,len:1.1,sh:1.2,sl:1.35,sr:1.3,d:1.1,folds:1.5},
           boxy:{w:1.2,len:.92,sh:1.17,sl:1.1,sr:1.25,d:1.08,folds:1},
           slim:{w:.9,len:.98,sh:.95,sl:.92,sr:.86,d:.93,folds:.45},
           regular:{w:1,len:1,sh:1,sl:1,sr:1,d:1,folds:.8}}[fit];
  for(const x of ['chest','waist','hip']) m[x]*=k.w;
  if(fit==='oversize'||fit==='boxy') m.waist=m.hip=m.chest*.99;
  if(cutsExtra.includes('corse_cut')) m.waist*=.84;
  m.shoulder*=k.sh; m.depth*=k.d;
  m.sleeve*=k.sl*(cutsExtra.includes('manga_larga')?2.1:1);
  m.sleeveR*=k.sr;
  m.sleeveEndR=m.sleeveR*(cutsExtra.includes('mangas_anchas')?1.52:1);
  m.folds=k.folds*(cutsExtra.includes('drapeado')?1.55:1);
  m.length*=k.len*(crop?.72:1);
  m.armY=m.length-(f?.68:.78)*(fit==='oversize'?1.1:1);
  m.top=m.length;
  m.tip=m.length-(fit==='oversize'?.24:fit==='boxy'?.2:.15);
  return m;
}

function ring(w,d){
  const N=720, pts=[];
  let total=0,prev;
  const len=[0];
  for(let i=0;i<=N;i++){
    const t=Math.PI-i/N*Math.PI*2, c=Math.cos(t), s=Math.sin(t);
    const p=[w*Math.sign(c)*Math.abs(c)**.8, d*Math.sign(s)*Math.abs(s)**.8];
    if(prev){total+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);len.push(total);}
    pts.push(p);prev=p;
  }
  const out=[];let j=0;
  for(let i=0;i<=SEG;i++){
    const target=total*i/SEG;
    while(j<N-1&&len[j+1]<target) j++;
    const a=(target-len[j])/((len[j+1]-len[j])||1);
    out.push([lerp(pts[j][0],pts[j+1][0],a),lerp(pts[j][1],pts[j+1][1],a)]);
  }
  out.perimeter=total;
  return out;
}

function grid(rows,uvFn){
  const nu=rows[0].length, pos=[], uv=[], idx=[];
  rows.forEach((r,j)=>r.forEach((p,i)=>{pos.push(p.x,p.y,p.z);uv.push(...uvFn(i/(nu-1),j/(rows.length-1),p));}));
  for(let j=0;j<rows.length-1;j++) for(let i=0;i<nu-1;i++){
    const a=j*nu+i,b=a+1,c=a+nu,d=c+1;
    idx.push(a,b,c,b,d,c);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  const n=g.attributes.normal, v=new THREE.Vector3(), w=new THREE.Vector3();
  for(let j=0;j<rows.length;j++){
    const a=j*nu, b=a+nu-1;
    v.fromBufferAttribute(n,a).add(w.fromBufferAttribute(n,b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z);
  }
  return g;
}

function torsoRows(m){
  const rows=[];
  const widthAt=y=>{
    const t=y/m.armY;
    return t<.45?lerp(m.hip,m.waist,smooth(t,0,.45)):lerp(m.waist,m.chest,smooth(t,.45,1));
  };
  const lowY=0;
  for(let j=0;j<=70;j++){
    const y=lerp(lowY,m.armY,j/70), w=widthAt(y);
    rows.push(ring(w,m.depth*(1-.06*Math.sin(Math.PI*y/m.armY))).map(([x,z])=>new THREE.Vector3(x,y,z)));
  }
  const base=ring(m.chest,m.depth);
  for(let j=1;j<=44;j++){
    const t=j/44;
    rows.push(base.map(([x,z])=>{
      const s=Math.min(1,Math.abs(x)/m.chest), side=s**2.2, sx=Math.sign(x);
      const ang=Math.atan2(z/m.depth,x/m.chest);
      const front=Math.sin(ang)>=0;
      const nx=m.neck*Math.cos(ang), nz=m.neck*.72*Math.sin(ang);
      const dip=front?m.drop:.05;
      const ny=m.top-dip*Math.abs(Math.sin(ang))**1.6;
      const P0=new THREE.Vector3(x,m.armY,z), P3=new THREE.Vector3(nx,ny,nz);
      const C1=new THREE.Vector3(lerp(x,sx*m.chest*.97,side), lerp(m.armY,ny,.45), z);
      const C2=new THREE.Vector3(lerp(nx*1.05,sx*m.shoulder*1.1,side), lerp(lerp(m.armY,ny,.82),m.tip+.045,side), lerp(z*.85,z*.5,side));
      return new THREE.CubicBezierCurve3(P0,C1,C2,P3).getPoint(t);
    }));
  }
  return rows;
}

function wrinkle(p,m,seed){
  const y=p.y, x=p.x;
  const hem=Math.exp(-y*3.2)*Math.sin(x*11+seed+Math.sin(y*5))*.022;
  const under=Math.exp(-(((Math.abs(x)-m.chest*.72)/.2)**2+((y-m.armY+.12)/.3)**2))*Math.sin((y+Math.abs(x)*.9)*26+seed)*.022;
  const waist=Math.exp(-(((y-m.armY*.38)/.28)**2))*Math.sin(y*24+x*5+seed*2)*Math.sin(x*4+seed)*.016;
  const drape=Math.sin(x*6.5+y*1.3+seed)*.008*(1-smooth(y,m.armY,m.top));
  return (hem+under+waist+drape)*m.folds;
}

export function buildShirt(spec,materials){
  const extras=spec.cutsExtra||[];
  const m=measures(spec), f=spec.cut==='f', seed=f?2.1:.4;
  const group=new THREE.Group();
  const rows=torsoRows(m);
  for(const r of rows) for(const p of r){
    const h=Math.hypot(p.x,p.z)||1, w=wrinkle(p,m,seed);
    p.x+=p.x/h*w*.6; p.z+=p.z/h*w;
    if(m.bust&&p.z>0) p.z+=m.bust*Math.exp(-(((Math.abs(p.x)-.25)/.2)**2+((p.y-(m.armY-.06))/.2)**2));
    if(extras.includes('asimetrico')&&p.y<m.armY*.45){
      p.y+=(p.x/m.chest)*.13*(1-smooth(p.y,0,m.armY*.45));
    }
  }
  const vTop=m.top;
  const torso=grid(rows,(u,_,p)=>[u,Math.max(0,Math.min(1,p.y/vTop))]);
  const add=(geo,mat)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=true;group.add(o);return o;};
  add(torso,materials.body); add(torso,materials.inside);

  const rib=(pts,r,mat=materials.rib,closed=true)=>{
    const c=new THREE.CatmullRomCurve3(closed?pts.slice(0,-1):pts,closed);
    add(new THREE.TubeGeometry(c,200,r,10,closed),mat);
  };
  rib(rows.at(-1),extras.includes('cuello_alto')?.045:.03);
  rib(rows[0],extras.includes('volados')?.032:.014);

  if(extras.includes('cuello_alto')){
    const neckPts=rows.at(-1).map(p=>p.clone().add(new THREE.Vector3(0,.16,0)));
    const neckGeo=grid([rows.at(-1),neckPts],(u,v)=>[u,v]);
    add(neckGeo,materials.rib);
  }
  if(extras.includes('capas')){
    const layerBot=rows[0].map(p=>new THREE.Vector3(p.x*1.03,p.y-.18,p.z*1.03));
    const layerTop=rows[0].map(p=>new THREE.Vector3(p.x*1.01,p.y+.06,p.z*1.01));
    const layerGeo=grid([layerBot,layerTop],(u,v)=>[u,v]);
    add(layerGeo,materials.cuff);
  }

  for(const side of [-1,1]){
    const angle=THREE.MathUtils.degToRad(spec.fit==='oversize'?54:spec.fit==='slim'?46:50);
    const dir=new THREE.Vector3(side*Math.cos(angle),-Math.sin(angle),0);
    const up=new THREE.Vector3(side*Math.sin(angle),Math.cos(angle),0);
    const fwd=new THREE.Vector3(0,0,1);
    const col=side>0?SEG/2:0;
    let top=70; while(top<rows.length-1&&rows[top][col].y<m.tip-.03) top++;
    const armhole=a=>{
      const h=(Math.cos(a)+1)/2, s=Math.sin(a);
      const off=s*24*Math.max(.12,Math.sin(Math.PI*h)**.6);
      const i=side>0?col-off:(off>=0?off:SEG+off);
      const i0=Math.floor(i), i1=Math.min(SEG,i0+1);
      const j=70+h*(top-70), j0=Math.floor(j), j1=Math.min(rows.length-1,j0+1);
      const at=jj=>rows[jj][i0].clone().lerp(rows[jj][i1],i-i0);
      const p=at(j0).lerp(at(j1),j-j0); p.x*=.985; p.z*=.985; return p;
    };
    if(extras.includes('sin_mangas')){
      const holePts=[];
      for(let i=0;i<=32;i++) holePts.push(armhole(i/32*Math.PI*2));
      rib(holePts,.016,materials.rib,true);
      continue;
    }
    const mid=armhole(Math.PI/2).add(armhole(-Math.PI/2)).multiplyScalar(.5);
    mid.z=0;
    const end=mid.clone().add(new THREE.Vector3(side*.04,0,0)).addScaledVector(dir,m.sleeve+.1);
    const sr=[];
    for(let j=0;j<=28;j++){
      const t=j/28, row=[];
      for(let i=0;i<=64;i++){
        const a=i/64*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
        const p0=armhole(a);
        const p1=end.clone().addScaledVector(up,c*m.sleeveEndR).addScaledVector(fwd,s*m.sleeveEndR*.8);
        const p=p0.lerp(p1,t);
        const crease=Math.sin(t*19+s*2.5+side)*Math.sin(Math.PI*t)*.012*m.folds*(1.2-c*.5);
        p.addScaledVector(fwd,s*crease).addScaledVector(up,c*crease);
        row.push(p);
      }
      sr.push(row);
    }
    const ordered=side>0?sr:sr.map(r=>[...r].reverse());
    const geo=grid(ordered,(u,v)=>[u,v]);
    add(geo,materials.sleeve); add(geo,materials.inside);
    rib(ordered.at(-1),.018,materials.cuff);
  }
  group.position.y=-m.length/2;
  const holder=new THREE.Group(); holder.add(group);
  holder.userData={m,perimeter:ring(m.chest,m.depth).perimeter};
  return holder;
}
