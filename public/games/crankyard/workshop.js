// All dimensions are in playfield units. +z faces the player; y points up.
function workshop(T) {
  const tau = Math.PI * 2;
  let seed = 437;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const group = (parent, x = 0, y = 0, z = 0) => {
    const obj = new T.Group();
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  };

  function texture(data, size) {
    const tex = new T.DataTexture(data, size, size);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.minFilter = T.LinearMipMapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = tex.needsUpdate = true;
    return tex;
  }

  // Height, finish and tarnish come from the same scratches. Leather uses
  // rounded grain instead of the long radial cuts of turned metal.
  function surface(leather) {
    const size = 256, count = size * size;
    const height = new Float32Array(count);
    const normal = new Uint8Array(count * 4);
    const color = new Uint8Array(count * 4);
    const finish = new Uint8Array(count * 4);
    const grooves = Array.from({length: 192}, random);
    const at = (x,y) => ((y+size)%size)*size + (x+size)%size;
    for (let i = 0; i < count; i++) {
      const x = i % size, y = i >> 8;
      const radius = Math.hypot(x - 128, y - 128);
      const ridge = grooves[Math.floor(radius)] - .5;
      height[i] = leather ? random() : ridge * .25 + (random() - .5) * .16;
    }
    for (let i = 0; i < 175; i++) {
      const x = random()*size, y = random()*size, slope = random()*1.2 - .6;
      for (let j=0; j<random()*36; j++)
        height[at(Math.floor(x+j),Math.floor(y+slope*j))] -= .3;
    }
    for (let i=0; i<count; i++) {
      const x=i%size, y=i>>8, h=height[i];
      const v = Math.min(255, 232 + 80*h + 10*random());
      const rough = Math.min(255, 195 + 90*h + 25*random());
      color.set([v,v,v,255], i*4);
      finish.set([rough,rough,rough,255], i*4);
      const n = new T.Vector3(height[at(x-1,y)]-height[at(x+1,y)],
        height[at(x,y-1)]-height[at(x,y+1)], 1).normalize();
      normal.set([128+n.x*126,128+n.y*126,128+n.z*126,255], i*4);
    }
    const map = texture(color,size);
    map.colorSpace = T.SRGBColorSpace;
    const amount = leather ? .54 : .32;
    return {map, normalMap: texture(normal,size), normalScale:new T.Vector2(amount,amount),
      roughnessMap: texture(finish,size)};
  }

  // Warm overhead skylights and cool strip lights reflected in the metal.
  function reflections() {
    const data = new Float32Array(512*256*4);
    for (let y=0; y<256; y++) {
      for (let x=0; x<512; x++) {
        const v = y/256, u=x/512;
        let c = [.045,.07,.12];
        if (v>.53) c = [.29,.4,.62];
        if (v>.72 && (u*6)%1<.84) c = [3.2,2.1,1.5];
        if (Math.abs(v-.45)<.02) c = [1.5,.42,.14];
        if (v>.24 && v<.71 && (u*5)%1<.08) c=[6,7,9];
        if (v>.56 && v<.62 && (u*5)%1>.28) c=[3,2.6,1.9];
        data.set([...c,1], (512*y+x)*4);
      }
    }
    const tex = new T.DataTexture(data,512,256,T.RGBAFormat,T.FloatType);
    tex.mapping = T.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  }

  const machined = surface(false), hide = surface(true);
  const metal = (color, metalness=.88, roughness=.34, maps=machined) =>
    new T.MeshStandardMaterial({color, metalness, roughness, ...maps});
  const lacquer = (color, extra={}) => new T.MeshPhysicalMaterial({
    color, roughness:.29, metalness:.42, clearcoat:.85, clearcoatRoughness:.15,
    ...machined, ...extra,
  });
  const lit = (color, power=1) => new T.MeshBasicMaterial({
    color: new T.Color(color).multiplyScalar(power),
  });
  const brass = metal(0xffb751), gilt = metal(0xffd67b,.85,.24);
  const copper = metal(0xd26332), steel = metal(0xb1bfc9);
  const iron = metal(0x394253,.78,.48), black = metal(0x111421,.58,.54);
  const navy = metal(0x203040,.55,.52), porcelain = lacquer(0xffedce,{metalness:.06});
  const ember = lit(0xff8927,3), pearl = lit(0xffe4ad,3), ice = lit(0x37fff2,2);
  function artwork(name, apply) {
    if (location.protocol === "file:") return;
    new T.TextureLoader().load("/assets/ingame/crankyard/"+name+".webp", map => {
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4;
      apply(map);
    });
  }
  artwork("brass-metal",map=>{
    brass.map=map;
    brass.color.set(0xfff4d3);
    brass.needsUpdate=true;
  });
  const geometry = new Map();
  function cached(key, build) {
    if (!geometry.has(key)) geometry.set(key, build());
    return geometry.get(key);
  }
  function mesh(parent, geo, material, x=0,y=0,z=0) {
    const obj = new T.Mesh(geo,material);
    obj.position.set(x,y,z);
    obj.castShadow = obj.receiveShadow = !material.isMeshBasicMaterial;
    parent.add(obj);
    return obj;
  }
  function box(parent, mat, x,y,z, w,h,d, angle=0) {
    const obj = mesh(parent,cached("box",()=>new T.BoxGeometry()),mat,x,y,z);
    obj.scale.set(w,h,d);
    obj.rotation.z = angle;
    return obj;
  }
  function ball(parent, mat, x,y,z, w,h=w,d=w) {
    const obj = mesh(parent,cached("orb",()=>new T.SphereGeometry(1,24,16)),mat,x,y,z);
    obj.scale.set(w,h,d);
    return obj;
  }
  function disk(parent, mat, x,y,z, r,d, sides=48) {
    const geo = cached("c"+sides,()=>new T.CylinderGeometry(1,1,1,sides).rotateX(Math.PI/2));
    const obj = mesh(parent,geo,mat,x,y,z);
    obj.scale.set(r,r,d);
    return obj;
  }
  function ring(parent, mat, x,y,z, r,t, arc=tau) {
    const geo = cached([r,t,arc].join(),()=>new T.TorusGeometry(r,t,8,Math.max(16,Math.ceil(r*arc/6)),arc));
    return mesh(parent,geo,mat,x,y,z);
  }
  function rod(parent, mat, x,y,u,v,z,w,d=w) {
    return box(parent,mat,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,d,Math.atan2(v-y,u-x));
  }
  function polygon(parent, mat, points, depth, bevel) {
    const shape = new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth, bevelSize:bevel, bevelThickness:bevel, bevelSegments:3,
    });
    geo.computeBoundingSphere();
    const uv = geo.getAttribute("uv");
    for (let i=0; i<uv.count; i++)
      uv.setXY(i,.5+uv.getX(i)/(2*geo.boundingSphere.radius),.5+uv.getY(i)/(2*geo.boundingSphere.radius));
    return mesh(parent,geo,mat);
  }
  function cog(parent, mat, r, count, depth, bevel=1.6) {
    const points = [];
    const module = r / count * 2;
    for (let i=0;i<count;i++) {
      for (const [offset, height] of [[-.34,-1.25],[-.22,-.8],[-.13,.75],[.13,.75],[.22,-.8],[.34,-1.25]]) {
        const a = tau * (i+offset)/count;
        const radius = r+height*module;
        points.push([radius*Math.cos(a),radius*Math.sin(a)]);
      }
    }
    return polygon(parent,mat,points,depth,bevel);
  }
  // Fold repeated bolts, lights and beams into a single draw per material
  // and geometry. Only use on rigid subassemblies.
  function batch(root) {
    const sets = new Map();
    for (const child of root.children) {
      if (!child.isMesh || child.isInstancedMesh) continue;
      const key = child.geometry.id + ":" + child.material.id;
      if (!sets.has(key)) sets.set(key,[]);
      sets.get(key).push(child);
    }
    for (const parts of sets.values()) {
      if (parts.length < 3) continue;
      const first = parts[0];
      const obj = new T.InstancedMesh(first.geometry,first.material,parts.length);
      obj.castShadow = first.castShadow;
      obj.receiveShadow = first.receiveShadow;
      parts.forEach((part,i)=>{
        part.updateMatrix();
        obj.setMatrixAt(i,part.matrix);
        root.remove(part);
      });
      root.add(obj);
    }
  }
  return {T,tau,random,group,reflections,metal,lacquer,lit,hide,artwork,
    brass,gilt,copper,steel,iron,black,navy,porcelain,ember,pearl,ice,
    mesh,box,ball,disk,ring,rod,polygon,cog,batch};
}
