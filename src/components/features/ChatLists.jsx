"use client";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  FolderKanban,
  Hash,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Smile,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Modal } from "@/components/ui";

const NAME_EMOJIS = ["⭐", "🔥", "💼", "🚀", "🎯", "💡", "🎨", "📌", "🤝", "✅", "📣", "❤️"];

export const listKey = (id) => `list:${id}`;

export const convLabel = (c) => (c.kind === "dm" || c.channelType === "group" ? c.title : `#${c.title}`);

export function ConvIcon({ conv, size = 36 }) {
  if (conv.kind === "dm") return <Avatar name={conv.title} size={size} presence={conv.presence} />;
  const Icon =
    conv.channelType === "announcement"
      ? Megaphone
      : conv.channelType === "project"
      ? FolderKanban
      : conv.channelType === "group"
      ? UsersRound
      : Hash;
  return (
    <div
      className="grid shrink-0 place-items-center rounded-xl border border-white bg-white/80 text-brand-primary shadow-sm"
      style={{ width: size, height: size }}
    >
      <Icon size={Math.round(size * 0.45)} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Filter chips + dropdown (All / Unread / ... / custom lists / + New list)   */
/* -------------------------------------------------------------------------- */

export function ChatFilterBar({ builtIns, lists, value, onSelect, onNewList, onEditList }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef(null);
  const chipRefs = useRef({});

  const options = useMemo(
    () => [
      ...builtIns.map(([key, label]) => ({ key, label, custom: false })),
      ...lists.map((l) => ({ key: listKey(l.id), label: l.name, custom: true, id: l.id })),
    ],
    [builtIns, lists]
  );

  // Close the dropdown on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Keep the selected chip visible in the scrollable row
  useEffect(() => {
    chipRefs.current[value]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [value]);

  const pick = (key) => {
    onSelect(key);
    setMenuOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative mt-2.5 flex items-center gap-1.5">
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
        {options.map((o) => {
          const activeChip = value === o.key;
          return (
            <button
              key={o.key}
              ref={(el) => (chipRefs.current[o.key] = el)}
              type="button"
              onClick={() => pick(o.key)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                activeChip
                  ? "border-brand-primary/30 bg-brand-primary/10 text-brand-primary shadow-sm"
                  : "border-brand-border bg-white/70 text-brand-muted hover:border-brand-primary/30 hover:text-brand-text"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setMenuOpen((s) => !s)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="More chat lists"
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-200 ${
          menuOpen
            ? "border-brand-primary/30 bg-brand-primary/10 text-brand-primary"
            : "border-brand-border bg-white/70 text-brand-muted hover:text-brand-text"
        }`}
      >
        <ChevronDown size={15} className={`transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="glass-strong absolute right-0 top-full z-30 mt-2 w-56 origin-top-right animate-scale-in rounded-2xl py-1.5 shadow-pop"
        >
          <div className="max-h-72 overflow-y-auto">
            {options.map((o) => (
              <div key={o.key} className="group flex items-center pr-1.5">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={value === o.key}
                  onClick={() => pick(o.key)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left text-sm text-brand-text transition hover:bg-brand-primary/5"
                >
                  <span className="grid w-4 shrink-0 place-items-center text-brand-primary">
                    {value === o.key && <Check size={15} className="animate-scale-in" />}
                  </span>
                  <span className="truncate">{o.label}</span>
                </button>
                {o.custom && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditList(o.id);
                    }}
                    className="rounded-lg p-1.5 text-brand-muted opacity-60 transition hover:bg-brand-primary/10 hover:text-brand-primary group-hover:opacity-100"
                    aria-label={`Edit list ${o.label}`}
                    title="Edit list"
                  >
                    <Pencil size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="my-1 border-t border-brand-border" />
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onNewList();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm font-medium text-brand-text transition hover:bg-brand-primary/5"
          >
            <Plus size={16} className="text-brand-primary" /> New list
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Create / edit list panel (replaces the sidebar content)                    */
/* -------------------------------------------------------------------------- */

export function ChatListEditor({ initial, existingNames, conversations, onSave, onDelete, onBack }) {
  const isEdit = !!initial;
  const [name, setName] = useState(initial?.name ?? "");
  const [convIds, setConvIds] = useState(initial?.convIds ?? []);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const byId = useMemo(() => new Map(conversations.map((c) => [c.id, c])), [conversations]);
  const included = convIds.map((id) => byId.get(id)).filter(Boolean);

  const trimmed = name.trim();
  const duplicate =
    trimmed &&
    existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase() && n.toLowerCase() !== initial?.name.toLowerCase());
  const canSave = trimmed.length > 0 && included.length > 0 && !duplicate;

  const submit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSave({ name: trimmed, convIds: included.map((c) => c.id) });
  };

  return (
    <form onSubmit={submit} className="flex h-full min-h-0 animate-slide-left flex-col">
      <div className="flex items-center gap-3 border-b border-brand-border/70 px-3.5 py-3.5">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg p-1.5 text-brand-text transition hover:bg-white/80"
          aria-label="Back to chats"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 className="text-base font-semibold text-brand-text">{isEdit ? "Edit list" : "Create new list"}</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <label className="text-xs font-medium text-brand-muted" htmlFor="list-name">
          List name
        </label>
        <div className="relative mt-1">
          <input
            id="list-name"
            ref={inputRef}
            maxLength={30}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="List name"
            className="w-full border-b-2 border-brand-border bg-transparent py-2 pr-9 text-sm text-brand-text outline-none transition-colors placeholder:text-brand-muted focus:border-brand-primary"
          />
          <button
            type="button"
            onClick={() => setEmojiOpen((s) => !s)}
            className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg p-1 text-brand-muted transition hover:text-brand-primary"
            aria-label="Add emoji"
          >
            <Smile size={18} />
          </button>
        </div>
        {duplicate && <p className="mt-1.5 animate-fade-in text-xs text-red-600">A list with this name already exists.</p>}
        {emojiOpen && (
          <div className="mt-2 flex animate-scale-in flex-wrap gap-1 rounded-xl border border-white bg-white/80 p-1.5 shadow-card">
            {NAME_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  setName((n) => (n + em).slice(0, 30));
                  setEmojiOpen(false);
                  inputRef.current?.focus();
                }}
                className="rounded-lg p-1.5 text-base transition hover:scale-110 hover:bg-brand-lavender"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 text-xs font-semibold text-brand-muted">
          Included{included.length > 0 && ` · ${included.length}`}
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="group mt-3 flex w-full items-center gap-3 rounded-xl px-1 py-1.5 text-left transition hover:bg-white/70"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-primary to-brand-accent text-white shadow-glow transition-transform duration-200 group-hover:scale-105">
            <Plus size={20} />
          </span>
          <span className="text-sm font-medium text-brand-text">Add people or groups</span>
        </button>

        <ul className="mt-2 space-y-0.5">
          {included.map((c, i) => (
            <li
              key={c.id}
              className="flex animate-fade-up items-center gap-3 rounded-xl px-1 py-1.5"
              style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
            >
              <ConvIcon conv={c} size={40} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-brand-text">{convLabel(c)}</div>
                <div className="truncate text-xs text-brand-muted">{c.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setConvIds((ids) => ids.filter((x) => x !== c.id))}
                className="rounded-lg p-1.5 text-brand-muted transition hover:bg-red-50 hover:text-red-600"
                aria-label={`Remove ${c.title}`}
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button type="submit" disabled={!canSave} className="btn-primary !rounded-full !px-6">
            {isEdit ? "Save changes" : "Create list"}
          </button>
          {isEdit &&
            (confirmDelete ? (
              <span className="flex animate-fade-in items-center gap-1.5 text-xs">
                <span className="text-brand-muted">Delete this list?</span>
                <button
                  type="button"
                  onClick={onDelete}
                  className="rounded-full bg-red-600 px-3 py-1.5 font-semibold text-white transition hover:bg-red-700"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full px-3 py-1.5 font-semibold text-brand-muted transition hover:bg-white/80"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 size={15} /> Delete list
              </button>
            ))}
        </div>
        <p className="mt-3 text-[11px] text-brand-muted">
          Lists are private to you. Only you can see which chats are in them.
        </p>
      </div>

      <ConversationPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        conversations={conversations}
        selected={convIds}
        onDone={(ids) => {
          setConvIds(ids);
          setPickerOpen(false);
        }}
      />
    </form>
  );
}

function ConversationPicker({ open, onClose, conversations, selected, onDone }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState(selected);

  // Re-sync the working selection each time the picker opens
  useEffect(() => {
    if (open) {
      setPicked(selected);
      setQ("");
    }
  }, [open, selected]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? conversations.filter((c) => `${c.title} ${c.subtitle}`.toLowerCase().includes(t)) : conversations;
  }, [conversations, q]);

  const sections = [
    ["People", shown.filter((c) => c.kind === "dm")],
    ["Groups & channels", shown.filter((c) => c.kind !== "dm")],
  ];

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Modal open={open} onClose={onClose} title="Add people or groups">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
        <input
          className="input !rounded-full !py-2 !pl-8"
          placeholder="Search name or channel"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
        />
      </div>

      <div className="-mx-2 mt-3 max-h-[50vh] overflow-y-auto px-2">
        {sections.map(([title, items]) =>
          items.length ? (
            <div key={title} className="mb-2">
              <div className="px-1 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-brand-muted">{title}</div>
              {items.map((c) => {
                const on = picked.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(c.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition ${
                      on ? "bg-brand-primary/10" : "hover:bg-white/80"
                    }`}
                  >
                    <ConvIcon conv={c} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-brand-text">{convLabel(c)}</div>
                      <div className="truncate text-xs text-brand-muted">{c.subtitle}</div>
                    </div>
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-all duration-200 ${
                        on ? "border-brand-primary bg-brand-primary text-white" : "border-brand-border bg-white"
                      }`}
                    >
                      {on && <Check size={12} strokeWidth={3} className="animate-scale-in" />}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null
        )}
        {shown.length === 0 && <div className="p-6 text-center text-xs text-brand-muted">No matches.</div>}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs text-brand-muted">{picked.length} selected</span>
        <button type="button" className="btn-primary !rounded-full" onClick={() => onDone(picked)}>
          Done
        </button>
      </div>
    </Modal>
  );
}
