export type Role = "admin" | "manager" | "employee";
export type Presence = "online" | "away" | "offline";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  role: Role;
  department: string;
  designation: string;
  presence: Presence;
  active: boolean;
  approved: boolean;
  password?: string;
  companyId?: string;
  companyName?: string;
}

export interface Channel {
  id: string;
  name: string;
  description: string;
  type: "announcement" | "department" | "project" | "group";
  members: string[];
  unread: number;
  isPrivate?: boolean;
  onlyAdminsPost?: boolean;
  muted?: boolean;
  createdBy?: string;
}

export interface Attachment {
  kind: "file" | "image" | "video" | "link" | "voice";
  name: string;
  size?: string;
  duration?: string;
  url?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  time: string;
  date?: string;
  replyTo?: string;
  forwardedFrom?: string;
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  delivered?: boolean;
  read?: boolean;
  reactions: { emoji: string; count: number }[];
  attachment?: Attachment;
}

export type TaskStatus = "To Do" | "In Progress" | "Under Review" | "Completed" | "On Hold";
export type Priority = "Low" | "Medium" | "High" | "Critical";

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId?: string;
  assigneeId: string;
  assignedBy: string;
  priority: Priority;
  status: TaskStatus;
  deadline: string; // ISO date
  progress: number;
  comments: number;
  attachments: number;
}

export interface NotificationItem {
  id: string;
  kind: "mention" | "task" | "critical" | "deadline" | "chat" | "system";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  authorId: string;
  category: string;
  tags: string[];
  votes: number;
  comments: number;
  status: "New" | "Under Review" | "Approved" | "In Progress" | "Rejected";
  progress: number;
}

export interface FileItem {
  id: string;
  name: string;
  kind: "file" | "image" | "video" | "link" | "voice";
  size: string;
  by: string;
  channel: string;
  date: string;
}

export interface ActivityItem {
  id: string;
  who: string;
  action: string;
  time: string;
}

export interface CallItem {
  id: string;
  title: string;
  kind: "voice" | "video" | "huddle";
  participants: string[];
  time: string;
  duration: string;
  status: "completed" | "missed" | "ongoing";
}
