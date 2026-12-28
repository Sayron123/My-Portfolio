import * as T from "three";
import { box, cylinder, group, ink, mesh, oval, paint, plane, shade, surface, wire } from "./models";

// A pair of instant prints held just off the wall by short strips of masking tape.
function instantPrint(wall: T.Group, image: T.Texture, x: number, y: number, tilt: number) {
  const print = group(wall, x, y, .14);
  print.rotation.z = tilt;
  const shadow = new T.MeshBasicMaterial({ color: 0x130705, transparent: true, opacity: .56 });
  plane(print, shadow, [.15,-.19,-.11], 8.94,10.72);
  box(print, ink("#d6b598"), [0,0,0], [8.9,10.64,.06]);
  plane(print, new T.MeshBasicMaterial({ map:image, color:0xffe0bf }), [0,.64,.041], 7.94,8.22);
  const tape = new T.MeshBasicMaterial({ color:0xc49867, transparent:true, opacity:.78 });
  plane(print, tape, [.27,5.22,.06], 3.75,1.35).rotation.z = -.08;
}

// The shallow right-hand cutaway and asymmetric shoulders follow the reference guitar.
function soundbox() {
  const body = new T.Shape();
  body.moveTo(0,0);
  body.bezierCurveTo(-4.1,0,-6.06,.72,-6.06,3.35);
  body.bezierCurveTo(-6.06,5.55,-4.25,6.78,-4.53,8.82);
  body.bezierCurveTo(-5.05,11.89,-5.16,13.88,-.98,13.88);
  body.lineTo(.86,13.88);
  body.bezierCurveTo(1.68,11.42,4,14.05,4.78,12.14);
  body.bezierCurveTo(5.32,10.84,4.45,9.61,4.52,8.31);
  body.bezierCurveTo(4.58,6.32,6.06,5.26,6.06,3.35);
  body.bezierCurveTo(6.06,.72,4.1,0,0,0);
  return body;
}

