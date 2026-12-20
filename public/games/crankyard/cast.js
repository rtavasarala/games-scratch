function buildCast(w, scene) {
  const {T,tau,group,metal,lacquer,lit,hide,brass,gilt,copper,steel,iron,black,
    porcelain,pearl,ice,mesh,box,ball,disk,ring,rod,polygon,cog,batch} = w;
  const leather = metal(0xd81f34,.06,.52,hide);
  const piping = metal(0x710f21,.15,.36,hide);
  const glass = lacquer(0x0d1022,{roughness:.14});
  const blush = lacquer(0xff4263);
  const emerald = lacquer(0x18d7a6,{iridescence:.6});
  const enamel = [blush,lacquer(0xffa91b),emerald];
  const jewel = new T.OctahedronGeometry(1,1);
  const accents = [0xff2d54,0xffba20,0x32fff1].map(c=>lit(c,1.6));

  function glove(arm,r) {
    const hand = group(arm,r+29,0,34);
    disk(hand,steel,-29,0,0,10,35).rotation.y=Math.PI/2;
    for (let i=0;i<6;i++) ring(hand,brass,-50+i*6,0,0,11,2.5).rotation.y=Math.PI/2;
    disk(hand,piping,-16,0,0,18,18).rotation.y=Math.PI/2;
    for (const x of [-24,-10]) ring(hand,gilt,x,0,0,17,2).rotation.y=Math.PI/2;
    ball(hand,leather,6,3,1,22,24,21);
    ball(hand,piping,-5,-13,13,18,12,11).rotation.z=.45;
    ball(hand,leather,-5,-13,15,17,11,11).rotation.z=.45;
    ring(hand,piping,7,2,0,21,1).rotation.y=Math.PI/2;
    for (let i=-4;i<=4;i++) {
      const a=i*.23;
      box(hand,porcelain,10,2+21*Math.sin(a),20*Math.cos(a),1.3,2.3,1).rotation.x=-a;
    }
    batch(hand);
    return hand;
  }

  function makeGear(i,g) {
    const r=g.r, paint=enamel[i];
    const root=group(scene), wheel=group(root,0,0,-27), face=group(root);
    const arm=group(root), hand=glove(arm,r);
    cog(wheel,brass,r,g.teeth,14);
    cog(wheel,paint,r-2,g.teeth,14).position.z=13;
    disk(wheel,copper,0,0,26,r-10,5);
    ring(wheel,gilt,0,0,29,r-12,2);
    ring(wheel,paint,0,0,30,r-17,5);
    for (let j=0; j<g.teeth; j++) {
      const a=j*tau/g.teeth, x=(r-17)*Math.cos(a), y=(r-17)*Math.sin(a);
      disk(wheel,black,x,y,35,3.4,1);
      disk(wheel,gilt,x,y,36,2.6,2,6);
      box(wheel,iron,x,y,37.2,3,.9,.6,a);
    }
    ring(face,black,0,0,6,r-23,4);
    ring(face,steel,0,0,10,r-24,1.4);
    ball(face,glass,0,0,5,r-25,r-25,11);
    const gaze=[];
    for (const side of [-1,1]) {
      const x=side*r*.228, y=r*.105;
      ball(face,brass,x,y,15,r*.219,r*.245,9);
      ball(face,porcelain,x,y,19,r*.19,r*.216,10);
      const pupil=group(face,x,y,27);
      ball(pupil,glass,0,0,0,r*.102,r*.123,5);
      ball(pupil,pearl,2,3,5,2.4);
      gaze.push(pupil);
      if (i!==1) rod(face,black,x-10,y+r*.27-3*side,x+10,y+r*.27+3*side,20,5);
    }
    const grin = group(face,0,-r*.18,18);
    grin.scale.setScalar(r/90);
    ball(grin,black,0,-3,0,21,13,3);
    ring(grin,accents[i],0,4,2,19,2.4,2.55).rotation.z=Math.PI+.295;
    ball(grin,blush,1,-10,3,10,4,1.4);
    box(grin,porcelain,-4,1,4,9,8,2);
    if (i===2) box(grin,porcelain,6,1,4,8,8,2);
    const stem=group(root,0,-r-13,40);
    rod(stem,brass,0,0,0,25,0,10);
    disk(stem,copper,0,17,0,8,4).rotation.x=Math.PI/2;
    const key=group(stem);
    for (const side of [-1,1]) {
      ring(key,gilt,side*14,0,0,13,5);
      ring(key,brass,side*14,0,-3,13,5);
    }
    disk(key,brass,0,0,0,8,10,8);
    disk(key,accents[i],0,0,6,4,3,8);
    batch(wheel);
    batch(face);
    return (g,x,y,aim,dt)=>{
      root.position.set(x,-y,0);
      wheel.rotation.z=-g.phase;
      arm.rotation.z=-g.a;
      key.rotation.y=aim ? aim.dx/22 : -g.phase*1.3;
      face.rotation.z=g.free ? -.17 : dt*g.kick*.25;
      hand.position.x=r+29+dt*g.kick*12;
      for (const pupil of gaze) {
        pupil.position.x=Math.sign(pupil.position.x)*r*.228+Math.cos(g.a)*4;
        pupil.position.y=r*.105-Math.sin(g.a)*4;
      }
    };
  }

  function makeBeetle() {
    const root=group(scene), body=group(root), crown=group(root,0,23,6);
    const carapace=black.clone();
    const wing=emerald.clone();
    wing.iridescence=1;
    wing.iridescenceIOR=1.95;
    wing.iridescenceThicknessRange=[200,530];
    wing.metalness=.65;
    ball(body,carapace,0,0,0,22,24,13);
    for (const s of [-1,1]) {
      for (let j=-1;j<=1;j++) {
        rod(body,iron,s*13,j*10,s*26,j*14,0,3);
        ball(body,gilt,s*26,j*14,0,2.2);
      }
      ball(body,wing,s*10,-6,7,10.7,16,10).rotation.z=-s*.22;
      for (const [x,y] of [[9,1],[13,-9],[7,-14]]) ball(body,black,x*s,y,16,2.5);
      rod(body,brass,s*6,16,s*14,28,4,1.8);
      ball(body,pearl,s*14,28,4,2.5);
      ball(body,porcelain,s*8,12,11,7,8,5);
      ball(body,glass,s*8,14,16,3.7);
    }
    ring(body,gilt,0,0,-1,22,1.8);
    const shield=ring(root,ice,0,0,5,29,2);
    polygon(crown,gilt,[[-14,0],[-17,13],[-7,7],[0,17],[7,7],[17,13],[14,0]],4,1);
    ball(crown,blush,0,7,6,4);
    batch(body);
    return (bug,t)=>{
      root.visible=!!bug;
      if (!bug) return;
      root.position.set(bug.x,-bug.y,78);
      root.scale.setScalar(bug.r/24);
      body.rotation.set(.18*Math.sin(t*7),.27*Math.sin(t*4),-bug.angle);
      wing.color.set(bug.heavy?0x687aff:0x9afa18);
      crown.visible=bug.boss;
      shield.visible=bug.shield;
    };
  }

  function makeEgg() {
    const root=group(scene);
    disk(root,black,0,0,-58,92,14);
    const egg=group(root);
    const outline=[];
    for (let i=0; i<=32; i++) {
      const a=i*Math.PI/32;
      outline.push(new T.Vector2(33*Math.sin(a)*(1-.2*Math.cos(a)),44*Math.cos(a)));
    }
    mesh(egg,new T.LatheGeometry(outline.reverse(),48),enamel[1]);
    for (const y of [-13,-7,7,13])
      ring(egg,gilt,0,y,0,33*Math.sqrt(1-(y/44)**2)*(1-.2*y/44),1.8).rotation.x=Math.PI/2;
    for (let i=0; i<12; i++) {
      const a=i*tau/12, x=33*Math.sin(a), z=33*Math.cos(a);
      const stone=mesh(egg,jewel,i%2?blush:emerald,x,0,z);
      stone.scale.set(7,9,7);
      stone.rotation.y=a;
      ball(egg,gilt,x*.72,24,z*.72,2);
    }
    ring(egg,brass,0,46,0,7,2);
    batch(egg);
    return (x,y,size,t,flash)=>{
      root.position.set(x,y,0);
      root.scale.setScalar(size);
      root.rotation.set(Math.atan2(285+y,1800),Math.atan2(340-x,1800),0);
      egg.rotation.set(.17,t*.68+flash*8,-.15);
      egg.position.y=Math.sin(2*t)*2+flash*18;
    };
  }
  return {wheels:gears.map((g,i)=>makeGear(i,g)),beetle:makeBeetle(),egg:makeEgg()};
}
