import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowUpRight, BookOpen, ChevronUp, ExternalLink, Globe, Images,
  LayoutGrid, Music2, Package, PanelsTopLeft, RotateCw,
} from "lucide-react";
import { projects } from "../data/projects";
import { jubeline, ryu, sites, sukat } from "./projectSites";
import s from "./screen.module.css";
import p from "./projects.module.css";

const tabs = [...sites, { slug: "all", title: "All projects" }] as const;
type Tab = typeof tabs[number]["slug"];
const icons = { jubeline: Music2, sukat: Package, ryuwanshoy: BookOpen, all: LayoutGrid };
const external = { target: "_blank", rel: "noopener noreferrer" };

function SukatPreview() {
  const how = useRef<HTMLElement>(null);
  return <article className={p.sukat}>
    <header>
      <a {...external} href={sukat.url}><Package size={23}/>Sukat</a>
      <button onClick={() => how.current?.scrollIntoView({ block: "nearest" })}>How it works</button>
      <a {...external} href={sukat.url}>Install <ArrowUpRight size={16}/></a>
    </header>
    <a {...external} href={sukat.url}>
      <picture>
        <source media="(max-width: 620px)" srcSet="/desk/projects/sukat-mobile.jpg" width={410} height={825}/>
        <Image src="/desk/projects/sukat.jpg" unoptimized width={1366} height={669}
          alt="Sukat updates shop inventory from receipts and supplier lists. Open the install page."/>
      </picture>
    </a>
    <section ref={how}>
      <h2>How it works</h2>
      <ol>
        <li><strong>Take a photo</strong>Snap a receipt or a handwritten supplier list.</li>
        <li><strong>Check the scan</strong>Review the products, quantities and prices Sukat picked out.</li>
        <li><strong>Update stock</strong>Confirm the delivery to update the store’s inventory.</li>
      </ol>
    </section>
  </article>;
}

const scenes = [
  ["Illustrations", "illustrations", "A full-color comic illustration", "posts"],
  ["Chapters", "chapters", "Latest chapters and a shortcut to continue reading", "comics"],
  ["Publishing", "dashboard", "The creator dashboard for publishing a series or chapter", ""],
] as const;

function RyuPreview() {
  const [scene, show] = useState(0);
  const [, image, alt, path] = scenes[scene];
  return <article className={p.ryu}>
    <header>
      <a {...external} href={ryu.url}>Ryuwanshoy</a>
      <a {...external} href={ryu.url+"comics"}>Comics <ArrowUpRight size={16}/></a>
      <a {...external} href={ryu.url+"posts"}>Illustrations <ArrowUpRight size={16}/></a>
    </header>
    <div className={p.spread}>
      <a {...external} href={ryu.url}>
        <Image src={ryu.image} unoptimized width={820} height={540} alt="Visit Ryuwanshoy for original Filipino comics and artwork"/>
      </a>
      <div>
        <div className={p.choices}>
          {scenes.map(([label], index) =>
            <button key={label} aria-pressed={scene===index} onClick={() => show(index)}>{label}</button>)}
        </div>
        <a {...external} href={ryu.url+path}>
          <Image src={"/desk/projects/"+image+".jpg"} unoptimized width={850} height={478} alt={alt}/>
        </a>
      </div>
    </div>
    <section>
      <h2>Behind the project</h2>
      <p>{ryu.details}</p>
      <a {...external} href={ryu.url}>Visit Ryuwanshoy <ArrowUpRight size={18}/></a>
    </section>
  </article>;
}

function Directory({initial, select}: {initial?: string; select: (tab:Tab)=>void}) {
  const match = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    match.current?.scrollIntoView({ block:"nearest" });
  }, []);
  return <div className={s.list}>
    <h2>All projects</h2>
    <button className={s.row} onClick={()=>select("jubeline")}>
      <Image alt="" src={jubeline.image} width={110} height={64} unoptimized/>
      <div><strong>{jubeline.title}</strong><p>{jubeline.description}</p></div>
      <PanelsTopLeft size={19}/>
    </button>
    {projects.map(project => {
      const site = sites.find(item => item.slug === project.slug);
      return <details key={project.slug} open={project.slug===initial} ref={project.slug===initial ? match : null}>
        <summary><Image alt="" src={project.image} width={110} height={64} unoptimized/>
          <div><strong>{project.title}</strong><p>{project.description}</p></div><ChevronUp/>
        </summary>
        <p>{project.details}</p>
        <div className={s.row}>
          <span>{project.techstack.join(" · ")}</span>
          {site && <button className={p.jump} onClick={()=>select(site.slug)}>View tab <PanelsTopLeft size={17}/></button>}
          <a href={project.repoUrl} {...external}>GitHub <ExternalLink size={17}/></a>
        </div>
      </details>;
    })}
  </div>;
}

