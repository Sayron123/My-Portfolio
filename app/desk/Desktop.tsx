import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, ChevronUp, Copy, Download, Check, ExternalLink, MapPin, Minus, Search, Square, Volume2, Wifi, X } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { LinkedInIcon } from "../components/LinkedIn/LinkedInIcon";
import { resume } from "../data/resume";
import { projects } from "../data/projects";
import { Certificates } from "./Certificates";
import { Browser, PortfolioSearch } from "./Search";
import { Signature } from "./Signature";
import s from "./screen.module.css";

export const apps = ["Résumé", "Projects", "GitHub", "Contact"] as const;
export type App = typeof apps[number] | "Search";
export type Launch = (app: App, target?: string) => void;
const pdf = "/resume/Pabilando_Resume.pdf";
const profile = "https://" + resume.contact.github;
const linkedin = "https://www.linkedin.com/in/sayron-pabilando-b747793a6";

function Icon({app}: {app: App}) {
  switch (app) {
    case "GitHub": return <SiGithub aria-hidden className={s.github} color="currentColor"/>;
    case "Projects": return <span className={s.folder} />;
    case "Résumé": return <span className={s.paper}><i/></span>;
    case "Contact": return <span className={s.mail} />;
    case "Search": return <Search/>;
  }
}

function Clock() {
  const [time,setTime] = useState(()=>new Date());
  useEffect(()=>{
    const interval = setInterval(()=>setTime(new Date()),10000);
    return ()=>clearInterval(interval);
  },[]);
  return <div className={s.clock}>
    <Wifi size={19}/><Volume2 size={19}/>
    <span>{time.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}<br/>{time.toLocaleDateString("en-US")}</span>
  </div>;
}

const sections = ["Experience","Skills","Education","Certificates"] as const;
function Resume({initial, focus}:{initial?:string; focus:()=>void}) {
  const [tab,setTab] = useState(initial?.startsWith("Certificates/") ? "Certificates" : initial || sections[0]);
  const [selection,select] = useState(initial?.slice("Certificates/".length) ?? "");
  const certificates = tab === "Certificates";
  const cv = useRef<HTMLDivElement>(null);
  const {education, skills} = resume;
  return <div className={s.cv} ref={cv} data-certificates={certificates}>
    <div className={s.identity}>
      <div className={s.avatar}><Image src="/desk/portrait.webp" alt="Sayron Pabilando" width={320} height={320} unoptimized /></div>
      <div>
        <h1>Sayron Pabilando</h1>
        <p>Full-Stack Developer</p>
        <span><MapPin size={17}/> Quezon City, Philippines</span>
      </div>
      <small>Open to work</small>
    </div>
    <div className={s.actions}>
      <a className={s.primary} href={pdf} download><Download/>Download résumé</a>
      <a href={profile} target="_blank" rel="noreferrer"><SiGithub aria-hidden color="currentColor"/>GitHub<ArrowUpRight/></a>
      <a href={"mailto:"+resume.contact.email}><Icon app="Contact"/>Email me</a>
    </div>
    <div className={s.tabs}>
      {sections.map(name=><button key={name} aria-pressed={tab===name} onClick={()=>{setTab(name); focus(); cv.current?.parentElement?.scrollTo(0,0);}}>{name}</button>)}
    </div>
    <div className={s.details}>
      {certificates && <Certificates selected={selection} select={select}/>}
      {tab==="Experience" && resume.workExperience.map(job=>
        <details key={job.company}>
          <summary><ChevronUp/><strong>{job.role}</strong><span>{job.company}</span><time>{job.period}</time></summary>
          {job.details.map(detail=><p key={detail}>{detail}</p>)}
        </details>
      )}
      {tab==="Skills" && <div className={s.skills}>{[...new Set(Object.values(skills).flat())].map(skill=><span key={skill}>{skill}</span>)}</div>}
      {tab==="Education" && <><strong>{education.degree}</strong><p>{education.school} · {education.period}</p><p>{education.thesis}</p></>}
    </div>
  </div>;
}

function Contact() {
  const [message,setMessage] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(resume.contact.email);
      setMessage("Copied");
    } catch {
      setMessage("Select the email address to copy it.");
    }
  }
  return <div className={s.list}>
    <h2>Get in touch</h2>
    <div className={s.row}><a href={"mailto:"+resume.contact.email}>{resume.contact.email}</a>
      <button onClick={copyEmail} aria-label="Copy email address">{message==="Copied" ? <Check/> : <Copy/>}</button></div>
    <span role="status">{message}</span>
    <a className={s.row} href={profile} target="_blank" rel="noreferrer"><SiGithub color="currentColor"/> {resume.contact.github}<ArrowUpRight/></a>
    <a className={s.row} href={linkedin} target="_blank" rel="noreferrer"><LinkedInIcon/>LinkedIn<ArrowUpRight/></a>
  </div>;
}

