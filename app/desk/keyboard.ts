import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { box, group, ink, label, mesh, paint, plane, shade, surface, wire } from "./models";

// 87-key Redragon layout. Widths are in 19 mm switch units.
const rows = [
  "Esc _ F1 F2 F3 F4 _:0.5 F5 F6 F7 F8 _:0.5 F9 F10 F11 F12 _:0.35 PRT SCR BRK",
  "` 1 2 3 4 5 6 7 8 9 0 - = ←:2 _:0.35 INS HOME Pg↑",
  "TAB:1.5 Q W E R T Y U I O P [ ] |:1.5 _:0.35 DEL END Pg↓",
  "CAPS:1.75 A S D F G H J K L ; ' ↵:2.25",
  "SHIFT:2.25 Z X C V B N M , . / SHIFT:2.75 _:1.35 ↑",
  "CTRL:1.25 WIN:1.25 ALT:1.25 —:6.25 ALT:1.25 FN:1.25 ≡:1.25 CTRL:1.25 _:0.35 ← ↓ →",
];
const plastic = ["#f7f6f1","#dbdce0","#c2c5c7","#7e8288","#595b61","#36363c"];
const levels = [2.37,2.26,2.12,2.02,2.08,2.14];
const tilt = [-.095,-.085,-.056,-.01,.026,.037];
const leds = ["#c491ff","#91b6ff","#80ebda","#8bf5c9","#bda1ff","#ff9bca"];

// Build the skirt, bevel and dished top with shared normals. UVs put all legends
// on the actual key surfaces, including the tilted rows and the longer keys.
function keycap(cx:number, cz:number, width:number, row:number) {
  const positions:number[] = [], colors:number[] = [], uvs:number[] = [], indices:number[] = [];
  const tint = new T.Color(plastic[row]);
  const half = width/2 - .076;
  const top = levels[row];
  const arc = 5;
  const stride = 4 * arc;
  function layer(w:number, d:number, radius:number, y:number, exposure:number, dish=0) {
    const first = positions.length / 3;
    for(let i=0;i<stride;i++) {
      const corner = Math.floor(i/arc);
      const angle = (corner + (i%arc)/(arc-1)) * Math.PI/2;
      const x = ((corner===0 || corner===3) ? 1 : -1)*(w-radius)+radius*Math.cos(angle);
      const z = (corner<2 ? 1 : -1)*(d-radius)+radius*Math.sin(angle);
      const sag = dish * (1 - (x/(half-.2))**2);
      positions.push(cx+x, y - z*tilt[row] - sag, cz+z);
      colors.push(...tint.clone().multiplyScalar(exposure).toArray());
      uvs.push((cx+x)/36+.5,.5-(cz+z)/13.4);
      if(first) {
        const a = first + i, b = first + (i+1)%stride;
        indices.push(a-stride,a,b, a-stride,b,b-stride);
      }
    }
  }
  layer(half-.02,.88,.089,.95,.16);
  layer(half,.90,.089,1.05,.31);
  layer(half-.13,.76,.15,top-.14,.63);
  layer(half-.16,.72,.16,top-.047,.81);
  layer(half-.21,.68,.16,top,.98);
  // The spacebar is crowned, while letter keys dip slightly under the fingertips.
  const dip = width>7 ? -.05 : .052;
  for(const k of [.91,.67,.38,.07]) layer((half-.21)*k,.68*k,.16*k,top,1,dip);
  const last = positions.length/3 - stride;
  for(let i=1;i<stride-1;i++) indices.push(last,last+i+1,last+i);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Long polygons otherwise leave a diagonal specular seam across wide keys.
  const normals = geo.getAttribute("normal");
  for(let i=4*stride;i<normals.count;i++) {
    const x=positions[i*3]-cx;
    const n=new T.Vector3(-2*dip*x/((half-.21)**2),1,tilt[row]).normalize();
    normals.setXYZ(i,n.x,n.y,n.z);
  }
  return geo;
}

