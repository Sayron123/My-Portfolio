"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const prompts = ["What did Sayron build for Ryuwanshoy?", "What’s his experience with Python?"];

export default function Chat({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      panel.current?.showModal();
      field.current?.focus();
    } else panel.current?.close();
  }, [isOpen]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, isLoading, isOpen]);

  async function send(question: string) {
    const message = question.trim();
    if (!message || isLoading) return;
    setMessages(prev => [...prev, { role: "user", content: message }]);
    setInput("");
    setIsLoading(true);
    field.current?.focus();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error("Chat unavailable");
      const { reply } = await res.json();
      if (!reply) throw new Error("Missing reply");
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I couldn’t get a reply. Please try again or contact Sayron by email." }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <dialog className="chat" aria-labelledby="chat-title" ref={panel} onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="chat-inner">
        <div className="dialog-tools">
          <h2 className="hand" id="chat-title">Ask about Sayron</h2>
          <button className="icon-btn ml-auto" aria-label="Close chat" onClick={onClose}><X size={21} /></button>
        </div>
        <div className="chat-log" role="log" aria-label="Chat messages" ref={log}>
          <p>I’m Sayron’s AI assistant. Ask me about his projects, experience or skills.</p>
          {!messages.length && prompts.map(prompt => (
            <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>
          ))}
          {messages.map((message, i) => (
            <p key={i} className={message.role}>{message.content}</p>
          ))}
          {isLoading && <span>Thinking…</span>}
        </div>
        <form onSubmit={e => { e.preventDefault(); send(input); }}>
          <input ref={field} type="text" value={input} onChange={e => setInput(e.target.value)}
            aria-label="Question for Sayron’s assistant" placeholder="Ask a question…" />
          <button disabled={isLoading || !input.trim()} aria-label="Send question" className="icon-btn primary">
            <ArrowUp size={20} />
          </button>
        </form>
      </div>
    </dialog>
  );
}
