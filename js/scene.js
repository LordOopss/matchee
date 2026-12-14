import * as THREE from 'three';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {buildShirt} from './shirt.js';
import {bodyTexture,sleeveTexture,knitMap,laceAlphaMap,loadFonts} from './textures.js';

const LIGHTS={
  estudio:{sky:'#ffffff',ground:'#8d8a99',key:'#ffffff',rim:'#cfd6ff',bg:'#dedde5'},
  calida:{sky:'#fff0df',ground:'#8a6f62',key:'#ffd7ab',rim:'#ffc2b0',bg:'#e8ddd2'},
  noche:{sky:'#8d97d8',ground:'#15131f',key:'#c3ccff',rim:'#ff6b8b',bg:'#232033'},
};

export function createViewer(container){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.VSMShadowMap;
  container.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(30,1,.1,60);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true; controls.enablePan=false;
  controls.minPolarAngle=.6; controls.maxPolarAngle=1.9;

  const hemi=new THREE.HemisphereLight('#fff','#888',1.5);
  const key=new THREE.DirectionalLight('#fff',1.6);
  key.position.set(1.5,6,2.8); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024); key.shadow.radius=9; key.shadow.blurSamples=20; key.shadow.bias=-.0005;
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});
  const rim=new THREE.DirectionalLight('#fff',1.2); rim.position.set(-3,2,-4);
  const back=new THREE.DirectionalLight('#fff',.7); back.position.set(1,1,-5);
  scene.add(hemi,key,rim,back);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.2}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-1.55; floor.receiveShadow=true;
  scene.add(floor);

  let shirts=[], view='both', facing=1, targetPos=null, intensity=1;
  const setLight=name=>{
    const l=LIGHTS[name];
    hemi.color.set(l.sky);hemi.groundColor.set(l.ground);key.color.set(l.key);rim.color.set(l.rim);
    scene.background=new THREE.Color(l.bg);
  };
  const setIntensity=v=>{intensity=v;hemi.intensity=1.5*v;key.intensity=1.6*v;rim.intensity=1.2*v;back.intensity=.7*v;};
  setLight('estudio');

  // Distancia necesaria para que quepa el contenido según la forma de la pantalla.
  function frame(){
    const box=new THREE.Box3();
    shirts.filter(s=>s.visible).forEach(s=>box.expandByObject(s));
    const size=box.isEmpty()?new THREE.Vector3(4,2.4,.7):box.getSize(new THREE.Vector3());
    const w=size.x*1.08, h=size.y*1.3;
    const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    const dist=Math.max(h/2/tan, w/2/(tan*camera.aspect))+size.z/2;
    controls.minDistance=dist*.45; controls.maxDistance=dist*1.5;
    targetPos=new THREE.Vector3(0,.15,dist*facing);
  }
  function layout(){
    const half=shirts.map(s=>{s.position.x=0;s.visible=true;return new THREE.Box3().setFromObject(s).getSize(new THREE.Vector3()).x/2;});
    shirts.forEach((s,i)=>{
      s.visible=view==='both'||view===i;
      s.position.x=view==='both'?(i?1:-1)*(half[i]+.06):0;
    });
    if(view==='both'&&shirts.length) shirts.forEach(s=>s.position.x+=half[0]-half[1]);
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=container;
    if(!w||!h) return;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); frame();
  }
  new ResizeObserver(resize).observe(container);
  controls.addEventListener('start',()=>targetPos=null);

  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setAnimationLoop(()=>{
    if(targetPos){
      // Gira alrededor de las camisetas en lugar de atravesarlas.
      const a=new THREE.Spherical().setFromVector3(camera.position);
      const b=new THREE.Spherical().setFromVector3(targetPos);
      const k=still?1:.12;
      let d=b.theta-a.theta; d=Math.atan2(Math.sin(d),Math.cos(d));
      a.theta+=d*k; a.phi+=(b.phi-a.phi)*k; a.radius+=(b.radius-a.radius)*k;
      camera.position.setFromSpherical(a);
      if(Math.abs(d)<.002&&Math.abs(b.radius-a.radius)<.01) targetPos=null;
    }
    controls.update(); renderer.render(scene,camera);
  });
  camera.position.set(0,.2,9);

  function dispose(obj){
    obj.traverse(o=>{
      if(!o.isMesh) return;
      o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose();
    });
  }

  let ticket=0;
  async function show(design){
    const mine=++ticket;
    await loadFonts();
    if(mine!==ticket) return;
    shirts.forEach(s=>{scene.remove(s);dispose(s);});
    shirts=design.shirts.map((spec,i)=>{
      const pbr=spec.pbr||'algodon_pesado';
      const pbrOpts=pbr==='saten'?{roughness:.24,metalness:.32,clearcoat:.85,clearcoatRoughness:.16}
        :pbr==='cuero'?{roughness:.34,metalness:.18,clearcoat:.65,clearcoatRoughness:.25}
        :pbr==='terciopelo'?{roughness:.96,metalness:.02,bumpMap:knitMap(),bumpScale:.35}
        :(pbr==='encaje'||pbr==='mesh'||pbr==='tul')?{roughness:.75,metalness:.04,alphaMap:laceAlphaMap(pbr),transparent:true,opacity:.88}
        :{roughness:.92,metalness:0,bumpMap:knitMap(),bumpScale:pbr==='algodon_pesado'?.78:.6};
      const mat=(o)=>new THREE.MeshPhysicalMaterial({...pbrOpts,...o});
      const materials={
        body:mat({side:THREE.FrontSide}),
        sleeve:mat({side:THREE.FrontSide}),
        inside:mat({color:new THREE.Color(spec.base).multiplyScalar(.55),side:THREE.BackSide}),
        rib:mat({color:spec.base}), cuff:mat({color:spec.accent}),
      };
      const holder=buildShirt(spec,materials);
      // La mitad del corazón apunta hacia la otra camiseta.
      materials.body.map=bodyTexture(spec,design.art,i,i===0?-1:1,holder);
      materials.sleeve.map=sleeveTexture(spec,design.art);
      scene.add(holder); return holder;
    });
    layout(); resize();
  }

  return {
    show, setLight, setIntensity,
    setView(v){view=v;layout();frame();},
    flip(){facing*=-1;frame();return facing;},
    reset(){facing=1;frame();},
    // Devuelve un canvas con la vista actual y los nombres.
    capture(caption){
      renderer.render(scene,camera);
      const src=renderer.domElement, out=document.createElement('canvas');
      const band=Math.round(src.width*.085);
      out.width=src.width; out.height=src.height+band;
      const g=out.getContext('2d');
      g.drawImage(src,0,0);
      g.fillStyle='#191726';g.fillRect(0,src.height,out.width,band);
      g.fillStyle='#fff';g.font=`800 ${band*.42}px Display, sans-serif`;g.textAlign='center';g.textBaseline='middle';
      g.fillText(caption,out.width/2,src.height+band/2,out.width*.92);
      return out;
    },
  };
}
