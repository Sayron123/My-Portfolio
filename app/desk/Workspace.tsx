"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Scan, Monitor } from "lucide-react";
import type { View } from "./camera";
import Desktop from "./Desktop";
import styles from "./screen.module.css";

type Room = Awaited<ReturnType<typeof import("./camera").createRoom>>;

export default function Workspace() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const camera = useRef<Room>(undefined);
  const [view,setView] = useState<View>("desk");
  const focused = view === "screen";
  const inspecting = view !== "desk" && !focused;
  const [state,setState] = useState<"loading" | "ready" | "flat">("loading");

  useEffect(()=>{
    let alive = true;
    const element = canvas.current!;
    function fallback() {
      if (!alive) return;
      camera.current?.destroy();
      camera.current = undefined;
      setView("screen");
      setState("flat");
    }
    element.addEventListener("webglcontextlost",fallback);
    import("./camera").then(async ({createRoom})=>{
      if (!alive) return;
      const room = await createRoom(element,screen.current!,()=>alive,setView);
      if (room) {
        camera.current = room;
        setState("ready");
      }
    }).catch(fallback);
    return ()=>{
      alive = false;
      element.removeEventListener("webglcontextlost",fallback);
      camera.current?.destroy();
      camera.current = undefined;
    };
  },[]);

  useEffect(()=>{
    if (state !== "ready") return;
    camera.current?.zoom(view);
    function changeView(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Escape") setView("desk");
      if (view !== "desk" || event.target instanceof HTMLInputElement) return;
      if (event.key.toLowerCase() === "k") setView("keys");
      if (event.key.toLowerCase() === "p") setView("pc");
      if (event.key.toLowerCase() === "g") setView("wall");
    }
    window.addEventListener("keydown",changeView);
    return ()=>window.removeEventListener("keydown",changeView);
  },[view,state]);

  return (
    <main className={styles.space} data-state={state} data-focused={focused} data-inspecting={inspecting}>
      <canvas ref={canvas} className={styles.scene} aria-hidden="true" />
      {state==="loading" && <div className={styles.loading}>
        <span role="status"><Monitor /> Loading Sayron’s desk…</span>
        <Link prefetch={false} href="/classic">Open the classic portfolio</Link>
      </div>}
      <div inert={inspecting}>
        <Desktop screen={screen} loaded={state!=="loading"} focus={()=>setView("screen")} />
      </div>
      {state==="ready" && (
        <button className={styles.zoom} onClick={()=>setView(view==="desk" ? "screen" : "desk")} aria-keyshortcuts={view==="desk"?"K P G":"Escape"}>
          {view!=="desk" ? <><ArrowLeft size={17}/> Back to desk</> : <><Scan size={18}/> Focus screen</>}
        </button>
      )}
    </main>
  );
}
