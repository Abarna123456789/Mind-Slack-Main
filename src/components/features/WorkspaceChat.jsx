"use client";

import {
  ArrowLeft,
  AtSign,
  BellOff,
  Check,
  CheckCheck,
  Download,
  FileText,
  Film,
  FolderKanban,
  Forward,
  Hash,
  Image as ImageIcon,
  Info,
  Link2,
  ListChecks,
  Lock,
  Megaphone,
  Mic,
  Paperclip,
  Pause,
  Pencil,
  Phone,
  PhoneOff,
  Pin,
  Play,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Trash2,
  UsersRound,
  Video,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Badge } from "@/components/ui";
import { allUsers, useCurrentUser } from "@/lib/auth";
import { loadChatLists, loadChatState, saveChatLists, saveChatState } from "@/lib/chatStore";
import { FILES, getUser } from "@/lib/data";
import { useTasks } from "@/lib/taskStore";
import { ChatFilterBar, ChatListEditor, listKey } from "./ChatLists";
import { ChatInfoDrawer } from "./ChatInfoDrawer";
import { ForwardModal, NewConversationModal } from "./ChatModals";
import { ProjectTasksPanel } from "./ProjectTasksPanel";

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "✅", "🚀", "👀"];

const BUILT_IN_FILTERS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["projects", "Project Channels"],
  ["channels", "Channels"],
];

const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