export function ProjectBrowser({initial, controls}: {initial?:string; controls:ReactNode}) {
  const first = initial ? tabs.find(t => t.slug === initial)?.slug ?? "all" : "jubeline";
  const [active, setActive] = useState<Tab>(first);
  // Keep each visited page mounted so switching tabs preserves its scroll position.
  const [visited, setVisited] = useState<Tab[]>([first]);
  const [snapshot, setSnapshot] = useState(() => !navigator.onLine);
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const tablist = useRef<HTMLDivElement>(null);
  const site = sites.find(t => t.slug === active);
  const live = active === "jubeline" && !snapshot;

  function select(slug: Tab) {
    if (!visited.includes(slug)) setVisited([...visited, slug]);
    setActive(slug);
    tablist.current?.querySelector<HTMLButtonElement>("#tab-"+slug)?.focus({preventScroll:true});
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex(t => t.slug === active);
    const next = { ArrowLeft: index-1, ArrowRight: index+1, Home:0, End:tabs.length-1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(tabs[(next+tabs.length)%tabs.length].slug);
  }

  return <div className={p.browser}>
    <div className={p.top}>
      <div ref={tablist} className={p.tabs} role="tablist" aria-label="Projects" onKeyDown={navigate}>
        {tabs.map(({slug,title}) => {
          const Icon = icons[slug];
          return <button key={slug} role="tab" id={"tab-"+slug} aria-controls={"page-"+slug}
            tabIndex={active===slug ? 0 : -1} aria-selected={active===slug} onClick={()=>select(slug)}>
            <Icon size={18} data-icon={slug}/><span>{title}</span>
          </button>;
        })}
      </div>
      <div className={p.windowActions}>{controls}</div>
      {site && <div className={p.toolbar}>
        {live && <button aria-label="Reload Jubeline home" title="Reload Jubeline home"
          onClick={()=>{setVersion(version+1); setLoaded(false);}}><RotateCw size={16}/></button>}
        <div className={p.address}>
          <Globe size={15}/><span>{site.url.replace("https://","").replace(/\/$/,"")}</span>
          <small data-live={live}>{live ? (loaded ? "Live" : "Loading…") : "Preview"}</small>
        </div>
        {active==="jubeline" && <button title={snapshot ? "Show live site" : "Show saved preview"}
          aria-label={snapshot ? "Show live site" : "Show saved preview"} onClick={()=>{setLoaded(false); setSnapshot(!snapshot);}}>
          {snapshot ? <Globe size={18}/> : <Images size={18}/>}
        </button>}
        <a href={site.url} {...external}>Open site <ArrowUpRight size={17}/></a>
      </div>}
    </div>
    {tabs.map(({slug}) => <div key={slug} id={"page-"+slug} role="tabpanel" aria-labelledby={"tab-"+slug}
      hidden={slug!==active} tabIndex={0} className={p.page}>
      {visited.includes(slug) && <>
        {slug==="jubeline" && <>
          {(snapshot || !loaded) && <a href={jubeline.url} {...external}>
            <Image src={jubeline.image} alt="Jubeline music player and download options. Open the website."
              unoptimized width={1366} height={2538}/>
          </a>}
          {!snapshot && <div className={p.live} hidden={!loaded}>
            <iframe key={version} src={jubeline.url} title="Jubeline website"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="strict-origin-when-cross-origin" onLoad={()=>setLoaded(true)}/>
          </div>}
        </>}
        {slug==="sukat" && <SukatPreview/>}
        {slug==="ryuwanshoy" && <RyuPreview/>}
        {slug==="all" && <Directory initial={initial} select={select}/>}
      </>}
    </div>)}
  </div>;
}