function Projects({initial}: {initial?: string}) {
  return <div className={s.list}>
    {projects.map(p=>
      <details key={p.slug} open={p.slug===initial} ref={node=>{
        if (node && p.slug===initial) node.parentElement!.parentElement!.scrollTop = node.offsetTop;
      }}>
        <summary><Image alt="" src={p.image} width={110} height={64} unoptimized/><div><strong>{p.title}</strong><p>{p.description}</p></div><ChevronUp/></summary>
        <p>{p.details}</p>
        <div className={s.row}><span>{p.techstack.join(" · ")}</span><a href={p.repoUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={17}/></a></div>
      </details>)}
  </div>;
}

type DesktopProps = { screen: RefObject<HTMLDivElement|null>; loaded:boolean; focus:()=>void };

export default function Desktop({screen,loaded,focus}:DesktopProps) {
  const [app,setApp] = useState<App|null>("Résumé");
  const [target,setTarget] = useState<string>();
  const [maximized,setMaximized] = useState(false);
  const [menu,setMenu] = useState(false);
  const [minimized,setMinimized] = useState(false);
  const start = useRef<HTMLDivElement>(null);
  const launch: Launch = (next,value)=>{
    setApp(next);
    setTarget(value);
    setMenu(false);
    setMinimized(false);
    focus();
  };
  useEffect(()=>{
    if (!menu) return;
    function dismiss(event:PointerEvent) {
      if (!start.current?.contains(event.target as Node)) setMenu(false);
    }
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[menu]);

  return <>
    <div className={s.panel} ref={screen}>
    <div className={s.desktop} data-open={!!app && !minimized} onKeyDown={event=>{
    if(event.key==="Escape" && menu) {event.preventDefault();setMenu(false);}
  }} onClick={event=>{if(event.target===event.currentTarget) focus();}}>
    <Signature />
    <div className={s.shortcuts}>
      {apps.map(name=><button key={name} aria-label={name} onClick={()=>launch(name)}><Icon app={name}/>{name}</button>)}
    </div>
    {app && <div className={s.window} key={app} data-maximized={maximized} hidden={minimized} onClick={focus}>
      <div className={s.title}>
        <Icon app={app}/> {app}
        <button onClick={()=>setMinimized(true)} aria-label="Minimize"><Minus/></button>
        <button onClick={()=>setMaximized(!maximized)} aria-label={maximized?"Restore size":"Maximize"}>{maximized?<Copy/>:<Square/>}</button>
        <button onClick={()=>{setMaximized(false);setApp(null);}} aria-label="Close window"><X/></button>
      </div>
      <div key={target} className={s.content}>
        {app==="Résumé" && <Resume initial={target} focus={focus}/>}
        {app==="Projects" && <Projects initial={target}/>}
        {app==="GitHub" && <Browser/>}
        {app==="Contact" && <Contact/>}
        {app==="Search" && <PortfolioSearch launch={launch}/>}
      </div>
    </div>}
    <div className={s.taskbar}>
      <div className={s.start} ref={start}>
        <button onClick={()=>{setMenu(!menu);focus();}} aria-label="Start" aria-expanded={menu}><span/></button>
        {menu && <div className={s.menu}>
          {apps.map(name=><button key={name} onClick={()=>launch(name)}><Icon app={name}/>{name}</button>)}
          <Link href="/classic" prefetch={false}><ExternalLink size={23}/>Classic portfolio</Link>
        </div>}
      </div>
      <button className={s.search} onClick={()=>launch("Search")}><Search/>Search</button>
      {apps.map(name=><button key={name} aria-label={"Open "+name} aria-pressed={app===name&&!minimized}
        onClick={()=>{
          if(name===app){setMinimized(!minimized);focus();}
          else launch(name);
        }}><Icon app={name}/></button>)}
      {loaded && <Clock/>}
    </div>
    </div>
    </div>
    {loaded && <div className={s.mobile}>
      <div><h2>Sayron Pabilando</h2><p>Full-Stack Developer</p></div>
      <nav aria-label="Quick access">{(["Résumé","Projects","GitHub","Search"] as const).map(name=>
        <button key={name} onClick={()=>launch(name)}><Icon app={name}/>{name}</button>
      )}</nav>
    </div>}
  </>;
}
