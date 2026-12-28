import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { assemble, screen } from "./desk";

const mix = T.MathUtils.lerp;

// Project the HTML desktop with the exact same view and projection as the bezel.
// Browser-native text selection, links, scrolling and keyboard input stay intact.
function project(camera: T.PerspectiveCamera, node: HTMLElement, w: number, h: number) {
  const pixel = screen.width / 1536;
  const world = new T.Matrix4().makeScale(pixel,-pixel,1);
  world.setPosition(-screen.width/2,screen.y+screen.height/2,.081);
  const frame = new T.Matrix4().set(
    w/2, 0, 0, w/2,
    0, -h/2, 0, h/2,
    0, 0, 1, 0,
    0, 0, 0, 1
  );
  frame.multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(world);
  const m = frame.elements;
  frame.multiplyScalar(1/m[15]);
  m[2] = m[6] = m[8] = m[9] = m[11] = m[14] = 0;
  m[10] = 1;
  node.style.transform = "matrix3d(" + m.join(",") + ")";
}

export type View = "desk" | "screen" | "keys" | "pc" | "wall";

const details = {
  keys: { from: new T.Vector3(6,42,54), to: new T.Vector3(5.1,2,17.6), height:24, width:54, distance:54 },
  pc: { from: new T.Vector3(16,30,27), to: new T.Vector3(40.6,24.9,-.3), height:28.3, width:38, distance:38 },
  wall: { from: new T.Vector3(-42,26,18), to: new T.Vector3(-47.5,23.6,-22), height:51, width:26, distance:40 },
};

export async function createRoom(canvas: HTMLCanvasElement, panel: HTMLElement, alive: () => boolean, show: (view:View)=>void) {
  const loader = new T.TextureLoader();
  const urls = ["window","wood","mat","board","backplate","snapshot"].map(name=>"/desk/"+name+".webp");
  urls.push("/images/chibi-hello.png");
  const maps = await Promise.all(urls.map(url=>loader.loadAsync(url)));
  if (!alive()) return;
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
  const camera = new T.PerspectiveCamera(34,1,.5,250);
  const scene = new T.Scene();
  scene.background = new T.Color("#100f15");
  const studio = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const env = generator.fromScene(studio,.03);
  scene.environment = env.texture;
  scene.environmentIntensity = .145;
  studio.dispose();
  generator.dispose();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  for(const map of maps) {
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  }
  const room = new T.Group();
  scene.add(room);
  const blades = assemble(room,maps);
  // Only the hardware and the prints and instrument can trigger close-ups.
  const interactive = room.children.filter(part=>part.userData.detail);
  const raycaster = new T.Raycaster();
  const at = new T.Vector2();
  function hit(e:MouseEvent): View | undefined {
    if(view !== "desk") return "desk";
    at.set(2*e.clientX/w-1,1-2*e.clientY/h);
    raycaster.setFromCamera(at,camera);
    const first = raycaster.intersectObjects(interactive,true)[0];
    if(!first) return;
    let node = first.object;
    while (node.parent && node.parent !== room) node = node.parent;
    return node.userData.detail;
  }
  function inspect(e:MouseEvent) {
    const next = hit(e);
    if (next) show(next);
  }
  let view: View = "desk";
  let closeup: keyof typeof details = "keys";
  let detail = 0;
  let inspectTarget = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0, h = 0, frame = 0, last = 0, focus = 0, target = 0;
  const pointer = new T.Vector2();
  const eye = new T.Vector2();
  function aim() {
    const ratio = w/h;
    const portrait = ratio < 1.05;
    // Fit the tower's glass side and microphone even in a narrow preview pane.
    const center = mix(2.9,3.9,T.MathUtils.smoothstep(ratio,1.45,1.76));
    const dx = eye.x * (1-focus-detail);
    const dy = eye.y * (1-focus-detail);
    const distance = mix(95,52,focus);
    const extent = mix(Math.max(60.2,104/ratio), Math.max(35.6,57.7/ratio), focus);
    const shot = details[closeup];
    const lens = mix(extent/distance,Math.max(shot.height,shot.width/ratio)/shot.distance,detail);
    camera.fov = T.MathUtils.radToDeg(2*Math.atan(lens/2));
    camera.aspect = ratio;
    camera.position.set(mix(1.65,0,focus) + dx*2.1,mix(34,screen.y,focus) + dy*1.23,distance);
    const look = new T.Vector3(mix(center,0,focus)+dx*.29, mix(17.8,screen.y,focus)+dy*.23,0);
    if(detail>0) {
      camera.position.lerp(shot.from,detail);
      look.lerp(shot.to,detail);
    }
    camera.lookAt(look);
    // Leave room for the touch shortcuts beneath the scene on tall screens.
    if(portrait) camera.setViewOffset(w,h,0,h*.042*(1-detail),w,h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    project(camera,panel,w,h);
  }

  function queue() {
    if(!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const moving = detail!==inspectTarget || Math.abs(focus-target) > .0001 || eye.distanceToSquared(pointer) > .00001;
    if(!moving && (motion.matches || target === 1 || (detail===1 && closeup!=="pc"))) return;
    if(!moving && now-last < 42) return queue();
    const dt = Math.min(.08,(now-last)/1000);
    last = now;
    eye.lerp(pointer, motion.matches ? 1 : 1-Math.exp(-6*dt));
    focus = mix(focus,target, motion.matches ? 1 : 1-Math.exp(-9*dt));
    detail = mix(detail,inspectTarget,motion.matches ? 1 : 1-Math.exp(-8*dt));
    if (Math.abs(detail-inspectTarget)<.001) detail = inspectTarget;
    if (Math.abs(focus-target)<.001) focus = target;
    if (!motion.matches) blades.rotation.z -= 3.9*dt;
    if (moving) aim();
    renderer.render(scene,camera);
    queue();
  }
  function resize() {
    w = Math.max(1,canvas.clientWidth);
    h = Math.max(1,canvas.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,2300/Math.max(w,h)));
    renderer.setSize(w,h,false);
    aim();
    renderer.render(scene,camera);
  }
  function move(event: PointerEvent) {
    if (event.target===canvas && event.pointerType==="mouse") {
      const hover = hit(event);
      canvas.style.cursor = hover === "desk" ? "zoom-out" : hover ? "zoom-in" : "";
    }
    if (motion.matches || event.pointerType !== "mouse" || view!=="desk") return;
    pointer.set(event.clientX/w*2-1,1-event.clientY/h*2);
    queue();
  }
  const watch = new ResizeObserver(resize);
  resize();
  watch.observe(canvas);
  canvas.addEventListener("click",inspect);
  window.addEventListener("pointermove",move);
  document.addEventListener("visibilitychange",queue);
  motion.addEventListener("change",queue);
  queue();
  return {
    zoom(next: View) {
      view = next;
      target = Number(next==="screen");
      inspectTarget = 0;
      if(next!=="desk" && next!=="screen") {
        closeup = next;
        inspectTarget = 1;
      }
      canvas.style.cursor = next==="desk" ? "" : "zoom-out";
      pointer.set(0,0);
      queue();
    },
    destroy() {
      watch.disconnect();
      canvas.removeEventListener("click",inspect);
      window.removeEventListener("pointermove",move);
      document.removeEventListener("visibilitychange",queue);
      motion.removeEventListener("change",queue);
      cancelAnimationFrame(frame);
      scene.traverse(o=>{
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.emissiveMap?.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
    }
  };
}
