import * as T from "three";
import { box, cylinder, glow, grille, group, ink, label, mesh, paint, plane, point, shade, surface, wire } from "./models";

function cooler(pc: T.Group, shadow: T.Texture) {
  const root = group(pc,-5.3,27.55,5.35);
  const black = paint("#101318",.43,.5);
  cylinder(root,black,[0,0,-3.05],6.13,6,true);
  cylinder(root,ink("#00331a"),[0,0,-.08],5.86,.22,true);
  const fan = group(root);
  // Curved translucent vanes under a light diffuser. The soft radial streaks
  // approximate the exposure of a fast rotor without strobing at low frame rates.
  const fin = new T.Shape();
  fin.moveTo(1.75,-.42);
  fin.bezierCurveTo(3,-1.08,5.02,-1.25,5.48,-.32);
  fin.quadraticCurveTo(5.76,1.07,4.64,3.05);
  fin.quadraticCurveTo(3.52,.67,1.75,.89);
  fin.closePath();
  const geometry = new T.ExtrudeGeometry(fin,{depth:.14,bevelThickness:.06,bevelSize:.04,bevelSegments:2});
  const translucent = new T.MeshStandardMaterial({
    color:0x23913b,metalness:.08,roughness:.38,emissive:0x017525,opacity:.65,transparent:true,depthWrite:false
  });
  for (let i=0;i<9;i++) {
    const rotor = group(fan);
    rotor.rotation.z=i*Math.PI*2/9;
    mesh(rotor,geometry,translucent,[0,0,.21]).rotation.x=.11;
  }
  const disk = surface(512,512,ctx=>{
    const light = ctx.createRadialGradient(256,256,0,256,256,256);
    ["#047d3b00","#05742c00","#56ff89ce","#12ef43b9","#12bc31cd","#06562485","#00000000"].forEach((v,i)=>{
      light.addColorStop([0,.28,.36,.5,.75,.91,1][i],v);
    });
    ctx.fillStyle=light;
    ctx.fillRect(0,0,512,512);
    ctx.translate(256,256);
    for (let i=0;i<9;i++){
      ctx.rotate(Math.PI*2/9);
      const g=ctx.createLinearGradient(0,-45,0,54);
      g.addColorStop(0,"#aaffd700");
      g.addColorStop(.48,"#a3ffa64a");
      g.addColorStop(1,"#00a54600");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(148,0,71,55,.19,0,Math.PI*2);
      ctx.fill();
    }
  });
  const diffuser = new T.MeshBasicMaterial({map:disk,transparent:true,depthWrite:false});
  plane(fan,diffuser,[0,0,.82],11.9,11.9).renderOrder=1;
  cylinder(root,black,[0,0,.36],2.04,1.3,true);
  cylinder(root,paint("#1b2622",.21,.56),[0,0,1.06],2.03,.12,true);

  // A single thin RGB light pipe, with bloom on both edges.
  const ring = surface(768,768,ctx=>{
    const color = ctx.createConicGradient(-.76,384,384);
    ["#61eeff","#65ffad","#ffe73f","#ff9c57","#ff68b9","#b779ff","#61eeff"].forEach((v,i)=>color.addColorStop(i/6,v));
    ctx.strokeStyle=color;
    ctx.beginPath();ctx.arc(384,384,312,0,Math.PI*2);
    for (const [width,alpha] of [[98,.04],[60,.08],[32,.21],[18,.5],[11,1]]) {
      ctx.globalAlpha=alpha;
      ctx.lineWidth=width;
      ctx.stroke();
    }
    ctx.strokeStyle="#fffee5b5";
    ctx.lineWidth=3;
    ctx.stroke();
  });
  plane(root,new T.MeshBasicMaterial({map:ring,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),[0,0,1],15,15).renderOrder=2;
  mesh(root,new T.TorusGeometry(5.76,.036,8,96),ink("#84ffc5"),[0,0,.9]);
  mesh(root,new T.TorusGeometry(2.01,.061,8,64),ink("#6aff96"),[0,0,1.13]);
  box(root,black,[-4.54,4.63,.97],[3.38,1.34,.33],.14).rotation.z = .74;
  label(root,"AMD",[-4.54,4.63,1.16],2.98,1,"#b9ffcd").rotation.z = .74;
  glow(root,shadow,[0,0,2.3],"#15ff51",20,.35).renderOrder=3;
  glow(root,shadow,[2.9,.9,1.72],"#7eff78",6,.63).renderOrder=3;
  glow(root,shadow,[3,.88,1.73],"#d6ffd6",1.74,.95).renderOrder=3;
  return fan;
}

function reflectionOnGlass(pc:T.Group) {
  // The tinted side panel picks up a faint, broken reflection of the window.
  const reflection = surface(384,320,ctx=>{
    const gradient = ctx.createLinearGradient(0,0,380,60);
    gradient.addColorStop(0,"#8398c247");
    gradient.addColorStop(.38,"#8094c600");
    gradient.addColorStop(.84,"#8193ce29");
    gradient.addColorStop(1,"#49496900");
    ctx.transform(1,0,.12,1,-40,0);
    ctx.fillStyle=gradient;
    for (let row=0;row<8;row++) for (let col=0;col<10;col++)
      ctx.fillRect(44*col,44*row,42,42);
  });
  plane(pc,new T.MeshBasicMaterial({map:reflection, transparent:true, opacity:.4, depthWrite:false}),[0,24.15,10.09],35.76,31.46).renderOrder=5;
}

export function tower(room: T.Group, shadow: T.Texture, wood: T.Texture, board: T.Texture, plate: T.Texture) {
  const base = group(room,46,0,-3);
  base.userData.detail = "pc";
  base.rotation.y = -1.32;
  shade(base,shadow,[0,.02,0],68,52);
  shade(base,shadow,[0,.03,7],64,32);
  box(base,new T.MeshStandardMaterial({map:wood}),[0,.66,0],[41,1.32,24],.18);
  const pc = group(base,0,2.2,0);
  const metal = paint("#171820",.37,.65);
  const black = paint("#090a0e",.49,.18);
  const nickel = paint("#6a6972",.35,.8);
  for (const s of [-1,1]) {
    for(const z of [-8,8]) cylinder(pc,black,[s*14,-.42,z],1.62,1.05);
    box(pc,black,[s*17.66,20,0],[.68,40,20],.22);
    box(pc,metal,[0,20+s*19.56,0],[36,1,20],.22);
    box(pc,metal,[s*17.18,20,9.48],[1.48,39,.82],.12);
    for(const y of [9.4,38.2]) {
      cylinder(pc,nickel,[s*16.96,y,10.2],.54,.38,true);
      cylinder(pc,black,[s*16.96,y,10.44],.27,.11,true);
    }
  }
  box(pc,black,[0,20,-9.8],[35,39,.6]);
  box(pc,metal,[0,4.2,0],[35.7,8.4,19.8],.12);
  plane(pc,grille([79,17]),[0,4.25,9.94],35.4,7.5);
  plane(pc,grille([82,40]),[0,8.44,.1],34,18,true);
  const face = group(pc,18.06,20,0);
  face.rotation.y = Math.PI/2;
  plane(face,grille([44,69],"#18181c"),[0,3.9,0],18,29);
  for(const x of [-5,-4]) {
    cylinder(face,ink("#9dbfff"),[x,-15,.06],.2,.2,true);
    glow(face,shadow,[x,-15,.2],"#526dff",3.6,.82);
  }
  box(face,ink("#88202d"),[3,-15,.08],[1.6,.6,.22],.06);
  // Motherboard, heat sinks, edge connectors, capacitors and power leads.
  box(pc,paint("#121416"),[-1,24.8,-7.1],[31,24,1]);
  plane(pc,new T.MeshStandardMaterial({
    map:board, bumpMap:board, bumpScale:.07, metalness:.28,roughness:.49,
    emissiveMap:board,emissive:0x788187
  }),[-1,24.8,-6.56],31.02,23.93);
  // Edge of the AMD cooler heatsink visible through the glass.
  box(pc,metal,[-3.46,26.27,-6.11],[13.7,10.6,1.13],.25);
  for (let i=0;i<9;i++) {
    box(pc,nickel,[2.3,22.2+i,-5.58],[1.96,.17,.4],.06);
  }
  for(let i=0;i<15;i++) {
    cylinder(pc,paint("#4e5252",.46,.66),[-5.3,27.55,-5.15+.42*i],5.85,.17,true);
  }
  for(let i=0;i<13;i++) {
    const x = -15 + i * 2.3;
    if (x>2.8 && x<8.1) continue;
    box(pc,metal,[x,34,-5.78],[1.9,2.6,1.56],.15);
    box(pc,nickel,[x,34.2,-4.92],[1.3,.19,.2]);
    cylinder(pc,nickel,[x,20,-5.43],.48,1.43,true);
  }
  for (let i=0;i<6;i++) {
    box(pc,metal,[-15+i*.68,27,-4.6],[.49,9.4,4.1]);
    wire(pc,black,.28,[12.6,29-i*.6,-6],[14,32-i*.6,-1],[15.5,28-i*.62,1],[15,19-i*.47,-2],[12,14,-6]);
  }
  for(const x of [-5.6,6.2]) {
    cylinder(pc,metal,[x,38.27,0],5.8,1.2);
    cylinder(pc,black,[x,37.56,0],3.1,.3);
  }
  const fan = cooler(pc,shadow);
  const strip = surface(36,256,ctx=>{
    const g = ctx.createLinearGradient(0,0,0,256);
    ["#36ffc3","#d3ffdf","#f6ffe4","#efffb2","#ffc255"].forEach((color,i)=>g.addColorStop(i/4,color));
    ctx.fillStyle = g;
    ctx.fillRect(0,0,36,256);
  });
  // Two DIMM sockets, both occupied. Each latch anchors to the PCB.
  const dimm = paint("#bfc0c6",.36,.44);
  for(const x of [3.53,5.7]) {
    box(pc,black,[x,27.8,-5.82],[1.09,15.2,1.59],.09);
    for(const side of [-1,1]) {
      box(pc,nickel,[x,27.8+side*7.67,-5.28],[1.06,.78,2.09],.1).rotation.x=side*.13;
    }
    box(pc,metal,[x,27.8,-4.69],[.28,14.7,1.16],.03);
    box(pc,dimm,[x,27.8,-1.78],[1.48,14.5,5.41],.26);
    for(let i=0;i<3;i++) {
      box(pc,nickel,[x+.74,24.9+i*.51,-1.75],[.04,.17,4],.02).rotation.x=.37;
    }
    box(pc,metal,[x,27.9,.97],[1.48,13.4,1.25],.27);
    box(pc,new T.MeshBasicMaterial({map:strip}),[x,27.9,1.6],[1.07,13.64,.57],.24);
    box(pc,ink("#f7fff6"),[x,27.91,1.90],[.39,9.31,.05],.02);
    label(pc,"T-FORCE",[x,32.97,1.94],3.2,.63,"#174240").rotation.z = Math.PI/2;
    glow(pc,shadow,[x,30,2.4],"#34ff89",9,.29).scale.y = 23;
    glow(pc,shadow,[x,25,2.4],"#efff83",5,.36).scale.y = 16;
  }
  point(pc,[-2.7,27.3,7.6],"#1aff54",146,26);
  point(pc,[5.65,30.1,3.8],"#57ffac",96,21);
  point(pc,[6.3,21,3.4],"#ffdc4a",56,14);
  box(pc,metal,[-2,15,-.3],[29,4.74,15.9],.53);
  box(pc,metal,[-2,17.42,.26],[29.2,.34,15.36],.08);
  plane(pc,new T.MeshStandardMaterial({map:plate,metalness:.49,roughness:.45,bumpMap:plate,bumpScale:.04}),[-2,17.61,.26],29,15.21,true);
  box(pc,black,[-2,14.9,7.66],[28.3,3.7,.32],.12);
  label(pc,"msi",[-12.6,15.1,7.85],4.6,1.42);
  label(pc,"GEFORCE RTX",[1.75,14.9,7.86],14.36,1.65,"#e0eaf7");
  box(pc,black,[-7.9,17,7.75],[2.37,1.53,1.25],.11);
  for(let i=0;i<4;i++) {
    box(pc,nickel,[10+i*.54,14.9,7.91],[.31,2.9,.07]).rotation.z = -.21;
    wire(pc,metal,.205,[-8.7+i*.54,17,8.1],[-8.7+i*.48,15,8.9],[-6,11+i*.25,9],[7,11.4+i*.29,8],[10.3,11.3+i*.39,4],[7,8,1]);
  }
  const glass = new T.MeshStandardMaterial({
    color:0x0c1425, metalness:.46, roughness:.19, transparent:true, opacity:.15, depthWrite:false
  });
  plane(pc,glass,[0,24.15,10.08],35.76,31.46).renderOrder=4;
  reflectionOnGlass(pc);
  return fan;
}