export function keyboard(room:T.Group, shadow:T.Texture) {
  const board = group(room,.12,1.02,17.72);
  board.userData.detail = "keys";
  board.rotation.x = .068;
  board.rotation.y = .026;
  shade(room,shadow,[.1,.37,18],60,27);
  for(const x of [-14,-7,0,7,14]) shade(room,shadow,[x,.36,18.6],17,22);
  const shell = paint("#171820",.39,.42);
  box(board,shell,[0,0,0],[36,1.39,13.4],.22);
  box(board,paint("#08090c",.47),[0,.7,0],[35.88,.33,13.22],.105);
  box(board,paint("#33343a",.27,.7),[0,.89,0],[35.76,.094,13.05],.043);
  const caps:T.BufferGeometry[] = [];
  const switches:{x:number;z:number;column:number}[] = [];
  const legends = surface(2304,858, ctx => {
    ctx.fillStyle = "white";
    ctx.fillRect(0,0,2304,858);
    ctx.scale(64,64);
    ctx.translate(18,6.7);
    ctx.textAlign = "center";
    for(const [r,line] of rows.entries()) {
      let cursor = -17.43;
      const z = -5.42+r*1.94+(r ? .55 : 0);
      for(const key of line.split(" ")) {
        const [glyph,units] = key.split(":");
        const width = 1.9 * Number(units||1);
        const x = cursor + width/2;
        cursor += width;
        if(glyph==="_") continue;
        caps.push(keycap(x,z,width,r));
        switches.push({x,z,column:Math.floor((x+18)/6)});
        ctx.font = "600 "+(glyph.length>1 ? ".315" : ".446")+"px Arial";
        ctx.fillStyle = r<3 ? "#626974" : "#0f1017";
        ctx.fillText(glyph,x,z-.022,width-.54);
      }
    }
  });
  const lettering = surface(legends.image.width,legends.image.height, ctx=>{
    // Invert the legend mask on the dark rows for backlit lettering.
    ctx.filter="invert(1)";
    ctx.drawImage(legends.image,0,445,2304,413,0,445,2304,413);
  });
  const deck = surface(1440,536, ctx=>{
    ctx.fillStyle = "#101116";
    ctx.fillRect(0,0,1440,536);
    ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=.6;
    for(const {x,z,column} of switches) {
      const px = (18+x)*40, py = (6.7+z)*40;
      const gradient = ctx.createRadialGradient(px,py,2,px,py,54);
      const color = leds[column];
      gradient.addColorStop(0,color);
      gradient.addColorStop(.6,color+"84");
      gradient.addColorStop(1,color+"00");
      ctx.fillStyle = gradient;
      ctx.fillRect(px-54,py-54,108,108);
    }
  });
  plane(board,new T.MeshBasicMaterial({map:deck}),[0,.947,0],36,13.4,true);
  const sockets = switches.map(({x,z})=>new T.BoxGeometry(1.35,.36,1.36).translate(x,.99,z));
  mesh(board,mergeGeometries(sockets),paint("#353038",.51),[0,0,0]);
  const finish = new T.MeshStandardMaterial({
    map:legends,vertexColors:true,roughness:.55,emissiveMap:lettering,emissive:0xc3efef,emissiveIntensity:.68
  });
  mesh(board,mergeGeometries(caps),finish,[0,0,0]);
  box(board,shell,[14.85,1.29,.97],[5.55,.73,1.6],.17);
  label(board,"REDRAGON",[14.73,1.67,.98],4.27,.64,"#ed403b",true);
  for(const x of [16.88,17.15]) box(board,ink(x===16.88?"#63ffca":"#453441"),[x,1.67,1.38],[.14,.03,.11]);
  wire(room,"#15131a",.17,[-10,1.6,12],[-11,.8,8],[-13,.3,4],[-12,.3,-5],[-5,.34,-14],[9,.38,-16],[29,4,-18]);
}
