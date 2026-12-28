import * as T from "three";
import { box, cylinder, falloff, glow, group, ink, label, oval, paint, plane, point, shade, wire } from "./models";
import { microphone } from "./peripherals";
import { keyboard } from "./keyboard";
import { mouse } from "./mouse";
import { tower } from "./tower";
import { wallDetail } from "./wall";

export const screen = { width: 54, height: 30.375, y: 25.5 };

function display(room: T.Group, shadow: T.Texture) {
  const stand = group(room);
  const black = paint("#111116",.37,.43);
  const satin = paint("#22232b",.46,.45);
  shade(stand,shadow,[0,.025,0],70,36);
  shade(stand,shadow,[0,.026,0],42,23);
  shade(stand,shadow,[0,.33,5.9],42,6);
  box(stand,black,[0,.45,-.6],[24,.9,13.5],.37);
  box(stand,satin,[0,8,-2.55],[4.3,15.5,3.1],.44);
  for (const x of [-1.83,1.83]) box(stand,"#84828a",[x,6,-1],[.14,10,.16]);
  box(stand,black,[0,screen.y- .47,-1.38],[55.68,32.98,2.52],.38);
  box(stand,satin,[0,screen.y-.5,-.17],[55.34,32.66,.35],.14);
  box(stand,black,[0,screen.y,-.03],[54.71,31,.14],.05);
  box(stand,black,[0,9.42,.03],[55.4,1.61,.31],.13);
  label(stand,"xiaomi",[0,9.47,.2],3.6,.78,"#96989f");
  cylinder(stand,ink("#d5f5ff"),[26.24,9.23,.2],.074,.03,true);
  glow(stand,shadow,[26.24,9.23,.31],"#81ceff",1.23,.47);

  const camera = group(stand,5.7,43.61,.17);
  const white = paint("#f8f3e5",.48);
  box(camera,white,[0,-1.9,-1],[3.28,.57,3],.16);
  box(camera,white,[0,-2.1,.47],[3.42,1.03,.42],.18);
  label(camera,"INPLAY",[0,-2.1,.69],1.87,.45,"#292830");
  cylinder(camera,white,[0,-1.39,-.61],.61,1.42);
  box(camera,white,[0,0,0],[6.74,2.67,2.65],1.3);
  box(camera,white,[0,0,1.12],[6.26,2.26,.47],.23);
  cylinder(camera,white,[0,0,1.36],.91,.29,true);
  cylinder(camera,black,[0,0,1.49],.72,.16,true);
  cylinder(camera,paint("#0b142f",.1,.61),[0,0,1.59],.48,.12,true);
  oval(camera,ink("#a2bff4"),[-.19,.21,1.68],[.071,.084,.02]);
  label(camera,"C1080P Pro",[-1.93,0,1.37],1.64,.34,"#393840");
  label(camera,"Full HD",[1.98,0,1.37],1.17,.34,"#393840");
  wire(stand,black,.09,[7,43,-1],[8,41,-2],[8,34,-4],[10,6,-4],[17,.4,-6],[24,.35,-6],[32,7,-15]);
  wire(stand,black,.18,[-4,14,-2],[-6,5,-1],[-10,2,-3],[-18,.32,-7],[-19,.22,-9],[-13,.23,-16],[-10,.19,-22],[-9,-1,-25]);
  wire(stand,black,.21,[3,13,-4],[7,5,-8],[14,1,-8],[25,.27,-7],[33,5,-18]);
  wire(stand,black,.15,[1,12,-4],[5,3,-11],[14,.5,-12],[26,2,-14],[31,10,-17]);
}

function figurine(room: T.Group, shadow: T.Texture) {
  const robot = group(room,-6.6,.92,4.33);
  robot.rotation.y = .21;
  const white = paint("#e8e5dc",.37);
  const red = paint("#ce252f",.4);
  const gold = paint("#ffbb28",.4);
  shade(robot,shadow,[0,0,0],6,3);
  for(const s of [-1,1]) {
    box(robot,red,[s*.77,.22,.21],[1,.44,1.58],.13);
    box(robot,white,[s*.77,.53,0],[1.03,.48,1.35],.1);
    box(robot,white,[s*.68,1.53,0],[.78,1.9,.95],.12).rotation.z = s*.11;
    oval(robot,white,[s*.72,1.51,.42],[.37,.6,.33]);
    box(robot,white,[s*.62,2.57,.08],[1,.87,1.24],.1);
    box(robot,gold,[s*.63,2.64,.74],[.52,.42,.09]);
    box(robot,white,[s*1.57,4.24,0],[1.04,.9,1.4],.11).rotation.z = s*.16;
    box(robot,white,[s*1.72,3.38,0],[.68,1.16,.82],.15).rotation.z = s*.25;
    box(robot,"#434755",[s*1.86,2.72,.25],[.62,.64,.77],.1);
    wire(robot,white,.09,[s*1.2,4,-.51],[s*1.75,5.64,-.51]);
    wire(robot,white,.082,[0,5.89,.97],[s*1.26,6.79,.85]);
  }
  box(robot,red,[0,3,0],[1.59,1.62,1.37],.2);
  box(robot,"#3166b7",[0,3.99,0],[2.13,1.23,1.57],.18);
  box(robot,gold,[0,4.31,.8],[.98,.32,.13]);
  box(robot,white,[0,5.37,0],[1.85,1.73,1.65],.48);
  box(robot,white,[0,6,0],[.38,.85,1.81],.16);
  box(robot,"#231b2c",[0,5.43,.86],[1.28,.36,.15]);
  box(robot,gold,[0,5.45,.95],[.97,.13,.08]);
  box(robot,red,[0,5.93,.97],[.36,.52,.22]);
  box(robot,red,[0,4.85,.86],[.35,.35,.23]);
  const shield = group(robot,1.92,2.89,.81);
  shield.rotation.z = .17;
  box(shield,white,[0,0,0],[1.37,2.94,.35],.13);
  box(shield,red,[0,0,.15],[1.18,2.76,.18],.08);
  box(shield,gold,[0,-.21,.27],[.16,1.87,.1]);
  box(shield,gold,[0,-.02,.27],[.84,.15,.1]);
  cylinder(robot,"#484957",[-1.96,2.31,.74],.33,1.47).rotation.z = -.31;
}