function guitar(wall: T.Group, shadow: T.Texture) {
  const instrument = group(wall, -49.7,.17,4.1);
  instrument.rotation.order = "YXZ";
  instrument.rotation.set(-.026,.14,-.141);
  const cream = paint("#fff1bc",.46);
  const walnut = paint("#48231a",.36);
  const ebony = paint("#291e1a",.52);
  const chrome = paint("#dfdad0",.28,.64);
  const silhouette = soundbox();
  const dark = new T.MeshBasicMaterial({color:0x0d0400,transparent:true,opacity:.48});
  const cast = group(wall,-50.7,.14,.03);
  cast.rotation.z = instrument.rotation.z;
  mesh(cast,new T.ShapeGeometry(silhouette),dark,[0,0,0]);
  plane(cast,dark,[0,20.4,0],2,15);
  plane(cast,dark,[0,29.79,0],3,6);
  shade(instrument,shadow,[0,-.21,-.89],18,6);
  const extrude = (shape:T.Shape, z:number, depth:number, material:T.Material, radius:number) =>
    mesh(instrument,new T.ExtrudeGeometry(shape,{
      depth,bevelEnabled:radius>0,bevelThickness:radius,bevelSize:radius,bevelSegments:3
    }), material, [0,0,z]);

  extrude(silhouette,-2.76,2.49,walnut,.105);
  extrude(silhouette,-.27,.17,cream,.115);
  extrude(silhouette,-.12,.06,ebony,.054);
  const spruce = surface(512,512,ctx=>{
    ctx.fillStyle="#b78140";
    ctx.fillRect(0,0,512,512);
    for(let i=0;i<512;i++) {
      ctx.fillStyle = i%3 ? "rgba(84,36,0,.28)" : "rgba(255,215,147,.46)";
      ctx.fillRect(i,0,.56+Math.sin(i*37)*.43,512);
    }
    for(let i=0;i<110;i++){
      ctx.fillStyle = "rgba(90,36,2," + (.06+.047*Math.sin(i*3)) + ")";
      ctx.fillRect(i*4.67+Math.sin(7*i),0,1.8+.85*Math.cos(i),512);
    }
    const edge = ctx.createRadialGradient(256,240,110,256,240,339);
    edge.addColorStop(0,"#ffe8b331");
    edge.addColorStop(1,"#57260466");
    ctx.fillStyle=edge;
    ctx.fillRect(0,0,512,512);
  });
  const face = mesh(instrument,new T.ShapeGeometry(silhouette),new T.MeshStandardMaterial({
    map:spruce,roughness:.52,emissive:0x230c02
  }),[0,0,0]);
  const uv = face.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,.5+uv.getX(i)/12.2,uv.getY(i)/14);
  // Thin dark purfling and the outer band follow the edge around the cutaway.
  for(const [scale,finish] of [[1,cream],[.974,ebony]] as const) {
    const edge = new T.CatmullRomCurve3(silhouette.getSpacedPoints(126).slice(0,-1).map(
      p=>new T.Vector3(p.x*scale,7+(p.y-7)*scale,.058)),true);
    mesh(instrument,new T.TubeGeometry(edge,160,.059,6,true),finish,[0,0,0]);
  }
  cylinder(instrument,ink("#170c07"),[0,8.72,.021],1.67,.04,true);
  for(const [i,r] of [1.7,1.77,1.86,1.94,2.03,2.09].entries()) {
    mesh(instrument,new T.TorusGeometry(r,.033,6,64),i%2?ebony:cream,[0,8.72,.06]);
  }

  // Rosewood bridge, six pins, saddle and fretboard.
  box(instrument,ebony,[0,4.28,.13],[4.93,.74,.22],.09);
  oval(instrument,ebony,[0,4.08,.165],[1.76,.39,.11]);
  box(instrument,cream,[0,4.32,.269],[2.34,.095,.11],.035).rotation.z=.035;
  box(instrument,walnut,[0,20.17,-.57],[1.72,14.2,1.05],.35);
  box(instrument,ebony,[0,18.79,.077],[1.85,17.17,.24],.064);
  const nut = 27.39;
  box(instrument,cream,[0,nut,.196],[1.88,.23,.18],.024);
  const fretAt = (n:number)=> nut-(nut-4.32)*(1-2**(-n/12));
  for(let n=1;n<=21;n++){
    box(instrument,chrome,[0,fretAt(n),.208],[1.83,.039,.035]);
    if([3,5,7,9,12,15,17,19].includes(n)){
      for(const x of n===12?[-.53,.53]:[0]) {
        cylinder(instrument,cream,[x,(fretAt(n)+fretAt(n-1))/2,.21],.092,.024,true);
      }
    }
  }
  const head = new T.Shape();
  head.moveTo(-.9,27.43);
  head.lineTo(-1.18,28.72); head.lineTo(-1.51,33.34);
  head.lineTo(1.51,33.34); head.lineTo(1.18,28.72); head.lineTo(.9,27.43);
  head.closePath();
  extrude(head,-.54,.54,paint("#1d1a1a",.43),.06);
  const brass = paint("#dbba78",.34,.48);
  const emblem = surface(320,96,ctx=>{
    ctx.fillStyle="#ebc082";
    ctx.font="bold italic 67px Georgia";
    ctx.textAlign="center";
    ctx.fillText("Fernando",160,72,299);
  });
  plane(instrument,new T.MeshBasicMaterial({map:emblem,transparent:true}),[0,32.94,.083],2.36,.71);
  for(let i=0;i<6;i++){
    const k=i-2.5, side=Math.sign(k);
    const pegY=32.22-Math.abs(k)*1.18;
    const pegX=side*(.9-.055*Math.abs(k));
    cylinder(instrument,chrome,[pegX,pegY,.139],.25,.24,true);
    cylinder(instrument,brass,[pegX,pegY,.298],.127,.19,true);
    cylinder(instrument,chrome,[side*1.5,pegY,-.22],.085,.93).rotation.z=Math.PI/2;
    oval(instrument,chrome,[side*1.96,pegY,-.2],[.28,.34,.17]);
    cylinder(instrument,cream,[k*.38,4.013,.278],.107,.12,true);
    wire(instrument,chrome,.021-i*.0015,[k*.38,4.03,.33],[k*.38,4.32,.34],[k*.286,nut,.3],[pegX,pegY,.31]);
  }
}

export function wallDetail(room:T.Group, shadow:T.Texture, snapshot:T.Texture, chibi:T.Texture) {
  const wall = group(room,0,0,-24.94);
  wall.userData.detail = "wall";
  instantPrint(wall,snapshot,-52.13,39.97,.078);
  instantPrint(wall,chibi,-42.11,40.95,-.092);
  guitar(wall,shadow);
}
