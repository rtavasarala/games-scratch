function districts3D(w, scene) {
  const {T,tau,random,group,metal,lit,brass,gilt,copper,steel,iron,black,navy,
    ember,pearl,ice,box,ball,disk,ring,rod,cog,batch} = w;
  const worlds=[];
  const palettes=[
    ["#081731","#764067","#ffa355","#fff5ab","#326480"],
    ["#200c23","#7c2024","#ff6a22","#ffcf5f","#602437"],
    ["#030a27","#1a2967","#6453a1","#73f7ff","#161f49"],
  ];

  function sky(index) {
    const [top,mid,horizon,sun,water]=palettes[index];
    const sheet=document.createElement("canvas");
    sheet.width=2048;
    sheet.height=1024;
    const ctx=sheet.getContext("2d");
    const gradient=ctx.createLinearGradient(0,0,0,1024);
    for (const [stop,color] of [[0,top],[.25,mid],[.48,horizon],[.59,water],[1,top]])
      gradient.addColorStop(stop,color);
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,2048,1024);
    function halo(x,y,r,color) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color+"00");
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    ctx.globalCompositeOperation="lighter";
    if (index===2) {
      for (let i=0;i<2200;i++) {
        const x=random()*2048,y=random()*1024;
        ctx.globalAlpha=random();
        ctx.fillStyle="#ccfaff";
        ctx.fillRect(x,y,2,2);
        if (i%32===0) halo(x,y,13,"#62b8ff");
      }
    } else {
      const sx=index===0?208:1710;
      halo(sx,375,350,horizon);
      ctx.fillStyle=sun;
      ctx.beginPath();
      ctx.arc(sx,375,85,0,tau);
      ctx.fill();
      for (let i=0;i<380;i++) {
        ctx.globalAlpha=.03+random()*.1;
        ctx.save();
        ctx.scale(1,.18);
        halo(random()*2048,random()*2600,25+random()*155,horizon);
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation="source-over";
    for (let i=0;i<3;i++) {
      const baseline=516+26*i;
      for (let x=0;x<2048;) {
        const width=7+random()*36, height=35+random()*135+(index===2?random()*185:0);
        ctx.fillStyle=["#42244173","#1c1b38ac","#10162bea"][i];
        ctx.fillRect(x,baseline-height,width,height);
        ctx.fillRect(x+width*.28,baseline-height*1.4,3,height*.4);
        ctx.fillStyle=index===2?"#87fdff":"#ffcb7d";
        ctx.globalAlpha=.6;
        for (let j=0;j<8;j++)
          ctx.fillRect(x+random()*(width-4),baseline-random()*height,3,2);
        ctx.globalAlpha=1;
        x+=width*.92;
      }
    }
    for (let i=0;i<4200;i++) {
      const x=random()*2048,y=570+random()*454;
      ctx.globalAlpha=random()*(1-(y-560)/500)*.48;
      ctx.fillStyle=i%4===0?sun:water;
      ctx.fillRect(x,y,(y-540)*random()*.2+4,random()*3);
    }
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }

  function create(index) {
    const root=group(scene), city=group(root), moving=[];
    const back=sky(index);
    const hue=[0xff8536,0xff4a11,0x42beff][index];
    const light=lit(hue,3), tint=metal([0x924439,0x702d22,0x5264a3][index],.74,.53);
    function tower(x,y,width,height,z) {
      box(city,navy,x,y+height/2,z,width,height,width);
      box(city,iron,x,y+height,z,width+15,12,width+10);
      for (let i=0;i<height-20;i+=24)
        for (let j=12;j<width;j+=19)
          if (random()>.34) box(city,light,x-width/2+j,y+i,z+width/2+1,9,5,1);
    }
    for (let i=-16;i<=16;i++)
      tower(i*142,-450,100+random()*80,295+random()*205,-450-random()*440);

    function crane(x,y,z,dir) {
      for (const side of [-1,1]) {
        rod(city,iron,x+side*47,y,x+side*14,y+266,z,15);
        rod(city,tint,x-100*dir,y+206+side*8,x+146*dir,y+311+side*8,z,10);
        rod(city,black,x,y+345,x+dir*(side<0?-100:146),y+(side<0?206:311),z,3);
      }
      for (let i=0;i<9;i++) {
        const s=i%2?-1:1;
        rod(city,tint,x+(46-i*3)*s,y+i*29,x-(43-i*3)*s,y+i*29+29,z,6);
      }
      box(city,tint,x,y+257,z,60,48,50);
      box(city,pearl,x,y+263,z+26,44,12,2);
      rod(city,iron,x,y+270,x,y+347,z,6);
      ball(city,ember,x,y+348,z,5);
      const cable=group(city,x+dir*139,y+309,z);
      box(cable,iron,0,-90,0,3,180,4);
      box(cable,tint,0,-188,0,58,41,38);
      for (let j=-2;j<=2;j++) box(cable,brass,j*10,-188,20,4,37,2);
      moving.push(t=>cable.rotation.z=Math.sin(t*.72+x)*.08);
    }
    if (index===0) {
      for (const dir of [-1,1]) {
        crane(dir*720,-80,-60,-dir);
        crane(dir*480,-100,-190,dir);
        const boat=group(root,dir*632,-234,60);
        boat.scale.setScalar(.41);
        w.polygon(boat,black,[[-179,28],[173,28],[140,-29],[-155,-29]],42,3);
        box(boat,copper,0,-19,43,286,9,4);
        box(boat,brass,0,21,43,324,3,4);
        box(boat,tint,0,58,0,151,76,40);
        box(boat,black,0,96,0,170,10,48);
        for (let j=-4;j<=4;j++) box(boat,pearl,15*j,74,25,10,13,2);
        for (let j=-9;j<=9;j++) {
          disk(boat,gilt,j*15,5,45,4,4);
          box(boat,iron,j*15,44,35,2,32,2);
        }
        box(boat,brass,0,58,35,272,3,2);
        rod(boat,black,-108,24,-108,179,20,4);
        rod(boat,black,-108,179,99,65,20,2);
        ball(boat,ember,-108,179,20,6);
        for (const s of [-1,1]) {
          box(boat,black,48*s,120,0,38,70,32);
          box(boat,copper,48*s,141,0,42,14,36);
          box(boat,brass,48*s,151,0,43,5,36);
        }
        batch(boat);
        moving.push(t=>{
          boat.position.x=dir*654+Math.sin(.15*t)*85;
          boat.position.y=-284+Math.sin(1.15*t)*3;
          boat.rotation.z=Math.cos(t)*.02;
        });
      }
    } else if (index===1) {
      for (let i=-4;i<=4;i++) {
        const x=174*i,y=90+random()*201,z=-random()*230;
        const pipe=disk(city,iron,x,y/2-174,z,38,y+348,20);
        pipe.rotation.x=Math.PI/2;
        for (let j=0;j<7;j++) {
          ring(city,copper,x,y-j*71,z,39,7).rotation.x=Math.PI/2;
          box(city,ember,x,y-j*71-13,z+38,43,5,2);
        }
        const wheel=group(root,x,-310,z+70);
        cog(wheel,copper,78,18,16);
        disk(wheel,black,0,0,18,58,4);
        ring(wheel,light,0,0,22,44,5);
        for (let j=0;j<4;j++) box(wheel,iron,0,0,25,112,8,7,j*tau/8);
        moving.push(t=>wheel.rotation.z=(i%2?1:-1)*t*.23);
        box(city,light,x+70,-286,z,18,450,14);
      }
    } else {
      const globe=group(city,-590,152,-130);
      ball(globe,tint,0,0,0,177);
      ring(globe,ice,0,0,0,177,3);
      for (let i=0;i<7;i++) {
        const orbit=ring(globe,i%2?steel:ice,0,0,0,210+i*8,2);
        orbit.rotation.set(1.33,0,.3,"ZXY");
      }
      for (const dir of [-1,1]) {
        const station=group(root,dir*640,-138,60);
        station.scale.setScalar(.44);
        ring(station,steel,0,0,0,153,11);
        ring(station,ice,0,0,0,141,3);
        ring(station,tint,0,0,0,125,6);
        for (let j=0;j<12;j++) {
          const a=j*tau/12;
          const x=153*Math.cos(a), y=153*Math.sin(a);
          rod(station,iron,0,0,x,y,0,9);
          box(station,navy,x,y,4,46,54,30,a);
          box(station,light,x,y,20,7,42,4,a);
        }
        disk(station,steel,0,0,0,31,80);
        ball(station,ice,0,0,40,23);
        batch(station);
        moving.push(t=>station.rotation.set(.36,dir*.55,dir*t*.13));
      }
    }
    batch(city);
    root.traverse(o=>{o.castShadow=o.receiveShadow=false;});
    const world={root,back,moving};
    w.artwork("backdrop-"+["harbor","ember","lunar"][index],map=>{
      city.visible=false;
      world.back=map;
      back.dispose();
    });
    return world;
  }

  return (index,t,width,height,cx,cy)=>{
    const world=worlds[index]??=create(index);
    worlds.forEach(other=>other.root.visible=other===world);
    scene.background=world.back;
    world.root.position.set(340+(cx-340)*1.5,-285+(cy+285)*1.5,-900);
    world.root.scale.setScalar(1.5*Math.max(width/1680,height/1450));
    world.moving.forEach(animate=>animate(t));
  };
}