function earphones(room: T.Group) {
  const cord = paint("#e6decb",.62);
  wire(room,cord,.066,[.67,11,-1],[1.4,5,.92],[3.3,1.41,2.6],[7.6,1.16,4.52],[11.58,1.03,5.7],[12.36,.79,6.24],
    [18,.32,4.6],[20,.28,1],[17,.28,-.33],[13,.28,1.82],[16,.64,4.6],[23,.37,4.1],
    [24,.48,7],[22,.56,8.85],[16,.41,7],[15,.76,5.76]);
  wire(room,cord,.063,[16,.52,4.6],[13,.84,3.3],[12.1,1.11,5.1],[12.6,.75,6.29]);
  for(const x of [12.7,15]) {
    earbud(x);
  }
  function earbud(x:number) {
    const bud = group(room,x,.78,x===15 ? 5.81 : 6.35);
    bud.rotation.y = x===15 ? 1.28 : -.53;
    oval(bud,cord,[0,0,0],[.59,.52,.48]);
    cylinder(bud,cord,[0,0,.57],.36,.67,true);
    oval(bud,cord,[0,0,.83],[.43,.42,.32]);
    cylinder(bud,"#4d4d55",[0,0,1.14],.17,.05,true);
  }
  const dock = group(room,6.36,1.09,1.16);
  dock.rotation.y = -.32;
  box(dock,"#b11931",[0,.31,0],[4.95,.89,4],.27);
  box(dock,"#c21d3a",[0,1.05,-.81],[4.91,2.27,1.83],.25).rotation.x = -.46;
  box(dock,"#381721",[0,2.02,-.32],[3.27,.29,.97],.12).rotation.x = -.46;
}

export function assemble(room: T.Group, [wall,wood,mat,pcb,plate,snapshot,chibi]: T.Texture[]) {
  const shadow = falloff();
  plane(room,new T.MeshBasicMaterial({map:wall, color:0xd4c4cd}),[5,25.3,-25],142,71);
  // Continue the plaster around the left corner when leaning in to see the guitar.
  const side = plane(room,new T.MeshBasicMaterial({map:wall,color:0x977877}),[-66,25.3,7],64,71);
  side.rotation.y = Math.PI/2;
  const uv = side.geometry.attributes.uv;
  for (let i=0;i<uv.count;i++) uv.setX(i,(1-uv.getX(i))*.18);
  box(room,new T.MeshStandardMaterial({map:wood, color:0x462b20}),[-65.57,25,-24.51],[1.05,72,1],.12);
  box(room,new T.MeshStandardMaterial({map:wood, color:0x442519}),[5,65,-25],[142,8.4,2],.09);
  wallDetail(room,shadow,snapshot,chibi);
  const table = new T.MeshStandardMaterial({map:wood,color:0xb79f94,roughness:.44, bumpMap:wood, bumpScale:.065});
  box(room,table,[0,-2,4],[151,4,57],.7);
  box(room,"#111019",[-.8,.15,18.06],[68,.31,25.52],.14);
  plane(room,new T.MeshStandardMaterial({map:mat,color:0xccbec5,roughness:.78}),[-.8,.32,18.06],67.76,25.21,true);
  display(room,shadow);
  figurine(room,shadow);
  earphones(room);
  keyboard(room,shadow);
  mouse(room,shadow);
  microphone(room,shadow);
  const fan = tower(room,shadow,wood,pcb,plate);

  room.add(new T.HemisphereLight(0xcddeff,0xc87751,.16));
  const key = new T.DirectionalLight(0xffc48b,.85);
  key.position.set(-62,53,-9);
  key.castShadow = true;
  Object.assign(key.shadow.camera,{left:-60,right:60,top:55,bottom:-55,near:1,far:174});
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias = .031;
  key.shadow.bias = -.00012;
  key.shadow.radius = 3;
  room.add(key);
  point(room,[-41,10,2],"#ff8d37",1100,59);
  point(room,[-52,32,-9],"#ffdeac",510,41);
  point(room,[0,20,6],"#9ac4ff",814,52);
  point(room,[-26,27,-7],"#ffbd6b",930,44);
  point(room,[26,17,9],"#8cd6ed",295,38);
  point(room,[10,47,-5],"#94b7ff",875,60);
  return fan;
}
