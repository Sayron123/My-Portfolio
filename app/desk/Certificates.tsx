import Image from "next/image";
import { ArrowUpRight, Award, Download } from "lucide-react";
import { certifications } from "../data/certification";
import { hackathons } from "../data/hackathon";
import s from "./screen.module.css";

const course = certifications.find(c => c.issuer === "DataCamp")!;
const event = hackathons.find(h => h.certificate === "/resume/IBMBOB.pdf")!;

// Use previews of the actual documents. The original PDFs load only on request.
export const documents = [
  { ...course, pdf: "/images/certificate.pdf", preview: "/desk/cert-datacamp.webp", width: 1100, height: 635 },
  { name: event.name, issuer: event.organizer, date: event.date, pdf: event.certificate!,
    preview: "/desk/cert-ibm.webp", width: 778, height: 1100, url: event.link },
];

export const otherCredentials = certifications.filter(c => c !== course);

export function Certificates({ selected, select }: { selected: string; select: (name: string) => void }) {
  const doc = documents.find(d => d.name === selected) ?? documents[0];
  return <>
    <div className={s.certificates}>
      <div className={s.documents}>
        {documents.map(d =>
          <button key={d.name} aria-pressed={doc === d} onClick={()=>select(d.name)}>
            <Image src={d.preview} width={d.width} height={d.height} alt="" unoptimized />
            <span>{d.issuer}<small>{d.date}</small></span>
          </button>
        )}
      </div>
      <a className={s.proof} href={doc.pdf} target="_blank" rel="noreferrer" aria-label={"Open " + doc.name + " PDF"}>
        <Image src={doc.preview} alt={doc.name} width={doc.width} height={doc.height} unoptimized />
      </a>
      <div className={s.certInfo}>
        <strong>{doc.name}</strong>
        <div>
          <a href={doc.pdf} download><Download size={17}/> PDF</a>
          {doc.url && <a href={doc.url} target="_blank" rel="noreferrer">{doc === documents[0] ? "Verify" : "Project"} <ArrowUpRight size={17}/></a>}
        </div>
      </div>
    </div>
    {otherCredentials.map(c =>
      <div key={c.name} className={s.credential}><Award size={20}/>{c.name}<time>{c.date}</time></div>
    )}
  </>;
}
