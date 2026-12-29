import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, Search } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { documents, otherCredentials } from "./Certificates";
import { projects } from "../data/projects";
import { jubeline } from "./projectSites";
import { resume } from "../data/resume";
import type { App, Launch } from "./Desktop";
import s from "./screen.module.css";

const matches = (value:string, query:string) => query.trim().toLowerCase().split(/\s+/).every(word => value.toLowerCase().includes(word));

function Field({hint, value, change, submit}:{hint:string; value:string; change:(input:string)=>void; submit?:()=>void}) {
  return <label className={s.field}><Search/>
    <input autoFocus type="search" aria-label={hint} placeholder={hint} value={value} onChange={e=>change(e.target.value)} onKeyDown={e=>{
      if (e.key === "Enter" && !e.nativeEvent.isComposing) submit?.();
    }}/>
  </label>;
}

type Result = {name:string; app:App; target?:string; text?:string};
const index: Result[] = [
  {name:"Résumé",app:"Résumé",text:resume.name+" resume PDF full-stack developer"},
  {name:"GitHub",app:"GitHub",text:resume.contact.github+" repos code"},
  {name:"Contact",app:"Contact",text:resume.contact.email+" email LinkedIn"},
  ...documents.map(d=>({name:d.name, app:"Résumé" as const, target:"Certificates/"+d.name, text:d.issuer+" "+d.date+" PDF certification"})),
  ...otherCredentials.map(c=>({name:c.name, app:"Résumé" as const, target:"Certificates", text:[c.issuer,c.date,"certification"].join(" ")})),
  {name:"Projects",app:"Projects",target:"all",text:"portfolio websites"},
  {name:jubeline.title,app:"Projects",target:jubeline.slug,text:jubeline.description},
  ...projects.map(p=>({name:p.title,app:"Projects" as const,target:p.slug,text:[p.category,p.description,p.details,...p.techstack].join(" ")})),
  ...resume.workExperience.map(job=>({name:job.company,app:"Résumé" as const,target:"Experience",text:job.role+" "+job.focus})),
  {name:"Education",app:"Résumé",target:"Education",text:Object.values(resume.education).join(" ")},
  ...Array.from(new Set(Object.values(resume.skills).flat())).map(name=>({name,app:"Résumé" as const,target:"Skills"})),
];

export function PortfolioSearch({launch}:{launch:Launch}) {
  const [q,setQ] = useState("");
  const rows = index.filter(r=>matches([r.name,r.text,r.app,r.target].join(" "),q));
  return <div className={s.list}>
    <Field hint="Search projects, skills and experience" value={q} change={setQ} submit={()=>{if(rows[0]) launch(rows[0].app,rows[0].target);}}/>
    {rows.map(r=><button key={r.app+r.name} className={s.row} onClick={()=>launch(r.app,r.target)}>
      {r.name}<span>{r.target?.startsWith("Certificates") ? "Certificate" : r.target==="Skills" ? "Skills" : r.app === r.name ? "App" : r.app}</span><ChevronRight size={19}/>
    </button>)}
    {!rows.length && <p role="status">No matches. Try “Python” or “Guardner”.</p>}
  </div>;
}

const owner = resume.contact.github.split("/").pop();
type Repo = {name:string; description:string|null; language:string|null; html_url:string};
const saved = projects.filter(p=>p.repoUrl.startsWith("https://"+resume.contact.github+"/")).map(p=>({
  name:p.repoUrl.split("/").pop()!, description:p.description,language:p.techstack.join(" · "),html_url:p.repoUrl
}));

export function Browser() {
  const [q,setQ] = useState("");
  const [repos,setRepos] = useState<Repo[]>(saved);
  const [status,setStatus] = useState("Loading public repositories…");
  useEffect(()=>{
    const controller = new AbortController();
    async function load() {
      const all: Repo[] = [];
      for(let page=1; ; page++) {
        const res = await fetch("https://api.github.com/users/"+owner+"/repos?per_page=100&sort=pushed&page="+page,{signal:controller.signal});
        if (!res.ok) throw Error();
        const data: Repo[] = await res.json();
        all.push(...data);
        if(data.length<100) break;
      }
      setRepos(all);
      setStatus("");
    }
    load().catch(()=>{if(!controller.signal.aborted) setStatus("GitHub is unavailable. Showing saved portfolio links.");});
    return ()=>controller.abort();
  },[]);
  const rows = repos.filter(r=>matches([r.name,r.language,r.description].join(" "),q));
  return <div className={s.list}>
    <a className={s.owner} href={"https://"+resume.contact.github} target="_blank" rel="noreferrer"><SiGithub color="currentColor"/>{owner}<ArrowUpRight size={21}/></a>
    <Field hint="Search repositories" value={q} change={setQ}/>
    <p role="status">{status || (rows.length===0 ? "No repositories match that search." : rows.length+" "+(rows.length===1?"repository":"repositories"))}</p>
    {rows.map(repo=><a className={s.row} key={repo.name} href={repo.html_url} target="_blank" rel="noreferrer">
      <div><strong>{repo.name}</strong><p>{repo.description || repo.language}</p></div><ArrowUpRight/>
    </a>)}
  </div>;
}
