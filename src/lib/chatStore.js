"use client";

import { CHANNELS, CHANNEL_MESSAGES, DM_MESSAGES } from "./data";

const STORE_KEY = "mc_chat_state_v2";

function initialMessages() {
  return {
    ...Object.fromEntries(Object.entries(CHANNEL_MESSAGES).map(([k, v]) => [`c:${k}`, v])),
    ...Object.fromEntries(Object.entries(DM_MESSAGES).map(([k, v]) => [`d:${k}`, v])),
  };
}

export function loadChatState() {
  const fallback = {
    channels: CHANNELS,
    messages: initialMessages(),
    dmUnread: { u2: 1 },
  };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      channels: Array.isArray(parsed.channels) ? parsed.channels : fallback.channels,
      messages: parsed.messages && typeof parsed.messages === "object" ? parsed.messages : fallback.messages,
      dmUnread: parsed.dmUnread && typeof parsed.dmUnread === "object" ? parsed.dmUnread : fallback.dmUnread,
    };
  } catch {
    return fallback;
  }
}

export function saveChatState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function clearChatState() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {}
}

/* ---------- Custom chat lists (WhatsApp-style "lists") ---------- */
// Each list: { id, name, convIds: ["c:c5", "d:u2", ...] }. Stored per user.
const listsKey = (userId) => `mc_chat_lists_${userId}`;

export function loadChatLists(userId) {
  if (!userId) return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(listsKey(userId)) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((l) => l && l.id && typeof l.name === "string" && Array.isArray(l.convIds))
      : [];
  } catch {
    return [];
  }
}

export function saveChatLists(userId, lists) {
  if (!userId) return;
  try {
    localStorage.setItem(listsKey(userId), JSON.stringify(lists));
  } catch {}
}
