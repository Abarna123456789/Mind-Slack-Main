"use client";

import {
  ArrowLeft,
  Check,
  CheckCheck,
  FileText,
  Film,
  Hash,
  Image as ImageIcon,
  Link2,
  Paperclip,
  Pencil,
  Reply,
  Search,
  Send,
  Smile,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/ui";
import { useCurrentUser } from "@/lib/auth";
import { CHANNELS, CHANNEL_MESSAGES, DEMO_USERS, DM_MESSAGES, getUser } from "@/lib/data";

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "✅"];

function renderText(text) {
  return text.split(/(@\w+)/g).map((part, i) =>
    part.startsWith("@") ? (
      <span key={i} className="rounded bg-brand-lavender px-1 font-semibold text-brand-primary">{part}</span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function AttachmentChip({ a }) {
  const Icon = a.kind === "image" ? ImageIcon : a.kind === "video" ? Film : a.kind === "link" ? Link2 : FileText;
  return (
    <div className="mt-2 flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-xs text-brand-text">
      <Icon size={16} className="text-brand-primary" />
      <span className="truncate font-medium">{a.name}</span>
      {a.size && <span className="text-brand-muted">{a.size}</span>}
    </div>
  );
}

/**
 * Shared chat UI used by Admin and Employee pages.
 * mode="channels" -> channel list (group chat / announcements); mode="dm" -> direct messages.
 */
export default function ChatView({
  mode,
  onlyAnnouncements = false,
  canPostAnnouncements = true,
  channelIds,
}) {
  const me = useCurrentUser();
  const [store, setStore] = useState(() => ({
    ...Object.fromEntries(Object.entries(CHANNEL_MESSAGES).map(([k, v]) => [`c:${k}`, v])),
    ...Object.fromEntries(Object.entries(DM_MESSAGES).map(([k, v]) => [`d:${k}`, v])),
  }));

  const convs = useMemo(() => {
    if (mode === "dm") {
      return DEMO_USERS.filter((u) => u.id !== me?.id && u.approved).map((u) => ({
        id: `d:${u.id}`, title: u.name, subtitle: u.designation, unread: u.id === "u2" ? 1 : 0, userId: u.id,
      }));
    }
    return CHANNELS.filter((c) => (onlyAnnouncements ? c.type === "announcement" : c.type !== "announcement"))
      .filter((c) => !channelIds || channelIds.includes(c.id))
      .map((c) => ({ id: `c:${c.id}`, title: c.name, subtitle: c.description, unread: c.unread }));
  }, [mode, onlyAnnouncements, channelIds, me?.id]);

  const [activeId, setActiveId] = useState(null);
  const [showList, setShowList] = useState(true);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [pickerFor, setPickerFor] = useState(null);
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!activeId && convs.length) setActiveId(convs[0].id);
  }, [convs, activeId]);

  const active = convs.find((c) => c.id === activeId);
  const messages = (activeId && store[activeId]) || [];
  const shown = query ? messages.filter((m) => m.text.toLowerCase().includes(query.toLowerCase())) : messages;
  const readonly = onlyAnnouncements && !canPostAnnouncements;

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages.length, activeId]);

  const update = (id, fn) => setStore((s) => ({ ...s, [id]: fn(s[id] || []) }));

  const send = (attachment) => {
    if (!me || !activeId || (!text.trim() && !attachment)) return;
    if (editing) {
      update(activeId, (ms) => ms.map((m) => (m.id === editing ? { ...m, text, edited: true } : m)));
      setEditing(null);
      setText("");
      return;
    }
    const msg = {
      id: `m${Date.now()}`, senderId: me.id, text: text.trim() || (attachment ? "Shared an attachment" : ""),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      reactions: [], replyTo: replyTo?.id, attachment,
    };
    update(activeId, (ms) => [...ms, msg]);
    setText("");
    setReplyTo(null);
    if (mode === "dm" && active?.userId) {
      setTyping(true);
      const uid = active.userId;
      const cid = activeId;
      setTimeout(() => {
        setTyping(false);
        update(cid, (ms) => [...ms, { id: `r${Date.now()}`, senderId: uid, text: "Got it, thanks! 👍", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), reactions: [] }]);
      }, 1800);
    }
  };

  const react = (mid, emoji) => {
    if (!activeId) return;
    update(activeId, (ms) =>
      ms.map((m) => {
        if (m.id !== mid) return m;
        const ex = m.reactions.find((r) => r.emoji === emoji);
        return { ...m, reactions: ex ? m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r)) : [...m.reactions, { emoji, count: 1 }] };
      })
    );
    setPickerFor(null);
  };

  if (!me) return null;

  return (
    <div className="card flex h-[calc(100vh-9.5rem)] min-h-[480px] overflow-hidden">
      {/* Secondary workspace sidebar */}
      <div className={`${showList ? "flex" : "hidden"} w-full flex-col border-r border-brand-border bg-brand-lavender md:flex md:w-80`}>
        <div className="border-b border-brand-border p-4">
          <h2 className="mb-3 font-bold text-brand-deep">{mode === "dm" ? "Direct Messages" : onlyAnnouncements ? "Announcements" : "Channels & Groups"}</h2>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input className="input !pl-9" placeholder="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {convs.map((c) => {
            const selected = c.id === activeId;
            return (
              <button
                key={c.id}
                onClick={() => { setActiveId(c.id); setShowList(false); setReplyTo(null); setEditing(null); }}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${selected ? "bg-brand-primary/15 text-brand-deep" : "hover:bg-white/70"}`}
              >
                {c.userId ? (
                  <Avatar name={c.title} presence={getUser(c.userId)?.presence} />
                ) : (
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${selected ? "bg-brand-primary text-white" : "border border-brand-border bg-white text-brand-primary"}`}>
                    <Hash size={16} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-brand-text">{c.title}</div>
                  <div className="truncate text-xs text-brand-muted">{c.subtitle}</div>
                </div>
                {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-primary px-1.5 text-[11px] font-bold text-white">{c.unread}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation panel */}
      <div className={`${showList ? "hidden" : "flex"} min-w-0 flex-1 flex-col bg-white md:flex`}>
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-brand-border bg-white px-4 py-3">
              <button className="rounded-lg p-1.5 text-brand-text hover:bg-brand-lavender md:hidden" onClick={() => setShowList(true)} aria-label="Back"><ArrowLeft size={18} /></button>
              {active.userId ? (
                <Avatar name={active.title} presence={getUser(active.userId)?.presence} />
              ) : (
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-lavender text-brand-primary"><Hash size={16} /></div>
              )}
              <div className="min-w-0">
                <div className="truncate font-bold text-brand-text">{active.title}</div>
                <div className="truncate text-xs text-brand-muted">
                  {typing ? "typing..." : active.userId ? getUser(active.userId)?.presence : active.subtitle}
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-brand-bg p-4">
              {shown.length === 0 && <div className="grid h-full place-items-center text-sm text-brand-muted">No messages yet. Say hello 👋</div>}
              {shown.map((m) => {
                const mine = m.senderId === me.id;
                const sender = getUser(m.senderId);
                const parent = m.replyTo ? messages.find((x) => x.id === m.replyTo) : undefined;
                return (
                  <div key={m.id} className={`group flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
                    <Avatar name={sender?.name || "?"} size={32} />
                    <div className={`max-w-[80%] ${mine ? "items-end" : ""}`}>
                      <div className={`mb-1 flex items-center gap-2 text-xs text-brand-muted ${mine ? "justify-end" : ""}`}>
                        <b className="text-brand-text">{mine ? "You" : sender?.name}</b> {m.time}
                      </div>
                      <div className={`relative rounded-2xl border border-brand-border px-4 py-2.5 text-sm text-brand-text ${mine ? "rounded-tr-sm bg-brand-lavender" : "rounded-tl-sm bg-white"}`}>
                        {parent && <div className="mb-2 rounded-lg border-l-4 border-brand-primary bg-brand-bg px-2 py-1 text-xs text-brand-muted">{parent.text.slice(0, 70)}</div>}
                        {m.deleted ? <i className="text-brand-muted">This message was deleted</i> : <>{renderText(m.text)}{m.edited && <span className="ml-1 text-[10px] text-brand-muted">(edited)</span>}</>}
                        {!m.deleted && m.attachment && <AttachmentChip a={m.attachment} />}
                        {mine && <span className="ml-2 inline-block align-middle">{m.read ? <CheckCheck size={14} className="text-brand-primary" /> : <Check size={14} className="text-brand-muted" />}</span>}

                        {!m.deleted && (
                          <div className={`absolute -top-3 hidden gap-0.5 rounded-lg border border-brand-border bg-white p-0.5 text-brand-text shadow-card group-hover:flex ${mine ? "left-2" : "right-2"}`}>
                            <button className="rounded p-1 hover:bg-brand-lavender" onClick={() => setPickerFor(pickerFor === m.id ? null : m.id)} aria-label="React"><Smile size={14} /></button>
                            <button className="rounded p-1 hover:bg-brand-lavender" onClick={() => setReplyTo(m)} aria-label="Reply"><Reply size={14} /></button>
                            {mine && <button className="rounded p-1 hover:bg-brand-lavender" onClick={() => { setEditing(m.id); setText(m.text); }} aria-label="Edit"><Pencil size={14} /></button>}
                            {mine && <button className="rounded p-1 hover:bg-brand-lavender" onClick={() => activeId && update(activeId, (ms) => ms.map((x) => (x.id === m.id ? { ...x, deleted: true } : x)))} aria-label="Delete"><Trash2 size={14} /></button>}
                          </div>
                        )}
                        {pickerFor === m.id && (
                          <div className="absolute -bottom-10 z-10 flex gap-1 rounded-xl border border-brand-border bg-white p-1.5 shadow-pop">
                            {EMOJIS.map((e) => <button key={e} className="rounded p-1 text-base hover:bg-brand-lavender" onClick={() => react(m.id, e)}>{e}</button>)}
                          </div>
                        )}
                      </div>
                      {m.reactions.length > 0 && (
                        <div className={`mt-1 flex flex-wrap gap-1 ${mine ? "justify-end" : ""}`}>
                          {m.reactions.map((r) => <button key={r.emoji} onClick={() => react(m.id, r.emoji)} className="rounded-full border border-brand-border bg-white px-2 py-0.5 text-xs text-brand-text hover:bg-brand-lavender">{r.emoji} {r.count}</button>)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {typing && <div className="text-xs italic text-brand-muted">{active.title} is typing...</div>}
              <div ref={endRef} />
            </div>

            {readonly ? (
              <div className="border-t border-brand-border bg-white p-4 text-center text-sm text-brand-muted">Only admins can post in this channel.</div>
            ) : (
              <div className="border-t border-brand-border bg-white p-3">
                {(replyTo || editing) && (
                  <div className="mb-2 flex items-center justify-between rounded-lg bg-brand-lavender px-3 py-1.5 text-xs text-brand-deep">
                    <span>{editing ? "Editing message" : `Replying to: ${replyTo?.text.slice(0, 60)}`}</span>
                    <button onClick={() => { setReplyTo(null); setEditing(null); setText(""); }}><X size={14} /></button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button className="rounded-xl p-2.5 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary" title="Attach file" onClick={() => send({ kind: "file", name: "attachment.pdf", size: "240 KB" })}><Paperclip size={18} /></button>
                  <button className="hidden rounded-xl p-2.5 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary sm:block" title="Share image" onClick={() => send({ kind: "image", name: "screenshot.png", size: "820 KB" })}><ImageIcon size={18} /></button>
                  <input
                    className="input"
                    placeholder="Type a message... use @username to mention"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && send()}
                  />
                  <button className="btn-primary !px-3.5" onClick={() => send()} aria-label="Send"><Send size={18} /></button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="grid h-full place-items-center text-sm text-brand-muted">Select a conversation</div>
        )}
      </div>
    </div>
  );
}
