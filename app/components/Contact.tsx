"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import SectionTitle from "./motion/SectionTitle";

const email = "sayrondpabilando@gmail.com";

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error("Failed to send");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <section id="contact" className="split">
        <div>
          <SectionTitle>Get in touch</SectionTitle>
          <p className="copy">I’m open to full-stack roles and freelance projects. Tell me about your team or what you’d like to build.</p>
          <a className="text-link email" href={"mailto:" + email}><Mail size={19} /> {email}</a>
          <div className="flex gap-6">
            <a className="text-link" href="https://github.com/Sayron123" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>
            <a className="text-link" href="https://www.linkedin.com/in/sayron-pabilando-b747793a6" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16}/></a>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="contact-form" onInput={() => { if (status !== "sending") setStatus("idle"); }}>
          <label>Name<input name="name" autoComplete="name" required readOnly={status === "sending"} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required readOnly={status === "sending"} /></label>
          <label>Message<textarea name="message" rows={5} required readOnly={status === "sending"} /></label>
          <button className="btn primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"} <ArrowRight size={17} />
          </button>
          <div role="status">
            {status === "success" && "Message sent. Thanks for getting in touch!"}
            {status === "error" && <>I couldn’t receive your message. Please try again or <a className="underline" href={"mailto:" + email}>email me directly</a>.</>}
          </div>
        </form>
      </section>
      <footer>
        <span>© {new Date().getFullYear()} Sayron D. Pabilando</span>
        <a className="text-link" href="#hero">Back to top <ArrowUp size={16} /></a>
      </footer>
    </>
  );
}
