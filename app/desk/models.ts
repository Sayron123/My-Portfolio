import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Geometry is in centimetres. The desk surface is y = 0 and the display faces +z.
export type XYZ = [number, number, number];
export type Finish = T.Material | string;

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const root = new T.Group();
  root.position.set(x, y, z);
  parent.add(root);
  return root;
}

export function paint(color: string, roughness = .54, metalness = .06) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}

export function ink(color: string) {
  return new T.MeshBasicMaterial({ color, toneMapped: false });
}

export function mesh(parent: T.Object3D, geo: T.BufferGeometry, material: Finish, p: XYZ) {
  const obj = new T.Mesh(geo, typeof material === "string" ? paint(material) : material);
  obj.position.set(...p);
  obj.castShadow = obj.receiveShadow = obj.material instanceof T.MeshStandardMaterial;
  parent.add(obj);
  return obj;
}

export function box(parent: T.Object3D, material: Finish, p: XYZ, dimensions: XYZ, radius = 0) {
  const geo = radius ? new RoundedBoxGeometry(...dimensions, radius > .3 ? 3 : 1, radius)
    : new T.BoxGeometry(...dimensions);
  return mesh(parent, geo, material, p);
}

export function cylinder(parent: T.Object3D, material: Finish, p: XYZ, radius: number, h: number, front = false) {
  const obj = mesh(parent, new T.CylinderGeometry(radius, radius, h, 40), material, p);
  if (front) obj.rotation.x = Math.PI / 2;
  return obj;
}

export function oval(parent: T.Object3D, material: Finish, p: XYZ, size: XYZ) {
  const obj = mesh(parent, new T.SphereGeometry(1, 32, 20), material, p);
  obj.scale.set(...size);
  return obj;
}

export function wire(parent: T.Object3D, material: Finish, radius: number, ...path: XYZ[]) {
  const curve = new T.CatmullRomCurve3(path.map(coords => new T.Vector3(...coords)));
  return mesh(parent, new T.TubeGeometry(curve, 8 * path.length, radius, 8), material, [0, 0, 0]);
}

export function plane(parent: T.Object3D, material: T.Material, p: XYZ, w: number, h: number, floor = false) {
  const obj = mesh(parent, new T.PlaneGeometry(w, h), material, p);
  obj.castShadow = false;
  if (floor) obj.rotation.x = -Math.PI / 2;
  return obj;
}

export function surface(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function label(parent: T.Object3D, text: string, p: XYZ, width: number, height: number, color = "#abafb9", floor = false) {
  const w = Math.round(64 * width / height);
  const map = surface(w, 64, ctx => {
    ctx.fillStyle = color;
    ctx.font = "bold 54px Arial";
    ctx.textAlign = "center";
    ctx.fillText(text, w / 2, 51, w);
  });
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  return plane(parent, mat, p, width, height, floor);
}

export function grille(repeats: [number, number], color = "#39393e") {
  const map = surface(32, 32, ctx => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 32, 32);
    for (const [x,y] of [[0,0],[16,16],[32,0],[0,32],[32,32]]) {
      for (const offset of [2,0]) {
        ctx.fillStyle = offset ? "#80808a" : "#050508";
        ctx.beginPath();
        ctx.arc(x, y + offset, 8.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(...repeats);
  return new T.MeshStandardMaterial({ map, roughness: .52, metalness: .5, bumpMap: map, bumpScale: .05 });
}

// Soft contact shadows complement the oblique shadow cast by the key light.
export function falloff() {
  return surface(128, 128, ctx => {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, opacity] of [[0,1],[.25,.74],[.6,.25],[1,0]]) {
      grad.addColorStop(at, "rgba(255,255,255," + opacity + ")");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  });
}

export function shade(parent: T.Object3D, map: T.Texture, p: XYZ, w: number, depth: number, opacity = .9) {
  const mat = new T.MeshBasicMaterial({map, color: 0x040106, transparent: true, depthWrite: false, opacity});
  return plane(parent, mat, p, w, depth, true);
}

export function glow(parent: T.Object3D, map: T.Texture, p: XYZ, color: string, size: number, opacity: number) {
  const halo = new T.Sprite(new T.SpriteMaterial({
    color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  parent.add(halo);
  halo.position.set(...p);
  halo.scale.setScalar(size);
  return halo;
}

export function point(parent: T.Object3D, p: XYZ, color: string, power: number, distance: number) {
  const light = new T.PointLight(color, power, distance);
  parent.add(light);
  light.position.set(...p);
  return light;
}
