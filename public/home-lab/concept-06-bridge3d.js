/* YM-FX Living Trace renderer — Three.js r187, MIT, self-hosted.
   No broker data. Only geometric materials and procedural signal particles.
   Imported lazily when the Connector section approaches the viewport. */
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, TorusGeometry, IcosahedronGeometry, SphereGeometry,
  TubeGeometry, CatmullRomCurve3, Vector3, AmbientLight, PointLight,
  AdditiveBlending, SRGBColorSpace
} from './vendor/three-r187/three.module.js';

export function createEvidenceBridge(mount,{stage=0,visible=false,onFailure=()=>{}}={}){
  if(!mount)throw new Error('Evidence Bridge mount missing');
  const canvas=document.createElement('canvas');
  canvas.className='bridge-webgl';
  canvas.setAttribute('aria-hidden','true');
  canvas.setAttribute('tabindex','-1');
  const graphics=new WebGLRenderer({
    canvas,alpha:true,antialias:true,
    powerPreference:'low-power',preserveDrawingBuffer:false,stencil:false
  });
  graphics.setClearColor(0x000000,0);
  graphics.outputColorSpace=SRGBColorSpace;
  const scene=new Scene();
  const camera=new PerspectiveCamera(38,1,.1,100);
  camera.position.set(0,.45,15.7);
  camera.lookAt(0,0,0);
  scene.add(new AmbientLight(0xbac6dc,1.3));
  const scarlet=new PointLight(0xef2c53,43,12,2);
  scarlet.position.set(0,1,3);
  scene.add(scarlet);
  const fill=new PointLight(0xd7e3f5,22,15,2);
  fill.position.set(-4,3,4);
  scene.add(fill);

  const world=new Group();
  scene.add(world);
  const mat=(color,opacity,blend=undefined)=>new MeshBasicMaterial({
    color,transparent:true,opacity,depthWrite:false,
    ...(blend?{blending:blend}:{})
  });
  const platinum=0xe4eaf5;
  const red=0xff486b;
  const rings=[];
  const cores=[];
  const nodes=[-4.25,0,4.25].map((x,i)=>{
    const node=new Group();
    node.position.set(x,.1,i===1?.5:-.16);
    world.add(node);
    const shell=new Mesh(
      new IcosahedronGeometry(i===1?.87:.56,1),
      new MeshPhysicalMaterial({
        color:i===1?0x41202d:0x293440,
        metalness:.22,roughness:.14,clearcoat:1,clearcoatRoughness:.12,
        transparent:true,opacity:i===1?.72:.58,depthWrite:false
      })
    );
    shell.rotation.set(.2,.18,.08);
    node.add(shell);cores.push(shell);
    const ringMat=mat(i===1?red:platinum,i===1?.86:.3,AdditiveBlending);
    const orbit=new Mesh(
      new TorusGeometry(i===1?1.52:.85,.015,9,110),
      ringMat
    );
    orbit.rotation.set(.26,1.05,.22);
    node.add(orbit);rings.push(orbit);
    const halo=new Mesh(
      new TorusGeometry(i===1?1.82:1.03,.047,8,96),
      mat(i===1?red:platinum,.06,AdditiveBlending)
    );
    halo.rotation.set(.38,.12,.16);
    node.add(halo);
    const axis=new Mesh(
      new TorusGeometry(.58,.008,6,70),
      mat(red,.17,AdditiveBlending)
    );
    axis.rotation.set(1.24,.55,0);
    node.add(axis);
    return node;
  });

  // A visible, restrained dimensional aperture around the local bridge.
  // Two out-of-phase metal-edged rings form a gateway, not a generic planet.
  const aperture=nodes[1];
  const gates=[];
  for(const [radius,thickness,turn] of [[1.32,.025,.25],[1.66,.018,-.45]]){
    const gate=new Mesh(
      new TorusGeometry(radius,thickness,12,128),
      new MeshPhysicalMaterial({
        color:0xa83a55,metalness:.67,roughness:.19,
        clearcoat:1,clearcoatRoughness:.14,
        transparent:true,opacity:.72,depthWrite:false
      })
    );
    gate.rotation.set(.25,turn,.14);
    aperture.add(gate);gates.push(gate);
  }

  // Two connected lanes are deliberate: original broker evidence and the
  // journal context it can be linked to. The return arc illustrates the
  // *possibility* of reconciliation, not a constant live connection.
  const sourceToLocal=new CatmullRomCurve3([
    new Vector3(-4.25,.1,-.16),new Vector3(-3.2,.7,.12),
    new Vector3(-2.2,-.28,.45),new Vector3(-.95,.48,.56),
    new Vector3(0,.1,.4)
  ]);
  const localToJournal=new CatmullRomCurve3([
    new Vector3(0,.1,.4),new Vector3(.95,-.25,.42),
    new Vector3(2.12,.45,.35),new Vector3(3.15,.55,.08),
    new Vector3(4.25,.1,-.16)
  ]);
  const recoveryCurve=new CatmullRomCurve3([
    new Vector3(4.2,-.3,-.15),new Vector3(3,-1.65,-.66),
    new Vector3(0,-1.9,-.75),new Vector3(-3,-1.64,-.66),
    new Vector3(-4.2,-.32,-.15)
  ]);

  const lanes=[];
  for(const [curve,alpha] of [[sourceToLocal,.60],[localToJournal,.60],[recoveryCurve,.18]]){
    const tube=new Mesh(
      new TubeGeometry(curve,84,.019,7,false),
      mat(red,alpha,AdditiveBlending)
    );
    const glow=new Mesh(
      new TubeGeometry(curve,84,.085,7,false),
      mat(red,alpha*.11,AdditiveBlending)
    );
    world.add(tube,glow);lanes.push({tube,glow,curve});
  }

  const platform=new Group();
  platform.position.set(0,-1.55,-.4);
  world.add(platform);
  [1,1.38,1.9,2.7].forEach((r,i)=>{
    const ring=new Mesh(new TorusGeometry(r,.011,8,100),
      mat(red,i===0?.27:.13,AdditiveBlending));
    ring.rotation.x=1.17;
    ring.scale.y=.58;
    platform.add(ring);
  });

  // Procedural particles: small, predictable geometry; no textures, video,
  // fictional account numbers, remote imagery or sensitive records.
  const sparks=[];
  for(let i=0;i<24;i++){
    const m=new Mesh(
      new SphereGeometry(i%4===0?.047:.027,7,6),
      mat(i%4===0?0xff9aac:red,i%4===0?.92:.57,AdditiveBlending)
    );
    world.add(m);
    sparks.push({mesh:m,seed:i/24,channel:i%3});
  }

  // Atmospheric depth points. Fixed positions avoid visually noisy
  // continuously random motion and make screenshots deterministic.
  const distant=[];
  for(let i=0;i<21;i++){
    const x=Math.sin(i*4.19)*6.7;
    const y=Math.cos(i*3.47)*2.5;
    const z=-3.6-(i%5)*.65;
    const m=new Mesh(new SphereGeometry(.012,5,4),
      mat(i%3===0?red:platinum,i%3===0?.13:.085,AdditiveBlending));
    m.position.set(x,y,z);world.add(m);distant.push(m);
  }

  mount.appendChild(canvas);
  let observer=null,raf=0,disposed=false,showing=Boolean(visible),
    active=Math.max(0,Math.min(3,stage)),pointerX=0,pointerY=0,
    time=0,lastFrame=0,focusX=0,sceneScale=1;
  const sizes=()=>{
    if(disposed)return;
    const rect=mount.getBoundingClientRect();
    const w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
    if(w<10||h<10)return;
    graphics.setPixelRatio(Math.min(window.devicePixelRatio||1,w<700?1.2:1.5));
    graphics.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    sceneScale=w<500?.64:w<760?.79:w<1024?.9:1;
    world.scale.setScalar(sceneScale);
    camera.position.z=w<500?13.7:w<760?14.5:15.7;
    graphics.render(scene,camera);
  };
  if('ResizeObserver' in window){
    observer=new ResizeObserver(sizes);
    observer.observe(mount);
  }else window.addEventListener('resize',sizes,{passive:true});
  sizes();

  const updateMaterials=()=>{
    const focus=[0,1,2,1][active];
    gates.forEach((gate,i)=>{gate.material.opacity=active===1?.90:active===3?.68:.44;});
    rings.forEach((ring,i)=>{
      ring.material.opacity=i===focus?.93:.29;
      ring.material.color.setHex(i===focus?red:platinum);
    });
    cores.forEach((mesh,i)=>{
      mesh.material.opacity=i===focus?.85:.49;
      mesh.material.color.setHex(i===focus?0x643042:0x293440);
    });
    lanes[0].tube.material.opacity=active===0||active===1?.83:.21;
    lanes[1].tube.material.opacity=active===2||active===1?.83:.21;
    lanes[2].tube.material.opacity=active===3?.78:.12;
    lanes[2].glow.material.opacity=active===3?.14:.02;
  };
  updateMaterials();

  const frame=(stamp)=>{
    if(disposed||!showing){raf=0;return;}
    const delta=lastFrame?Math.min(.05,(stamp-lastFrame)/1000):.016;
    lastFrame=stamp;
    time+=delta;
    const target=[-.65,0,.65,0][active];
    focusX+=(target-focusX)*Math.min(1,delta*1.6);
    camera.position.x=focusX+pointerX*.18;
    camera.position.y=.45-pointerY*.12;
    camera.lookAt(focusX*.24,0,0);
    nodes.forEach((node,i)=>{
      node.rotation.y=Math.sin(time*.24+i)*.12;
      if(i===1)gates.forEach((gate,n)=>{gate.rotation.z+=delta*(n?-.13:.17);});
      rings[i].rotation.z+=delta*(i===1?.19:.13);
      node.position.y=.1+Math.sin(time*.68+i*1.4)*.043;
    });
    platform.rotation.z+=delta*.025;
    for(const item of sparks){
      const curve=item.channel===0?sourceToLocal:item.channel===1?localToJournal:recoveryCurve;
      const activeLane=active===3?item.channel===2:
        active===2?item.channel===1:
        active===0?item.channel===0:item.channel!==2;
      item.mesh.material.opacity=activeLane?(item.mesh.geometry.parameters.radius>.03?.95:.48):.065;
      const p=curve.getPointAt((item.seed+time*(item.channel===2?.12:.22))%1);
      item.mesh.position.copy(p);
    }
    graphics.render(scene,camera);
    raf=requestAnimationFrame(frame);
  };
  const resume=()=>{
    if(disposed||raf||!showing||document.hidden)return;
    lastFrame=0;raf=requestAnimationFrame(frame);
  };
  const pause=()=>{
    if(raf)cancelAnimationFrame(raf);
    raf=0;lastFrame=0;
  };
  const lost=e=>{e.preventDefault();pause();onFailure('contextlost');};
  canvas.addEventListener('webglcontextlost',lost);
  if(showing)resume();
  return {
    setStage(i){
      if(disposed)return;
      active=Math.max(0,Math.min(3,i));
      updateMaterials();
      if(!showing)graphics.render(scene,camera);
    },
    setVisible(value){
      showing=Boolean(value);
      if(showing)resume();else pause();
    },
    setPointer({x=0,y=0}={}){
      pointerX=Math.max(-1,Math.min(1,x));
      pointerY=Math.max(-1,Math.min(1,y));
    },
    dispose(){
      if(disposed)return;
      disposed=true;pause();
      observer?.disconnect();
      if(!observer)window.removeEventListener('resize',sizes);
      canvas.removeEventListener('webglcontextlost',lost);
      const geometry=new Set(),material=new Set();
      scene.traverse(object=>{
        if(object.geometry)geometry.add(object.geometry);
        if(object.material){
          for(const m of (Array.isArray(object.material)?object.material:[object.material]))material.add(m);
        }
      });
      geometry.forEach(g=>g.dispose());
      material.forEach(m=>m.dispose());
      graphics.dispose();
      graphics.forceContextLoss();
      canvas.remove();
    }
  };
}
