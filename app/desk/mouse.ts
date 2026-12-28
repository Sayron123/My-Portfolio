import * as T from "three";
import { box, cylinder, group, ink, mesh, oval, paint, shade, surface, type XYZ } from "./models";

// Transverse sections of the shell: length, half-width, arch height.
// A shallow waist at the thumb flares into a broad, rounded palm rest.
const profile = [
  [-5.86,.01,.03],[-5.76,1.75,.8],[-5.5,2.55,1.34],[-4.94,2.96,1.65],
  [-4,3.05,2.05],[-1.5,2.84,2.97],[.32,2.89,3.41],[1.78,3.13,3.57],
  [2.9,3.18,3.35],[4,2.94,2.78],[5,2.42,1.97],[5.62,1.66,1.07],
  [5.89,.86,.46],[5.96,.01,.03]
];
const curve = new T.CatmullRomCurve3(profile.map(([z,w,h])=>new T.Vector3(w,h,z)));
const uSegments = 64;
const lengthSegments = 126;

function shell(base:boolean) {
  const positions:number[] = [], coords:number[] = [], faces:number[] = [];
  for(let j=0;j<=lengthSegments;j++) {
    const {x:width,y:height,z} = curve.getPoint(j/lengthSegments);
    for(let i=0;i<=uSegments;i++) {
      const u=i/uSegments;
      const angle=(u-.5)*Math.PI;
      const x=width*Math.sin(angle);
      const y = base ? .13-.13*Math.cos(angle) : .22+height*Math.cos(angle)**.62;
      positions.push(x,y,z);
      coords.push(u, 1-j/lengthSegments);
      if (j===lengthSegments || i===uSegments) continue;
      const a = j*(uSegments+1)+i;
      const b = a+uSegments+1;
      faces.push(a,b,a+1, b,b+1,a+1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(coords,2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}

function grips() {
  return surface(768,1024,ctx=>{
    ctx.fillStyle="#ff2948";
    ctx.fillRect(0,0,768,1024);
    let seed=327;
    const random=()=> (seed = (seed*16807)%2147483647)/2147483647;
    // Rounded pieces of black printed grip tape wrap the two ends of the arch.
    for(const [y,width,h] of [[410,339,67],[829,429,91]]) {
      ctx.save();
      ctx.translate(384,y);
      ctx.beginPath();
      ctx.roundRect(-width/2,-h/2,width,h,19);
      ctx.clip();
      ctx.fillStyle="#13121b";
      ctx.fillRect(-width/2,-h/2,width,h);
      for(let n=0;n<135;n++) {
        ctx.save();
        ctx.translate((random()-.5)*width,(random()-.5)*h);
        ctx.rotate(random()*Math.PI);
        ctx.fillStyle=n%3===0?"#edebe1":"#888689";
        ctx.font="bold "+(9+random()**4*63)+"px Arial";
        ctx.fillText(["×","/","+","•","○","-","X"][n%7],0,0);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.lineWidth=5;
    ctx.strokeStyle="#770f29";
    ctx.beginPath();
    ctx.moveTo(384,0);ctx.lineTo(384,378);
    ctx.moveTo(0,130);ctx.bezierCurveTo(169,179,92,320,270,326);
    ctx.moveTo(768,130);ctx.bezierCurveTo(599,179,676,320,498,326);
    ctx.moveTo(0,350);ctx.lineTo(768,350);
    ctx.stroke();
    for(let i=0;i<27000;i++) {
      ctx.fillStyle=random()<.5?"#ffffff1a":"#2907071d";
      ctx.fillRect(random()*768,random()*1024,1.8,1.8);
    }
  });
}

export function mouse(room:T.Group,shadow:T.Texture) {
  const root = group(room,24.5,.34,17.7);
  root.userData.detail = "keys";
  root.rotation.y = .102;
  shade(root,shadow,[0,.012,.3],14,21);
  shade(root,shadow,[0,.017,.08],10.5,17);
  shade(root,shadow,[0,.02,1.7],8,11);
  const rubber = paint("#15151a",.67);
  const tape = grips();
  const plastic = new T.MeshStandardMaterial({
    map:tape,roughness:.33,metalness:.035,bumpMap:tape,bumpScale:.014
  });
  mesh(root,shell(false),plastic,[0,0,0]);
  const bottom = mesh(root,shell(true),rubber,[0,0,0]);
  bottom.scale.set(1.009,2.6,1.009);
  const wheel = group(root,0,2.42,-3.32);
  wheel.rotation.z=Math.PI/2;
  cylinder(wheel,rubber,[0,0,0],.81,.69);
  for(let i=0;i<26;i++){
    const t = i*Math.PI/13;
    box(wheel,"#35323a",[.805*Math.sin(t),0,.805*Math.cos(t)],[.072,.61,.054]).rotation.y=t;
  }
  const trim = ink("#fff4c7");
  for(const side of [-1,1]) {
    cylinder(wheel,trim,[0,side*.3,0],.815,.041);
    const pos:XYZ = [-2.82,1.39,-1.1+side*.77];
    box(root,paint("#a81330",.3),pos,[.29,.38,1.39],.13).rotation.x=-.11;
  }
  oval(root,rubber,[0,2.55,-3.29],[.51,.24,1.13]).rotation.x=-.35;
  box(root,rubber,[0,3.38,-.76],[.53,.19,.74],.09).rotation.x=-.24;
}
