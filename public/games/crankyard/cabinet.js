function buildCabinet(w,scene) {
  const {T,tau,group,metal,lit,lacquer,brass,gilt,copper,steel,iron,black,navy,ember,
    pearl,ice,box,ball,disk,ring,rod,polygon,cog,batch} = w;
  const frame=group(scene), rail=group(frame);
  const rose=lacquer(0xed245d), neon=lit(0xff3264,2.4);
  const azure=lacquer(0x267bff);
  const bed=metal(0x172a37,.52,.59);
  w.artwork("enamel-plate",map=>{
    bed.map=map;
    bed.needsUpdate=true;
  });
  const bankLight=lit(0xffb743,1.3);
  const gauges=[], floats=[];
  const screw=(x,y,z)=>{
    disk(rail,black,x,y,z,8,3);
    disk(rail,steel,x,y,z+2,6,5,8);
    box(rail,iron,x,y,z+5,9,2,2,.8);
  };
  box(rail,black,340,-285,-105,748,625,22);
  box(rail,bed,340,-285,-90,696,574,12);
  const print=new T.MeshBasicMaterial({transparent:true,opacity:.29,depthWrite:false});
  w.mesh(frame,new T.PlaneGeometry(696,574),print,340,-285,-79);
  for (let i=0;i<11;i++) {
    const y=-37-i*49;
    box(rail,black,340,y,-83,685,3,2);
    box(rail,iron,340,y-2,-83,685,1,2);
    for (let j=0;j<4;j++) {
      const x=98+j*161;
      disk(rail,steel,x,y-12,-80,2,2,6);
    }
  }
  // Layered flywheels under the drive train.
  for (const [x,y,r] of [[82,180,89],[581,171,97],[470,450,86],[160,445,72]]) {
    const hub=group(frame,x,-y,-80);
    cog(hub,iron,r,24,7);
    disk(hub,black,0,0,8,r-14,5);
    ring(hub,brass,0,0,10,r-19,1);
    for (let i=0;i<5;i++) box(hub,navy,0,0,13,2*r-24,10,6,tau*i/10);
    disk(hub,iron,0,0,14,24,9,10);
    disk(hub,copper,0,0,19,15,8,8);
    batch(hub);
    floats.push(hub);
  }

  for (const side of [-1,1]) {
    const x=340+side*327;
    for (const [offset,width,mat,z] of [[6,46,black,-30],[14,28,copper,-16],[9,12,gilt,-8],[-6,19,iron,-2],[-6,4,bankLight,9]]) {
      box(rail,mat,x+offset*side,-285,z,width,568,19);
    }
    for (let i=0;i<12;i++) {
      const y=-43-i*44;
      disk(rail,black,x+5*side,y,8,7,6);
      ball(rail,i%3===0?pearl:ember,x+5*side,y,13,4);
    }
    if (side===1) for (const y of [-12,-558]) {
      box(rail,black,340,y,-28,684,45,68);
      box(rail,copper,340,y,-3,684,21,27);
      box(rail,brass,340,y,9,684,9,8);
      box(rail,iron,340,y+Math.sign(-285-y)*14,5,641,12,11);
      for (const u of [45,128,552,635]) screw(u,y,15);
    }
    const u=340+side*248;
    rod(rail,black,u,-435,u-side*47,-496,-33,31);
    rod(rail,copper,u,-435,u-side*47,-496,-19,18);
    rod(rail,neon,u,-435,u-side*47,-496,-8,5);
    rod(rail,iron,u-side*47,-496,u-side*90,-496,-21,23);
    rod(rail,neon,u-side*47,-496,u-side*90,-496,-8,5);
    for (const j of [0,1,2,3]) {
      const ax=340+side*(70+29*j);
      box(rail,brass,ax,-535,-8,14,13,4,side*.56);
    }
    const pad=group(scene);
    disk(pad,black,0,0,-16,37,38);
    ring(pad,steel,0,0,6,32,4);
    disk(pad,rose,0,0,9,30,14);
    ring(pad,neon,0,0,17,27,2);
    ball(pad,rose,0,0,15,24,24,8);
    for (const dy of [-3,8])
      for (const s of [-1,1]) rod(pad,pearl,0,dy,s*11,dy-7,24,4);
    gauges.push(pad);
  }
  batch(rail);
  const links=[];
  for (let i=0;i<4;i++) {
    const axle=group(scene);
    disk(axle,black,0,0,-39,53,32);
    ring(axle,steel,0,0,-20,45,5);
    ring(axle,copper,0,0,-18,34,7);
    disk(axle,iron,0,0,-12,23,19,8);
    for (let j=0;j<i;j++) links.push([i,j,box(frame,brass,0,0,-51,1,13,18)]);
    floats.push(axle);
  }
  const bob=bells.map(()=>{
    const pivot=group(scene);
    rod(pivot,brass,0,0,0,-63,-12,8);
    disk(pivot,copper,0,0,0,11,10);
    disk(pivot,steel,0,0,5,6,5,6);
    ball(pivot,gilt,0,-63,0,19);
    ring(pivot,copper,0,-63,0,18,2);
    disk(pivot,black,0,-63,19,8,3);
    ball(pivot,ice,0,-63,20,5);
    return pivot;
  });
  const gate=group(scene);
  box(gate,brass,0,0,4,304,52,22);
  box(gate,black,0,0,17,296,47,14);
  for (const s of [-1,1]) {
    box(gate,ice,0,s*21,26,292,4,5);
    for (let i=0;i<4;i++) {
      const x=s*(73+18*i);
      rod(gate,ice,x-6,-5,x,5,28,3);
      rod(gate,ice,x+6,-5,x,5,28,3);
    }
  }
  batch(gate);

  const bolt=group(scene);
  disk(bolt,gilt,0,0,0,21,10,8);
  disk(bolt,copper,0,0,5,17,5);
  ring(bolt,pearl,0,0,9,17,1);
  polygon(bolt,pearl,[[4,12],[-8,-1],[1,-1],[-4,-12],[8,1],[0,1]],2,.6).position.z=9;
  const pin=group(scene);
  ball(pin,azure,0,0,0,18);
  ring(pin,ice,0,0,8,16,2);
  const fire=group(scene);
  disk(fire,iron,0,0,-8,25,28,12);
  ring(fire,copper,0,0,8,21,3);
  const coal=disk(fire,ember,0,0,7,18,7);
  const track=box(scene,iron,0,-108,-30,1,8,10);

  return (t)=>{
    if (print.map!==scene.background) {
      print.map=scene.background;
      print.needsUpdate=true;
    }
    bed.color.set([0x94d3ff,0xff7872,0x999dff][Math.floor(stage/4)]);
    bankLight.color.set([0xffaf36,0xff5314,0x2ddaff][Math.floor(stage/4)]);
    for (let i=0;i<4;i++) {
      floats[i].rotation.z=(i%2?1:-1)*(t*.09+(calm?0:flywheel*.15));
      const [x,y]=sockets[i];
      floats[4+i].position.set(x,-y,0);
    }
    for (const [i,j,link] of links) {
      const [x,y]=sockets[i], [u,v]=sockets[j], len=Math.hypot(u-x,v-y);
      link.position.set((x+u)/2,-(y+v)/2,-51);
      link.rotation.z=Math.atan2(y-v,u-x);
      link.scale.x=len;
      link.visible=len<175;
    }
    bob.forEach((obj,i)=>{
      const b=bells[i];
      obj.position.set(b.pivot[0],-b.pivot[1],0);
      obj.rotation.z=-b.angle;
    });
    gauges.forEach((obj,i)=>{
      const pad=bumpers[i];
      obj.position.set(pad.x,-pad.y,pad.flash*20);
    });
    gate.position.set(gateX(),-43,0);
    gate.scale.x=gateHalf()/151;
    bolt.visible=!!(token && bug);
    if (token) {
      bolt.position.set(token.x,-token.y,22);
      bolt.rotation.y=Math.sin(t*3)*.66;
    }
    pin.visible=!!level.pin;
    if (level.pin) pin.position.set(pinX(),-108,12);
    track.visible=!!level.travel;
    if (level.travel) {
      track.position.x=level.pin;
      track.scale.x=level.travel*2;
    }
    fire.visible=!!level.fire;
    if (level.fire) {
      fire.position.set(level.fire,-108,16);
      coal.material=hot()?ember:black;
    }
  };
}
