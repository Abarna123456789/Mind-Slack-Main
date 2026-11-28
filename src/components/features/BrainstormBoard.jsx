"use client";

import { ChevronUp, MessageSquare, Plus } from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Field, Modal, ProgressBar } from "@/components/ui";
import { IDEAS, getUser } from "@/lib/data";

const STATUS = ["New", "Under Review", "Approved", "In Progress", "Rejected"];
const tone = (s) => (s === "Approved" ? "green" : s === "Rejected" ? "red" : s === "In Progress" ? "purple" : s === "Under Review" ? "lavender" : "grey");

export default function BrainstormBoard({ canManage, meId }) {
  const [ideas, setIdeas] = useState(IDEAS);
  const [voted, setVoted] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Process", tags: "" });

  const vote = (id) => {
    const has = voted.includes(id);
    setVoted(has ? voted.filter((v) => v !== id) : [...voted, id]);
    setIdeas(ideas.map((i) => (i.id === id ? { ...i, votes: i.votes + (has ? -1 : 1) } : i)));
  };

  const add = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setIdeas([{ id: `i${Date.now()}`, title: form.title, description: form.description, authorId: meId, category: form.category, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean), votes: 0, comments: 0, status: "New", progress: 0 }, ...ideas]);
    setOpen(false);
    setForm({ title: "", description: "", category: "Process", tags: "" });
  };

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Share an idea</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {ideas.map((i) => {
          const a = getUser(i.authorId);
          return (
            <div key={i.id} className="card flex gap-4 p-5">
              <button onClick={() => vote(i.id)} className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl border font-bold transition ${voted.includes(i.id) ? "border-brand-primary bg-brand-primary text-white" : "border-brand-border bg-brand-lavender/50 text-brand-text hover:border-brand-primary"}`} aria-label="Vote">
                <ChevronUp size={18} />{i.votes}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={tone(i.status)}>{i.status}</Badge>
                  <Badge>{i.category}</Badge>
                </div>
                <h3 className="mt-2 font-bold leading-snug text-brand-text">{i.title}</h3>
                <p className="mt-1 text-sm text-brand-muted">{i.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{i.tags.map((t) => <span key={t} className="text-xs font-medium text-brand-primary">#{t}</span>)}</div>
                {i.status !== "New" && <div className="mt-3"><ProgressBar value={i.progress} /></div>}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-brand-muted"><Avatar name={a?.name || "?"} size={24} />{a?.name}</div>
                  <span className="flex items-center gap-1 text-xs text-brand-muted"><MessageSquare size={13} />{i.comments}</span>
                </div>
                {canManage && (
                  <select className="mt-3 w-full rounded-lg border border-brand-border bg-white px-2 py-1.5 text-xs font-medium text-brand-text" value={i.status} onChange={(e) => setIdeas(ideas.map((x) => (x.id === i.id ? { ...x, status: e.target.value } : x)))}>
                    {STATUS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Share a new idea">
        <form onSubmit={add} className="space-y-4">
          <Field label="Idea title"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Description"><textarea className="input min-h-24" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category"><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Process", "Product", "Marketing", "HR", "Culture"].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Tags (comma separated)"><input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></Field>
          </div>
          <button className="btn-primary w-full">Post idea</button>
        </form>
      </Modal>
    </div>
  );
}
