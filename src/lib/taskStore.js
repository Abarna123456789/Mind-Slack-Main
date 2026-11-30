"use client";

import { useEffect, useState } from "react";
import { TASKS } from "./data";

const TASK_STORE_KEY = "mc_tasks_state_v1";
const TASK_EVENT = "mc-tasks-updated";

export function loadTasks() {
  if (typeof window === "undefined") return TASKS;
  try {
    const raw = localStorage.getItem(TASK_STORE_KEY);
    if (!raw) return TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : TASKS;
  } catch {
    return TASKS;
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(TASK_STORE_KEY, JSON.stringify(tasks));
    window.dispatchEvent(new CustomEvent(TASK_EVENT, { detail: tasks }));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

/**
 * Shared reactive task state across TaskBoard and ProjectTasksPanel.
 */
export function useTasks() {
  const [tasks, setTasksState] = useState(TASKS);

  useEffect(() => {
    setTasksState(loadTasks());

    const onCustom = (e) => {
      if (Array.isArray(e.detail)) setTasksState(e.detail);
    };
    const onStorage = (e) => {
      if (e.key === TASK_STORE_KEY) setTasksState(loadTasks());
    };

    window.addEventListener(TASK_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(TASK_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const updateTasks = (updater) => {
    setTasksState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveTasks(next);
      return next;
    });
  };

  return [tasks, updateTasks];
}