function renderText(text) {
  return text.split(/(@\w+)/g).map((part, i) =>
    part.startsWith("@") ? (
      <span key={i} className="rounded bg-brand-lavender px-1 font-semibold text-brand-primary">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function AttachmentBubble({ a, playingVoice, onToggleVoice }) {
  if (a.kind === "voice") {
    return (
      <div className="mt-2 flex min-w-[200px] items-center gap-2.5 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs text-brand-text">
        <button
          type="button"
          onClick={onToggleVoice}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-primary text-white hover:bg-brand-deep"
          aria-label={playingVoice ? "Pause voice message" : "Play voice message"}
        >
          {playingVoice ? <Pause size={13} /> : <Play size={13} />}
        </button>
        <div className="flex flex-1 items-center gap-0.5">
          {[3, 6, 4, 8, 5, 7, 3, 6, 8, 4, 5, 3].map((h, idx) => (
            <span
              key={idx}
              className={`w-1 rounded-full transition-all ${
                playingVoice ? "bg-brand-primary" : "bg-brand-primary/40"
              }`}
              style={{ height: `${h * 2.5}px` }}
            />
          ))}
        </div>
        <span className="shrink-0 font-semibold text-brand-muted">{a.duration || "0:12"}</span>
      </div>
    );
  }

  if (a.kind === "image") {
    return (
      <div className="mt-2 overflow-hidden rounded-xl border border-brand-border bg-white">
        {a.url ? (
          <img src={a.url} alt={a.name} className="max-h-56 w-full object-cover" />
        ) : (
          <div className="flex h-28 items-center justify-center bg-brand-lavender/70 text-brand-primary">
            <ImageIcon size={28} />
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs">
          <span className="truncate font-medium text-brand-text">{a.name}</span>
          {a.size && <span className="shrink-0 text-brand-muted">{a.size}</span>}
        </div>
      </div>
    );
  }

  const Icon = a.kind === "video" ? Film : a.kind === "link" ? Link2 : FileText;
  return (
    <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs text-brand-text">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-lavender text-brand-primary">
        <Icon size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{a.name}</div>
        {a.size && <div className="text-[11px] text-brand-muted">{a.size}</div>}
      </div>
      {a.kind === "link" ? (
        <a
          href={a.name}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-brand-primary hover:underline"
        >
          Open
        </a>
      ) : (
        <Download size={14} className="shrink-0 text-brand-muted" />
      )}
    </div>
  );
}

export default function WorkspaceChat({
  role,
  initialFilter = "all",
  initialConvId = null,
}) {
  const me = useCurrentUser();
  const isAdmin = role === "admin";
  const usersList = useMemo(() => allUsers(), []);

  const [chatState, setChatState] = useState(() => loadChatState());
  const { channels, messages: store, dmUnread } = chatState;
  const [tasks] = useTasks();

  const persist = (updater) => {
    setChatState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveChatState(next);
      return next;
    });
  };

  const visibleChannels = useMemo(() => {
    if (isAdmin || !me) return channels;
    return channels.filter((c) => !c.isPrivate || c.members.includes(me.id));
  }, [channels, isAdmin, me]);

  const people = useMemo(
    () => usersList.filter((u) => u.id !== me?.id && u.approved),
    [usersList, me?.id]
  );

  const [filterTab, setFilterTab] = useState(initialFilter);
  const [chatLists, setChatLists] = useState([]);
  // null | { mode: "create" } | { mode: "edit", id }
  const [listEditor, setListEditor] = useState(null);
  const [sidebarQuery, setSidebarQuery] = useState("");
  const [msgQuery, setMsgQuery] = useState("");
  const [showMsgSearch, setShowMsgSearch] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showTasksDesktop, setShowTasksDesktop] = useState(true);
  const [showTasksMobile, setShowTasksMobile] = useState(false);
  const [showMobileList, setShowMobileList] = useState(true);

  const [activeId, setActiveId] = useState(
    initialConvId || (initialFilter === "projects" ? "c:c5" : "c:c1")
  );
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [pickerFor, setPickerFor] = useState(null);
  const [composerEmoji, setComposerEmoji] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [typing, setTyping] = useState(false);

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newModalMode, setNewModalMode] = useState("dm");
  const [forwardMsg, setForwardMsg] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const endRef = useRef(null);

  // Custom chat lists are stored per user
  useEffect(() => {
    if (me?.id) setChatLists(loadChatLists(me.id));
  }, [me?.id]);

  const updateChatLists = (fn) => {
    setChatLists((prev) => {
      const next = fn(prev);
      saveChatLists(me?.id, next);
      return next;
    });
  };

  const activeList = filterTab.startsWith("list:")
    ? chatLists.find((l) => listKey(l.id) === filterTab)
    : null;

  // If the selected list was deleted, fall back to "All"
  useEffect(() => {
    if (filterTab.startsWith("list:") && me?.id && !activeList) setFilterTab("all");
  }, [filterTab, activeList, me?.id]);

  const filterLabel =
    activeList?.name ?? BUILT_IN_FILTERS.find(([k]) => k === filterTab)?.[1] ?? "All";

  // Voice recording timer
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  // Active call timer
  useEffect(() => {
    if (!activeCall) return;
    const t = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeCall]);

  // Build unified conversation items
  const channelItems = useMemo(
    () =>
      visibleChannels.map((c) => {
        const list = store[`c:${c.id}`] || [];
        const last = list[list.length - 1];
        const senderName = last ? (getUser(last.senderId)?.name.split(" ")[0] ?? "") : "";
        const preview = last
          ? last.deleted
            ? "Message deleted"
            : last.attachment && !last.text
            ? `${senderName}: Shared ${last.attachment.name}`
            : `${senderName}: ${last.text}`
          : c.description;
        return {
          id: `c:${c.id}`,
          rawId: c.id,
          kind: "channel",
          channelType: c.type,
          title: c.name,
          subtitle: c.description,
          members: c.members,
          isPrivate: c.isPrivate,
          onlyAdminsPost: c.onlyAdminsPost,
          muted: c.muted,
          createdBy: c.createdBy,
          unread: c.unread || 0,
          preview,
          time: last?.time ?? "",
        };
      }),
    [visibleChannels, store]
  );

  const dmItems = useMemo(
    () =>
      people.map((u) => {
        const list = store[`d:${u.id}`] || [];
        const last = list[list.length - 1];
        return {
          id: `d:${u.id}`,
          rawId: u.id,
          kind: "dm",
          title: u.name,
          subtitle: u.designation,
          presence: u.presence,
          user: u,
          unread: dmUnread[u.id] || 0,
          preview: last
            ? last.deleted
              ? "Message deleted"
              : last.text
            : `@${u.username} · ${u.department}`,
          time: last?.time ?? "",
        };
      }),
    [people, store, dmUnread]
  );

  const unifiedList = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    const combined = [...channelItems, ...dmItems];
    return combined
      .filter((item) => {
        if (activeList) return activeList.convIds.includes(item.id);
        if (filterTab === "unread") return item.unread > 0;
        if (filterTab === "projects") return item.kind === "channel" && item.channelType === "project";
        if (filterTab === "channels") return item.kind === "channel" && item.channelType !== "project";
        return true;
      })
      .filter((item) =>
        !q
          ? true
          : (item.title + " " + item.subtitle + " " + item.preview).toLowerCase().includes(q)
      );
  }, [channelItems, dmItems, filterTab, activeList, sidebarQuery]);

  // Global search across messages and files when query is typed
  const globalSearchHits = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    if (q.length < 2) return { msgs: [], files: [] };
    const msgs = [];
    Object.entries(store).forEach(([convId, list]) => {
      list.forEach((m) => {
        if (!m.deleted && m.text.toLowerCase().includes(q)) {
          msgs.push({ convId, msg: m });
        }
      });
    });
    const files = FILES.filter((f) => f.name.toLowerCase().includes(q));
    return { msgs: msgs.slice(0, 5), files: files.slice(0, 4) };
  }, [sidebarQuery, store]);

  const allConversations = useMemo(() => [...channelItems, ...dmItems], [channelItems, dmItems]);

  useEffect(() => {
    if (initialConvId && allConversations.some((x) => x.id === initialConvId)) {
      setActiveId(initialConvId);
    } else if (initialFilter === "projects") {
      const current = allConversations.find((x) => x.id === activeId);
      if (!current || current.channelType !== "project") {
        const firstProject = allConversations.find((x) => x.channelType === "project");
        if (firstProject) setActiveId(firstProject.id);
      }
    } else if (!allConversations.some((x) => x.id === activeId) && allConversations.length) {
      setActiveId(allConversations[0].id);
    }
  }, [initialConvId, initialFilter, allConversations, activeId]);

  const active = allConversations.find((x) => x.id === activeId) || allConversations[0];
  const isProjectChannel = active?.kind === "channel" && active?.channelType === "project";
  const projectTaskCount = isProjectChannel
    ? tasks.filter((t) => t.projectId === active.rawId).length
    : 0;
  const messages = (active && store[active.id]) || [];
  const shown = msgQuery
    ? messages.filter((m) => m.text.toLowerCase().includes(msgQuery.toLowerCase()))
    : messages;

  const pinnedInChat = messages.filter((m) => m.pinned && !m.deleted);
  const canPost =
    active?.kind === "dm" ||
    isAdmin ||
    !(active?.onlyAdminsPost || active?.channelType === "announcement");
  const canModerate =
    active?.kind === "channel" && (isAdmin || active.createdBy === me?.id);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeId]);

  const handleSelectFilterTab = (tab) => {
    setFilterTab(tab);
    setSidebarQuery("");
    // On mobile, picking a filter must only filter the list — never open a chat.
    // (Previously this called selectConversation(), which hid the list and jumped
    // straight into the first project channel.) On desktop the list and chat are
    // side by side, so pre-selecting the first project is still helpful.
    if (tab === "projects" && active?.channelType !== "project" && isDesktop()) {
      const firstProject = channelItems.find((c) => c.channelType === "project");
      if (firstProject) setActiveId(firstProject.id);
    }
  };

  const saveList = ({ name, convIds }) => {
    if (listEditor?.mode === "edit") {
      updateChatLists((ls) => ls.map((l) => (l.id === listEditor.id ? { ...l, name, convIds } : l)));
      setFilterTab(listKey(listEditor.id));
    } else {
      const id = `${Date.now()}`;
      updateChatLists((ls) => [...ls, { id, name, convIds }]);
      setFilterTab(listKey(id));
    }
    setListEditor(null);
  };

  const deleteList = () => {
    if (listEditor?.mode !== "edit") return;
    updateChatLists((ls) => ls.filter((l) => l.id !== listEditor.id));
    setFilterTab("all");
    setListEditor(null);
  };

  const selectConversation = (id) => {
    setActiveId(id);
    setShowMobileList(false);
    setShowTasksMobile(false);
    setReplyTo(null);
    setEditing(null);
    setPickerFor(null);
    setComposerEmoji(false);
    setMentionOpen(false);

    // Clear unread count and mark incoming messages read persistently
    persist((prev) => {
      const nextMsgs = (prev.messages[id] || []).map((m) =>
        m.senderId !== me?.id ? { ...m, read: true } : m
      );
      if (id.startsWith("c:")) {
        const cid = id.slice(2);
        return {
          ...prev,
          channels: prev.channels.map((c) => (c.id === cid ? { ...c, unread: 0 } : c)),
          messages: { ...prev.messages, [id]: nextMsgs },
        };
      }
      const uid = id.slice(2);
      return {
        ...prev,
        dmUnread: { ...prev.dmUnread, [uid]: 0 },
        messages: { ...prev.messages, [id]: nextMsgs },
      };
    });
  };

  const updateMessages = (convId, fn) => {
    persist((prev) => ({
      ...prev,
      messages: {
        ...prev.messages,
        [convId]: fn(prev.messages[convId] || []),
      },
    }));
  };

  const send = (attachment) => {
    if (!me || !active || (!text.trim() && !attachment)) return;
    if (editing) {
      updateMessages(active.id, (ms) =>
        ms.map((m) => (m.id === editing ? { ...m, text, edited: true } : m))
      );
      setEditing(null);
      setText("");
      return;
    }

    const msg = {
      id: `m${Date.now()}`,
      senderId: me.id,
      text:
        text.trim() ||
        (attachment?.kind === "voice"
          ? "Voice message"
          : attachment
          ? "Shared an attachment"
          : ""),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      date: "Today",
      delivered: true,
      read: active.kind === "dm" ? active.presence === "online" : false,
      reactions: [],
      replyTo: replyTo?.id,
      attachment,
    };

    updateMessages(active.id, (ms) => [...ms, msg]);
    setText("");
    setReplyTo(null);
    setComposerEmoji(false);
    setMentionOpen(false);

    if (active.kind === "dm" && active.rawId) {
      const uid = active.rawId;
      const cid = active.id;
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        updateMessages(cid, (ms) => [
          ...ms.map((m) => (m.id === msg.id ? { ...m, read: true } : m)),
          {
            id: `r${Date.now()}`,
            senderId: uid,
            text: "Got it, thanks! 👍",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            date: "Today",
            delivered: true,
            read: true,
            reactions: [],
          },
        ]);
      }, 1500);
    }
  };

  const handleUpload = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    if (kind === "image") {
      const reader = new FileReader();
      reader.onload = () => {
        send({ kind: "image", name: file.name, size: sizeLabel, url: String(reader.result || "") });
      };
      reader.readAsDataURL(file);
    } else {
      send({ kind: "file", name: file.name, size: sizeLabel });
    }
    e.target.value = "";
  };

  const finishVoiceRecording = (shouldSend) => {
    const dur = `0:${String(Math.max(1, recordSeconds)).padStart(2, "0")}`;
    setRecording(false);
    setRecordSeconds(0);
    if (shouldSend) {
      send({ kind: "voice", name: "voice-note.webm", duration: dur });
    }
  };

  const react = (mid, emoji) => {
    if (!active) return;
    updateMessages(active.id, (ms) =>
      ms.map((m) => {
        if (m.id !== mid) return m;
        const ex = m.reactions.find((r) => r.emoji === emoji);
        return {
          ...m,
          reactions: ex
            ? m.reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r))
            : [...m.reactions, { emoji, count: 1 }],
        };
      })
    );
    setPickerFor(null);
  };

  const togglePin = (mid) => {
    if (!active) return;
    updateMessages(active.id, (ms) =>
      ms.map((m) => (m.id === mid ? { ...m, pinned: !m.pinned } : m))
    );
  };

  const handleCreateConversation = (data) => {
    const id = `${data.type === "group" ? "g" : "c"}${Date.now()}`;
    const newConv = {
      id,
      name: data.name,
      description: data.description,
      type: data.type,
      members: data.members,
      unread: 0,
      isPrivate: data.isPrivate,
      onlyAdminsPost: data.onlyAdminsPost,
      createdBy: me.id,
    };
    persist((prev) => ({
      ...prev,
      channels: [newConv, ...prev.channels],
      messages: {
        ...prev.messages,
        [`c:${id}`]: [
          {
            id: `sys${Date.now()}`,
            senderId: me.id,
            text:
              data.type === "group"
                ? `Created group "${data.name}".`
                : `Created channel #${data.name}.`,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            date: "Today",
            delivered: true,
            read: true,
            reactions: [],
          },
        ],
      },
    }));
    setFilterTab(data.type === "project" ? "projects" : "all");
    setActiveId(`c:${id}`);
    setShowMobileList(false);
  };

  const handleForward = (targetConvId, msg) => {
    if (!me) return;
    const target = allConversations.find((c) => c.id === targetConvId);
    const forwarded = {
      id: `fwd${Date.now()}`,
      senderId: me.id,
      text: msg.text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      date: "Today",
      forwardedFrom: getUser(msg.senderId)?.name || "Teammate",
      attachment: msg.attachment,
      delivered: true,
      read: false,
      reactions: [],
    };
    updateMessages(targetConvId, (ms) => [...ms, forwarded]);
    if (target) setActiveId(target.id);
  };

  const formatDuration = (sec) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  if (!me) return null;

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      {/* Hidden file inputs for real attachment upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
        className="hidden"
        onChange={(e) => handleUpload(e, "file")}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleUpload(e, "image")}
      />

      {/* B. Chat Sidebar (WhatsApp Web unified conversation list, frosted glass) */}
      <aside
        className={`${
          showMobileList ? "flex" : "hidden"
        } w-full min-w-0 shrink-0 animate-fade-in flex-col border-r border-brand-border bg-white md:flex md:w-[340px]`}
      >
        {listEditor ? (
          <ChatListEditor
            key={listEditor.mode === "edit" ? listEditor.id : "new"}
            initial={listEditor.mode === "edit" ? chatLists.find((l) => l.id === listEditor.id) : null}
            existingNames={[...BUILT_IN_FILTERS.map(([, l]) => l), ...chatLists.map((l) => l.name)]}
            conversations={allConversations}
            onSave={saveList}
            onDelete={deleteList}
            onBack={() => setListEditor(null)}
          />
        ) : (
        <>
        <div className="border-b border-brand-border/70 p-3.5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-brand-deep">
                MindCarve Connect
              </h1>
              <p className="truncate text-[11px] text-brand-muted">
                {me.name} · {isAdmin ? "Admin" : me.department}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNewModalMode("dm");
                setNewModalOpen(true);
              }}
              className="btn-primary shrink-0 !rounded-xl !px-3 !py-1.5 !text-xs"
            >
              <Plus size={14} /> New Chat
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              className="input !rounded-full !py-2 !pl-8 !text-xs"
              placeholder={
                filterTab === "all"
                  ? "Search chats, people, messages, files..."
                  : `Search in ${filterLabel}...`
              }
              value={sidebarQuery}
              onChange={(e) => setSidebarQuery(e.target.value)}
            />
          </div>

          <ChatFilterBar
            builtIns={BUILT_IN_FILTERS}
            lists={chatLists}
            value={filterTab}
            onSelect={handleSelectFilterTab}
            onNewList={() => setListEditor({ mode: "create" })}
            onEditList={(id) => setListEditor({ mode: "edit", id })}
          />
        </div>

        {/* Unified conversation list */}
        <div className="flex-1 overflow-y-auto p-2">
          {unifiedList.length === 0 ? (
            <div className="animate-fade-in p-6 text-center text-xs text-brand-muted">
              {activeList ? (
                <>
                  No chats in <b className="text-brand-text">{activeList.name}</b>
                  {sidebarQuery ? " match your search." : " yet."}
                  {!sidebarQuery && (
                    <button
                      type="button"
                      onClick={() => setListEditor({ mode: "edit", id: activeList.id })}
                      className="mt-2 block w-full font-semibold text-brand-primary hover:underline"
                    >
                      Edit list
                    </button>
                  )}
                </>
              ) : (
                "No conversations match your filter."
              )}
            </div>
          ) : (
            <div key={filterTab} className="space-y-0.5">
              {unifiedList.map((item, idx) => {
                const selected = active?.id === item.id;
                const Icon =
                  item.channelType === "announcement"
                    ? Megaphone
                    : item.channelType === "project"
                    ? FolderKanban
                    : item.channelType === "group"
                    ? UsersRound
                    : Hash;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectConversation(item.id)}
                    style={{ animationDelay: `${Math.min(idx, 12) * 25}ms` }}
                    className={`flex w-full animate-fade-up items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-all duration-200 active:scale-[0.99] ${
                      selected
                        ? "bg-white/90 text-brand-deep shadow-card ring-1 ring-brand-primary/15"
                        : "hover:bg-white/70"
                    }`}
                  >
                    {item.kind === "dm" ? (
                      <Avatar name={item.title} size={42} presence={item.presence} />
                    ) : (
                      <div
                        className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl transition-colors duration-200 ${
                          selected
                            ? "bg-gradient-to-br from-brand-primary to-brand-accent text-white shadow-glow"
                            : "border border-white bg-white/80 text-brand-primary shadow-sm"
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1 truncate text-sm font-semibold text-brand-text">
                          {item.isPrivate && <Lock size={11} className="shrink-0 text-brand-primary" />}
                          <span className="truncate">
                            {item.kind === "dm" || item.channelType === "group"
                              ? item.title
                              : `#${item.title}`}
                          </span>
                        </span>
                        <span className="shrink-0 text-[10px] text-brand-muted">{item.time}</span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate text-xs text-brand-muted">{item.preview}</span>
                        <div className="flex shrink-0 items-center gap-1">
                          {item.muted && <BellOff size={12} className="text-brand-muted" />}
                          {item.unread > 0 && (
                            <span className="grid h-4 min-w-4 animate-scale-in place-items-center rounded-full bg-gradient-to-r from-brand-primary to-brand-accent px-1 text-[10px] font-bold text-white">
                              {item.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Search hits across messages & documents */}
          {(globalSearchHits.msgs.length > 0 || globalSearchHits.files.length > 0) && (
            <div className="mt-3 border-t border-brand-border pt-3">
              {globalSearchHits.msgs.length > 0 && (
                <div className="mb-2">
                  <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                    Matching Messages
                  </div>
                  {globalSearchHits.msgs.map(({ convId, msg }) => {
                    const conv = allConversations.find((c) => c.id === convId);
                    return (
                      <button
                        key={convId + msg.id}
                        type="button"
                        onClick={() => selectConversation(convId)}
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-white"
                      >
                        <div className="font-semibold text-brand-primary">
                          {conv ? (conv.kind === "dm" ? conv.title : `#${conv.title}`) : "Chat"}
                        </div>
                        <div className="truncate text-brand-text">{msg.text}</div>
                      </button>
                    );
                  })}
                </div>
              )}
              {globalSearchHits.files.length > 0 && (
                <div>
                  <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                    Matching Documents
                  </div>
                  {globalSearchHits.files.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-brand-text"
                    >
                      <FileText size={13} className="text-brand-primary" />
                      <span className="truncate font-medium">{f.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        </>
        )}
      </aside>

      {/* C. Main Conversation Window */}
      <section
        className={`${
          showMobileList ? "hidden" : "flex"
        } min-w-0 flex-1 animate-fade-in flex-col bg-white/20 md:flex`}
      >
        {active ? (
          <>
            {/* Conversation Header */}
            <header className="relative z-10 flex items-center gap-1.5 border-b border-brand-border bg-white px-2 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
              <button
                type="button"
                className="shrink-0 rounded-lg p-1.5 text-brand-text transition hover:bg-brand-lavender md:hidden"
                onClick={() => setShowMobileList(true)}
                aria-label="Back to chats"
              >
                <ArrowLeft size={18} />
              </button>

              <button
                type="button"
                onClick={() => setShowInfo((s) => !s)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left sm:gap-3"
              >
                {active.kind === "dm" ? (
                  <Avatar name={active.title} size={38} presence={active.presence} />
                ) : (
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-lavender to-white text-brand-primary shadow-sm sm:h-10 sm:w-10">
                    {active.channelType === "announcement" ? (
                      <Megaphone size={18} />
                    ) : active.channelType === "project" ? (
                      <FolderKanban size={18} />
                    ) : active.channelType === "group" ? (
                      <UsersRound size={18} />
                    ) : (
                      <Hash size={18} />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 truncate text-sm font-bold text-brand-text sm:text-base">
                      {active.kind === "dm" || active.channelType === "group"
                        ? active.title
                        : `#${active.title}`}
                    </span>
                    {/* Type badges only where there is room — on phones they overlapped the actions */}
                    {active.channelType === "announcement" && (
                      <span className="hidden shrink-0 lg:inline-flex">
                        <Badge tone="lavender">Announcements</Badge>
                      </span>
                    )}
                    {active.channelType === "project" && (
                      <span className="hidden shrink-0 lg:inline-flex">
                        <Badge tone="lavender">Project</Badge>
                      </span>
                    )}
                    {active.isPrivate && <Lock size={12} className="shrink-0 text-brand-primary" />}
                  </div>
                  <div className="truncate text-xs text-brand-muted">
                    {typing
                      ? "typing..."
                      : active.kind === "dm"
                      ? `${active.presence} · ${active.subtitle}`
                      : `${active.members?.length ?? 0} members · ${active.subtitle}`}
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 [&>button]:p-1.5 sm:[&>button]:p-2">
                {active.channelType !== "announcement" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setCallSeconds(0);
                        setActiveCall({ kind: "voice", title: active.title });
                      }}
                      className="rounded-xl p-2 text-brand-muted transition hover:bg-brand-lavender hover:text-brand-primary"
                      aria-label="Voice call"
                      title="Voice call"
                    >
                      <Phone size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCallSeconds(0);
                        setActiveCall({ kind: "video", title: active.title });
                      }}
                      className="hidden rounded-xl p-2 text-brand-muted transition hover:bg-brand-lavender hover:text-brand-primary sm:block"
                      aria-label="Video call"
                      title="Video call"
                    >
                      <Video size={18} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowMsgSearch((s) => !s);
                    setMsgQuery("");
                  }}
                  className={`rounded-xl p-2 transition ${
                    showMsgSearch
                      ? "bg-brand-primary text-white"
                      : "text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                  }`}
                  aria-label="Search conversation"
                  title="Search conversation"
                >
                  <Search size={18} />
                </button>
                {isProjectChannel && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowInfo(false);
                      setShowTasksDesktop((s) => !s);
                      setShowTasksMobile((s) => !s);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                      !showInfo && (showTasksDesktop || showTasksMobile)
                        ? "bg-brand-lavender text-brand-deep"
                        : "text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                    }`}
                    aria-label="Toggle project tasks"
                    title="Project tasks"
                  >
                    <ListChecks size={16} />
                    <span className="hidden sm:inline">Tasks</span>
                    <span className="rounded-full bg-brand-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {projectTaskCount}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowTasksMobile(false);
                    setShowInfo((s) => !s);
                  }}
                  className={`rounded-xl p-2 transition ${
                    showInfo
                      ? "bg-brand-primary text-white"
                      : "text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                  }`}
                  aria-label="Chat information"
                  title="Chat info"
                >
                  <Info size={18} />
                </button>
              </div>
            </header>

            {/* Active Voice/Video Call Banner */}
            {activeCall && (
              <div className="flex animate-fade-up items-center justify-between gap-3 border-b border-white/40 bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2.5 text-white">
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                  {activeCall.kind === "video" ? <Video size={15} /> : <Phone size={15} />}
                  <span>
                    {activeCall.kind === "video" ? "Video Huddle" : "Voice Call"} with{" "}
                    {activeCall.title} · {formatDuration(callSeconds)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCall(null)}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <PhoneOff size={13} /> End
                </button>
              </div>
            )}

            {/* Inline message search */}
            {showMsgSearch && (
              <div className="flex animate-fade-up items-center gap-2 border-b border-brand-border bg-white px-4 py-2">
                <Search size={14} className="text-brand-muted" />
                <input
                  className="flex-1 bg-transparent text-sm text-brand-text outline-none placeholder:text-brand-muted"
                  placeholder="Search messages in this conversation..."
                  value={msgQuery}
                  onChange={(e) => setMsgQuery(e.target.value)}
                  autoFocus
                />
                {msgQuery && (
                  <button
                    type="button"
                    onClick={() => setMsgQuery("")}
                    className="text-xs font-semibold text-brand-primary"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}

            {/* Pinned message strip */}
            {pinnedInChat.length > 0 && (
              <div className="flex items-center gap-2 border-b border-brand-border bg-brand-lavender px-4 py-2 text-xs text-brand-deep">
                <Pin size={13} className="shrink-0 text-brand-primary" />
                <span className="min-w-0 flex-1 truncate">
                  <b>Pinned:</b> {pinnedInChat[pinnedInChat.length - 1].text}
                </span>
                <button
                  type="button"
                  onClick={() => setShowInfo(true)}
                  className="shrink-0 font-semibold text-brand-primary hover:underline"
                >
                  View ({pinnedInChat.length})
                </button>
              </div>
            )}

            {/* Message Stream */}
            <div key={active.id} className="flex-1 animate-fade-in space-y-3 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6">
              {shown.length === 0 && (
                <div className="grid h-48 place-items-center text-sm text-brand-muted">
                  No messages yet. Start the conversation 👋
                </div>
              )}

              {shown.map((m, idx) => {
                const mine = m.senderId === me.id;
                const sender = getUser(m.senderId);
                const parent = m.replyTo ? messages.find((x) => x.id === m.replyTo) : undefined;
                const prevDate = idx > 0 ? shown[idx - 1].date : null;
                const showDate = m.date && m.date !== prevDate;

                return (
                  <div key={m.id}>
                    {showDate && (
                      <div className="my-3 flex justify-center">
                        <span className="rounded-full border border-brand-border bg-white px-3 py-1 text-[11px] font-semibold text-brand-muted shadow-sm">
                          {m.date}
                        </span>
                      </div>
                    )}

                    <div className={`group flex animate-msg-in gap-2 sm:gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
                      <Avatar name={sender?.name || "?"} size={32} presence={sender?.presence} />
                      <div className={`min-w-0 max-w-[80%] sm:max-w-[68%] ${mine ? "items-end" : ""}`}>
                        <div
                          className={`mb-1 flex items-center gap-2 text-xs text-brand-muted ${
                            mine ? "justify-end" : ""
                          }`}
                        >
                          <span className="font-bold text-brand-text">
                            {mine ? "You" : sender?.name}
                          </span>
                          {!mine && sender?.role === "admin" && (
                            <span className="rounded bg-brand-lavender px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-primary">
                              Admin
                            </span>
                          )}
                          <span>{m.time}</span>
                        </div>

                        <div
                          className={`relative break-words rounded-2xl border px-3.5 py-2.5 text-sm text-brand-text shadow-card transition-shadow duration-200 hover:shadow-pop sm:px-4 ${
                            mine
                              ? "rounded-tr-sm border-brand-primary/10 bg-gradient-to-br from-brand-lavender to-white"
                              : "rounded-tl-sm border-brand-border bg-white"
                          }`}
                        >
                          {m.forwardedFrom && (
                            <div className="mb-1 flex items-center gap-1 text-[11px] italic text-brand-muted">
                              <Forward size={11} /> Forwarded from {m.forwardedFrom}
                            </div>
                          )}

                          {parent && (
                            <div className="mb-2 rounded-lg border-l-4 border-brand-primary bg-brand-bg px-2.5 py-1 text-xs text-brand-muted">
                              <span className="font-semibold text-brand-deep">
                                {getUser(parent.senderId)?.name}:{" "}
                              </span>
                              {parent.text.slice(0, 75)}
                            </div>
                          )}

                          {m.deleted ? (
                            <i className="text-brand-muted">This message was deleted</i>
                          ) : (
                            <>
                              <span className="whitespace-pre-wrap">{renderText(m.text)}</span>
                              {m.edited && (
                                <span className="ml-1.5 text-[10px] text-brand-muted">(edited)</span>
                              )}
                            </>
                          )}

                          {!m.deleted && m.attachment && (
                            <AttachmentBubble
                              a={m.attachment}
                              playingVoice={playingVoiceId === m.id}
                              onToggleVoice={() =>
                                setPlayingVoiceId(playingVoiceId === m.id ? null : m.id)
                              }
                            />
                          )}

                          <div className="mt-1 flex items-center justify-end gap-1">
                            {m.pinned && <Pin size={11} className="text-brand-primary" />}
                            {mine && (
                              <span>
                                {m.read ? (
                                  <CheckCheck size={14} className="text-brand-primary" />
                                ) : m.delivered ? (
                                  <CheckCheck size={14} className="text-brand-muted" />
                                ) : (
                                  <Check size={14} className="text-brand-muted" />
                                )}
                              </span>
                            )}
                          </div>

                          {/* Hover action toolbar */}
                          {!m.deleted && (
                            <div
                              className={`glass-strong absolute -top-3.5 hidden animate-scale-in gap-0.5 rounded-xl p-0.5 text-brand-text shadow-pop group-hover:flex ${
                                mine ? "left-2" : "right-2"
                              }`}
                            >
                              <button
                                type="button"
                                className="rounded-lg p-1 hover:bg-brand-lavender"
                                onClick={() => setPickerFor(pickerFor === m.id ? null : m.id)}
                                aria-label="React"
                                title="React"
                              >
                                <Smile size={14} />
                              </button>
                              <button
                                type="button"
                                className="rounded-lg p-1 hover:bg-brand-lavender"
                                onClick={() => setReplyTo(m)}
                                aria-label="Reply"
                                title="Reply"
                              >
                                <Reply size={14} />
                              </button>
                              <button
                                type="button"
                                className="rounded-lg p-1 hover:bg-brand-lavender"
                                onClick={() => setForwardMsg(m)}
                                aria-label="Forward"
                                title="Forward"
                              >
                                <Forward size={14} />
                              </button>
                              {(canModerate || active.kind === "dm") && (
                                <button
                                  type="button"
                                  className="rounded-lg p-1 hover:bg-brand-lavender"
                                  onClick={() => togglePin(m.id)}
                                  aria-label={m.pinned ? "Unpin" : "Pin"}
                                  title={m.pinned ? "Unpin" : "Pin"}
                                >
                                  <Pin size={14} className={m.pinned ? "text-brand-primary" : ""} />
                                </button>
                              )}
                              {mine && (
                                <button
                                  type="button"
                                  className="rounded-lg p-1 hover:bg-brand-lavender"
                                  onClick={() => {
                                    setEditing(m.id);
                                    setText(m.text);
                                  }}
                                  aria-label="Edit"
                                  title="Edit"
                                >
                                  <Pencil size={14} />
                                </button>
                              )}
                              {(mine || isAdmin) && (
                                <button
                                  type="button"
                                  className="rounded-lg p-1 hover:bg-red-50 hover:text-red-600"
                                  onClick={() =>
                                    updateMessages(active.id, (ms) =>
                                      ms.map((x) => (x.id === m.id ? { ...x, deleted: true } : x))
                                    )
                                  }
                                  aria-label="Delete"
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          )}

                          {pickerFor === m.id && (
                            <div className="glass-strong absolute -bottom-10 left-0 z-10 flex animate-scale-in gap-1 rounded-xl p-1.5 shadow-pop">
                              {EMOJIS.map((e) => (
                                <button
                                  key={e}
                                  type="button"
                                  className="rounded-lg p-1 text-base hover:bg-brand-lavender"
                                  onClick={() => react(m.id, e)}
                                >
                                  {e}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {m.reactions.length > 0 && (
                          <div className={`mt-1 flex flex-wrap gap-1 ${mine ? "justify-end" : ""}`}>
                            {m.reactions.map((r) => (
                              <button
                                key={r.emoji}
                                type="button"
                                onClick={() => react(m.id, r.emoji)}
                                className="animate-scale-in rounded-full border border-white bg-white/80 px-2 py-0.5 text-xs text-brand-text shadow-sm transition hover:scale-105 hover:bg-brand-lavender"
                              >
                                {r.emoji} {r.count}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {typing && (
                <div className="flex items-center gap-2 text-xs italic text-brand-muted">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand-primary" />
                  {active.title} is typing...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Message Composer */}
            {!canPost ? (
              <div className="border-t border-brand-border bg-white p-4 text-center text-xs font-medium text-brand-muted">
                Only admins can publish updates in #{active.title}. You can react to announcements above.
              </div>
            ) : (
              <div className="relative border-t border-brand-border bg-white px-2 py-2.5 sm:p-3 sm:px-4">
                {composerEmoji && (
                  <div className="mb-2 flex w-fit max-w-full animate-scale-in flex-wrap gap-1 rounded-xl border border-white bg-white/90 p-1.5 shadow-pop">
                    {EMOJIS.map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => {
                          setText((t) => t + e);
                          setComposerEmoji(false);
                        }}
                        className="rounded-lg p-1.5 text-base hover:bg-brand-lavender"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                )}

                {mentionOpen && (
                  <div className="mb-2 flex max-h-32 animate-scale-in flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-white bg-brand-lavender/80 p-2">
                    {people.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setText((t) => `${t}${t && !t.endsWith(" ") ? " " : ""}@${u.username} `);
                          setMentionOpen(false);
                        }}
                        className="rounded-lg border border-brand-border bg-white px-2.5 py-1 text-xs font-semibold text-brand-deep hover:bg-brand-primary hover:text-white"
                      >
                        @{u.username}
                      </button>
                    ))}
                  </div>
                )}

                {(replyTo || editing) && (
                  <div className="mb-2 flex items-center justify-between rounded-xl bg-brand-lavender px-3 py-1.5 text-xs text-brand-deep">
                    <span className="truncate font-medium">
                      {editing ? "Editing message" : `Replying to: ${replyTo?.text.slice(0, 60)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTo(null);
                        setEditing(null);
                        setText("");
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {recording ? (
                  <div className="flex items-center justify-between gap-3 rounded-full border border-brand-primary/30 bg-brand-lavender px-4 py-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-brand-deep">
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
                      Recording voice message · {formatDuration(recordSeconds)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => finishVoiceRecording(false)}
                        className="rounded-full px-3 py-1 text-xs font-semibold text-brand-muted hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => finishVoiceRecording(true)}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white hover:bg-brand-deep"
                      >
                        <Square size={11} /> Send Voice
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-0.5 sm:gap-1.5 [&>button:not(:last-child)]:p-1.5 sm:[&>button:not(:last-child)]:p-2">
                    <button
                      type="button"
                      className="rounded-xl p-2 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                      title="Emoji"
                      onClick={() => {
                        setComposerEmoji((s) => !s);
                        setMentionOpen(false);
                      }}
                    >
                      <Smile size={18} />
                    </button>
                    <button
                      type="button"
                      className="rounded-xl p-2 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                      title="Mention teammate"
                      onClick={() => {
                        setMentionOpen((s) => !s);
                        setComposerEmoji(false);
                      }}
                    >
                      <AtSign size={18} />
                    </button>
                    <button
                      type="button"
                      className="rounded-xl p-2 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary"
                      title="Attach PDF or document"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip size={18} />
                    </button>
                    <button
                      type="button"
                      className="hidden rounded-xl p-2 text-brand-muted hover:bg-brand-lavender hover:text-brand-primary sm:block"
                      title="Upload image"
                      onClick={() => imageInputRef.current?.click()}
                    >
                      <ImageIcon size={18} />
                    </button>
                    <input
                      className="input min-w-0 flex-1 !rounded-full !bg-white/90 !px-3 sm:!px-3.5"
                      placeholder={`Message ${
                        active.kind === "dm" || active.channelType === "group"
                          ? active.title
                          : `#${active.title}`
                      }...`}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && send()}
                    />
                    {text.trim() ? (
                      <button
                        type="button"
                        className="btn-primary shrink-0 animate-scale-in !rounded-full !px-3"
                        onClick={() => send()}
                        aria-label="Send message"
                      >
                        <Send size={17} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="shrink-0 rounded-full bg-brand-lavender p-2.5 text-brand-primary transition-all duration-200 hover:bg-brand-primary hover:text-white active:scale-95"
                        onClick={() => {
                          setRecordSeconds(0);
                          setRecording(true);
                        }}
                        aria-label="Record voice message"
                        title="Record voice message"
                      >
                        <Mic size={18} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="grid h-full place-items-center text-sm text-brand-muted">
            Select a conversation to start messaging
          </div>
        )}
      </section>

      {/* D. Right Section: Project Tasks Component (when viewing a Project Channel) */}
      {isProjectChannel && (
        <ProjectTasksPanel
          desktopOpen={showTasksDesktop && !showInfo}
          mobileOpen={showTasksMobile && !showInfo}
          onCloseMobile={() => setShowTasksMobile(false)}
          project={active}
          allUsers={usersList}
          me={me}
          isAdmin={isAdmin}
        />
      )}

      {/* E. Collapsible Chat Info Drawer */}
      <ChatInfoDrawer
        open={showInfo}
        onClose={() => setShowInfo(false)}
        active={active}
        messages={messages}
        allUsers={usersList}
        meId={me.id}
        isAdmin={isAdmin}
        onStartDm={(uid) => selectConversation(`d:${uid}`)}
        onToggleMute={(cid) =>
          persist((prev) => ({
            ...prev,
            channels: prev.channels.map((c) => (c.id === cid ? { ...c, muted: !c.muted } : c)),
          }))
        }
        onAddMember={(cid, uid) =>
          persist((prev) => ({
            ...prev,
            channels: prev.channels.map((c) =>
              c.id === cid && !c.members.includes(uid)
                ? { ...c, members: [...c.members, uid] }
                : c
            ),
          }))
        }
        onRemoveMember={(cid, uid) =>
          persist((prev) => ({
            ...prev,
            channels: prev.channels.map((c) =>
              c.id === cid ? { ...c, members: c.members.filter((m) => m !== uid) } : c
            ),
          }))
        }
        onUpdateChannelSettings={(cid, patch) =>
          persist((prev) => ({
            ...prev,
            channels: prev.channels.map((c) => (c.id === cid ? { ...c, ...patch } : c)),
          }))
        }
        onUnpinMessage={(mid) => togglePin(mid)}
      />

      <NewConversationModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        initialMode={newModalMode}
        isAdmin={isAdmin}
        people={people}
        meId={me.id}
        onStartDm={(uid) => selectConversation(`d:${uid}`)}
        onCreateGroupOrChannel={handleCreateConversation}
      />

      <ForwardModal
        open={!!forwardMsg}
        onClose={() => setForwardMsg(null)}
        message={forwardMsg}
        conversations={allConversations}
        onForward={handleForward}
      />
    </div>
  );
}
