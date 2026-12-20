function atmosphere(w,scene) {
  const {T,random}=w;
  const fog=document.createElement("canvas");
  fog.width=fog.height=128;
  const ctx=fog.getContext("2d");
  for (let i=0;i<80;i++) {
    const a=random()*6.283,r=random()*38;
    const x=64+r*Math.cos(a),y=64+r*Math.sin(a);
    const grad=ctx.createRadialGradient(x,y,0,x,y,22);
    grad.addColorStop(0,"#ffffff38");
    grad.addColorStop(1,"#ffffff00");
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,128,128);
  }
  function cloud(count,map) {
    const material=new T.MeshBasicMaterial({
      map, blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    });
    const system=new T.InstancedMesh(new T.PlaneGeometry(),material,count);
    system.frustumCulled=false;
    system.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(system);
    return system;
  }
  const steam=cloud(32,new T.CanvasTexture(fog)), sparks=cloud(270,null);
  const transform=new T.Object3D(), color=new T.Color();
  function add(system,i,x,y,z,width,height,angle,hue,intensity) {
    transform.position.set(x,y,z);
    transform.scale.set(width,height,1);
    transform.rotation.z=angle;
    transform.updateMatrix();
    system.setMatrixAt(i,transform.matrix);
    system.setColorAt(i,color.set(hue).multiplyScalar(intensity));
  }
  const dust=Array.from({length:110},()=>[random(),random(),random()]);
  return t=>{
    let n=0;
    for (let i=0;i<32;i++) {
      const age=(i/32+t*.18)%1;
      const x=(i%2?740:-60)+Math.sin(t+i)*40+age*100;
      add(steam,i,x,-565+age*473,-132,150+age*220,160+age*230,t+i,0xc4dafa,.18*(1-age));
    }
    for (const [u,v,r] of dust) {
      const x=-740+2100*u+Math.cos(t+v*9)*43;
      const y=-710+960*((v+t*(r+.3)*.12)%1);
      add(sparks,n++,x,y,r*190-75,1+r*2,2+r*6,.32,stage>=8?0x6edbff:0xff902e,r*1.8);
    }
    for (const p of particles) {
      if (p.msg || n===270) continue;
      add(sparks,n++,p.x,-p.y,82,2,Math.hypot(p.vx,p.vy)*.06+2,
        Math.atan2(p.vx,p.vy),p.life>.27?0xffdf8c:p.color,p.life*7);
    }
    sparks.count=n;
    for (const system of [steam,sparks]) {
      system.instanceMatrix.needsUpdate=true;
      system.instanceColor.needsUpdate=true;
    }
  };
}

async function createRenderer(T, onLoss) {
  // A software WebGPU adapter can coexist with a hardware WebGL context.
  const adapter=await navigator.gpu?.requestAdapter().catch(()=>null);
  const renderer=new T.WebGPURenderer({
    antialias:true,alpha:false,forceWebGL:!adapter || adapter.info?.isFallbackAdapter,
  });
  const markLost=renderer.onDeviceLost.bind(renderer);
  renderer.onDeviceLost=info=>{
    markLost(info);
    onLoss();
  };
  await renderer.init();
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  const surface=$("world");
  surface.attachShadow({mode:"closed"}).append(renderer.domElement);
  renderer.domElement.style.cssText="display:block;width:100%;height:100%";
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,10,6500);
  const distance=1800;
  camera.position.set(340,-285,distance);
  const w=workshop(T);
  scene.environment=w.reflections();
  scene.environmentIntensity=.55;
  const sun=new T.DirectionalLight(0xffebd1,2.3);
  sun.position.set(-320,520,810);
  sun.target.position.set(340,-285,0);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-540,right:540,bottom:-460,top:460,near:100,far:2200});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00035;
  sun.shadow.normalBias=1.5;
  sun.shadow.radius=2;
  const rim=new T.DirectionalLight(0x7bddff,3.5);
  rim.position.set(800,220,-290);
  const key=new T.PointLight(0xff7832,55000,470);
  const goal=new T.PointLight(0x30ffdc,17000,380);
  scene.add(sun,sun.target,rim,key,goal,new T.HemisphereLight(0xc5dcff,0xb14e2f,.68));

  const districts= districts3D(w,scene);
  const cabinet=buildCabinet(w,scene);
  const cast=buildCast(w,scene);
  const effects=atmosphere(w,scene);
  let view;
  const prizePanel=document.querySelector("aside");
  function measure() {
    const rect=canvas.getBoundingClientRect(), prize=$("egg").getBoundingClientRect();
    const units=680/canvas.clientWidth;
    const left=(rect.left+canvas.clientLeft)*units, top=(rect.top+canvas.clientTop)*units;
    const width=surface.clientWidth*units, height=surface.clientHeight*units;
    const cx=width/2-left, cy=top-height/2;
    const eggX=(prize.x+prize.width/2)*units-left, eggY=top-(prize.y+prize.height/2)*units;
    const size=Math.min(prize.width,prize.height)*units/131;
    const panel=prizePanel.getBoundingClientRect();
    prizePanel.style.setProperty("--cut",size*61/units+"px");
    prizePanel.style.setProperty("--ex",prize.x+prize.width/2-panel.x-prizePanel.clientLeft+"px");
    prizePanel.style.setProperty("--ey",prize.y+prize.height/2-panel.y-prizePanel.clientTop+"px");
    view={width,height,cx,cy,eggX,eggY,size};
    camera.fov=2*Math.atan(height/(distance*2))*180/Math.PI;
    camera.setViewOffset(width,height,cx-340,-cy-285,width,height);
    renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,innerWidth<600?2:1)));
    renderer.setSize(surface.clientWidth,surface.clientHeight,false);
  }
  const observer=new ResizeObserver(measure);
  for (const el of [canvas,surface,$("egg")]) observer.observe(el);
  window.addEventListener("resize",measure);
  measure();
  return ()=>{
    const t=calm?0:time;
    const {width,height,cx,cy,eggX,eggY,size}=view;
    districts(Math.floor(stage/4),t,width,height,cx,cy);
    cabinet(t);
    const impact=calm?0:shake;
    camera.position.x=340-Math.sin(t*123)*impact;
    camera.position.y=-285+Math.cos(t*85)*impact;
    rim.color.set([0x7bddff,0xff6232,0x726bff][Math.floor(stage/4)]);
    goal.position.set(gateX(),-45,98);
    goal.intensity=21000+goalFlash*95000;
    const [x,y]=glove(gears[selected]);
    key.position.set(x,-y,128);
    key.intensity=36000+gears[selected].kick*220000+impact*6800;
    gears.forEach((g,i)=>cast.wheels[i](g,...position(g),
      drag?.type==="wind" && drag.g===g?drag:null,Math.sin(t*29)));
    cast.beetle(bug,t);
    cast.egg(eggX,eggY,size,t,Math.max(0,bankFlash-time));
    effects(t);
    renderer.render(scene,camera);
    surface.dataset.backend ||= renderer.backend.isWebGPUBackend?"WebGPU":"WebGL2";
  };
}
