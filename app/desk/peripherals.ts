import * as T from "three";
import { box, cylinder, glow, grille, group, ink, oval, paint, shade, wire, label } from "./models";

export function microphone(room: T.Group, shadow: T.Texture) {
  const stand = group(room,-27.8,.34,13);
  stand.rotation.y = .25;
  const black = paint("#161820",.42,.6);
  const silver = paint("#ada99c",.3,.83);
  shade(stand,shadow,[0,.035,0],19,21,.85);
  cylinder(stand,black,[0,3.9,0],.9,2.4);
  for (const angle of [.28,2.37,4.46]) {
    const leg = group(stand);
    leg.rotation.y = angle;
    wire(leg,silver,.175,[0,3.9,0],[0,2.4,2.7],[0,.29,6.43]);
    oval(leg,black,[0,.42,6.24],[.36,.36,.87]).rotation.x = .42;
    shade(leg,shadow,[0,.05,6.2],1.8,3);
    wire(leg,black,.18,[0,3.36,0],[0,3.18,1.15]);
  }
  const mic = group(stand,0,4.8,0);
  mic.rotation.x = -.13;
  cylinder(mic,black,[0,.15,0],1.9,.82);
  cylinder(mic,black,[0,4.49,0],2.18,7.8);
  cylinder(mic,grille([42,21]),[0,11.44,0],2.15,6.5);
  cylinder(mic,black,[0,14.85,0],2.21,.56);
  cylinder(mic,grille([14,14]),[0,15.14,0],1.89,.03);
  for (const y of [1.1,7.92,14.55]) cylinder(mic,paint("#36353a",.32,.56),[0,y,0],2.22,.14);
  for(const s of [-1,1]) {
    box(mic,black,[s*2.12,11.48,0],[.18,6.5,.44],.075);
    cylinder(mic,black,[s*2.45,.3,0],.8,1.35).rotation.z = Math.PI/2;
    cylinder(mic,silver,[s*3.12,.3,0],.54,.26).rotation.z = Math.PI/2;
  }
  cylinder(mic,black,[0,3.78,2.28],.82,.52,true);
  cylinder(mic,"#36363a",[0,3.78,2.56],.65,.065,true);
  label(mic,"maono",[0,7.05,2.21],2.72,.68,"#e7edf8");
  label(mic,"GAIN",[0,5.01,2.21],1,.3);
  box(mic,ink("#eff3ff"),[-.26,4.1,2.62],[.11,.25,.016]).rotation.z = .65;
  cylinder(mic,ink("#5de5ff"),[0,2.16,2.2],.093,.04,true);
  glow(mic,shadow,[0,2.16,2.35],"#5dd7ff",1.68,.3);
  wire(stand,black,.16,[0,6.5,-2.1],[-2,5,-3.2],[-4,.5,-1.2],[-8,.24,0],[-12,.23,-3],[-15,.24,-11],[-15,.25,-14],[-11,.25,-18],[-5,.26,-23]);
}
