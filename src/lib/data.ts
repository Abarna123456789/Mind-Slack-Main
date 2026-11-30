import type {
  ActivityItem,
  CallItem,
  Channel,
  FileItem,
  Idea,
  Message,
  NotificationItem,
  Task,
  User,
} from "./types";

export const DEMO_USERS: User[] = [
  { id: "u1", name: "Arun Kumar", username: "arun", email: "admin@mindcarve.com", role: "admin", department: "Management", designation: "Managing Director", presence: "online", active: true, approved: true, password: "admin123" },
  { id: "u2", name: "Priya Sharma", username: "priya", email: "manager@mindcarve.com", role: "manager", department: "Content", designation: "Team Lead - Content", presence: "online", active: true, approved: true, password: "manager123" },
  { id: "u3", name: "Karthik Raja", username: "karthik", email: "employee@mindcarve.com", role: "employee", department: "Design", designation: "UI/UX Designer", presence: "online", active: true, approved: true, password: "employee123" },
  { id: "u4", name: "Divya Lakshmi", username: "divya", email: "divya@mindcarve.com", role: "employee", department: "Marketing", designation: "Marketing Executive", presence: "away", active: true, approved: true, password: "divya123" },
  { id: "u5", name: "Suresh Babu", username: "suresh", email: "suresh@mindcarve.com", role: "employee", department: "Development", designation: "Frontend Developer", presence: "offline", active: true, approved: true, password: "suresh123" },
  { id: "u6", name: "Meena Iyer", username: "meena", email: "meena@mindcarve.com", role: "employee", department: "Content", designation: "Content Writer", presence: "online", active: true, approved: true, password: "meena123" },
  { id: "u7", name: "Vignesh S", username: "vignesh", email: "vignesh@mindcarve.com", role: "employee", department: "Development", designation: "Backend Developer", presence: "offline", active: true, approved: false, password: "vignesh123" },
  { id: "u8", name: "Anitha R", username: "anitha", email: "anitha@mindcarve.com", role: "employee", department: "HR", designation: "HR Executive", presence: "away", active: true, approved: true, password: "anitha123" },
];

export const CHANNELS: Channel[] = [
  { id: "c1", name: "company-announcements", description: "Official company-wide updates from management", type: "announcement", members: ["u1", "u2", "u3", "u4", "u5", "u6", "u8"], unread: 2, onlyAdminsPost: true, createdBy: "u1" },
  { id: "c0", name: "general", description: "Company-wide daily coordination and quick updates", type: "department", members: ["u1", "u2", "u3", "u4", "u5", "u6", "u8"], unread: 1, createdBy: "u1" },
  { id: "c2", name: "design-team", description: "Design discussions, reviews and assets", type: "department", members: ["u1", "u3", "u4"], unread: 3, createdBy: "u1" },
  { id: "c4", name: "development-team", description: "Engineering updates, PR reviews and deployments", type: "department", members: ["u1", "u5", "u3"], unread: 1, createdBy: "u1" },
  { id: "c3", name: "content-team", description: "Scripts, captions and content calendar", type: "department", members: ["u1", "u2", "u6"], unread: 0, createdBy: "u2" },
  { id: "c6", name: "marketing-team", description: "Campaign planning and analytics reports", type: "department", members: ["u1", "u4", "u6"], unread: 0, createdBy: "u1" },
  { id: "c7", name: "hr-team", description: "Onboarding, policies and team culture", type: "department", members: ["u1", "u8"], unread: 0, isPrivate: true, createdBy: "u1" },
  { id: "c5", name: "project-mindcarve-web", description: "Website redesign project sprint", type: "project", members: ["u1", "u2", "u3", "u5"], unread: 2, createdBy: "u1" },
  { id: "c8", name: "project-mobile-app", description: "MindCarve iOS & Android companion app", type: "project", members: ["u1", "u2", "u3", "u5", "u6"], unread: 1, createdBy: "u1" },
  { id: "c9", name: "project-q4-campaign", description: "Q4 festive marketing & content campaign", type: "project", members: ["u1", "u2", "u3", "u4", "u6", "u8"], unread: 0, createdBy: "u2" },
  { id: "g1", name: "Launch Squad", description: "Cross-team launch group for MindCarve 2.0", type: "group", members: ["u1", "u2", "u3", "u4", "u5"], unread: 2, createdBy: "u1" },
  { id: "g2", name: "Daily Standup", description: "Quick morning check-ins & blockers", type: "group", members: ["u1", "u3", "u5", "u6"], unread: 0, createdBy: "u2" },
];

const r = (emoji: string, count: number) => ({ emoji, count });

export const CHANNEL_MESSAGES: Record<string, Message[]> = {
  c1: [
    { id: "m1", senderId: "u1", text: "Good morning team! Welcome to MindCarve Connect. From today, all official communication will happen here instead of WhatsApp.", time: "09:00", date: "Yesterday", pinned: true, delivered: true, read: true, reactions: [r("🎉", 6), r("👍", 4)] },
    { id: "m2", senderId: "u1", text: "Please complete your profile and check your department channels. Q4 Townhall slides are attached below.", time: "09:05", date: "Today", delivered: true, read: true, reactions: [r("✅", 3)], attachment: { kind: "file", name: "townhall-q4-brief.pdf", size: "1.2 MB" } },
  ],
  c0: [
    { id: "m0", senderId: "u8", text: "Happy Friday everyone! Reminder to log your sprint tasks before 5 PM.", time: "09:15", date: "Today", delivered: true, read: true, reactions: [r("👍", 5)] },
    { id: "m0b", senderId: "u3", text: "Thanks @anitha! Just shared the updated brand deck in #design-team.", time: "09:22", date: "Today", delivered: true, read: true, reactions: [] },
  ],
  c2: [
    { id: "m1", senderId: "u3", text: "Uploaded the new dashboard concept. @divya please review the purple accent usage.", time: "10:12", date: "Today", pinned: true, delivered: true, read: true, reactions: [r("🔥", 2)], attachment: { kind: "image", name: "dashboard-concept-v2.png", size: "1.8 MB" } },
    { id: "m2", senderId: "u4", text: "@karthik Looks super clean! Let's keep the lavender surfaces subtle on mobile too.", time: "10:20", date: "Today", delivered: true, read: true, reactions: [], replyTo: "m1" },
    { id: "m3", senderId: "u3", text: "Recorded a quick walkthrough voice note for the spacing updates.", time: "10:25", date: "Today", delivered: true, read: true, reactions: [r("👍", 1)], attachment: { kind: "voice", name: "design-walkthrough.webm", duration: "0:34" } },
  ],
  c3: [
    { id: "m1", senderId: "u2", text: "Reminder: Content calendar for next week is due Friday.", time: "11:00", date: "Today", delivered: true, read: true, reactions: [] },
  ],
  c4: [
    { id: "m1", senderId: "u5", text: "Sprint branch merged. Please pull latest main before testing.", time: "14:10", date: "Today", delivered: true, read: true, reactions: [r("👍", 2)] },
  ],
  c5: [
    { id: "m1", senderId: "u2", text: "Homepage wireframe is approved. Moving to high-fidelity design.", time: "12:30", date: "Today", delivered: true, read: true, reactions: [r("🎯", 3)] },
    { id: "m2", senderId: "u3", text: "Here is the reference link for the hero section.", time: "12:41", date: "Today", delivered: true, read: true, reactions: [], attachment: { kind: "link", name: "https://example.com/hero-reference" } },
  ],
  c6: [
    { id: "m1", senderId: "u4", text: "October campaign report is ready.", time: "16:00", date: "Yesterday", delivered: true, read: true, reactions: [], attachment: { kind: "file", name: "october-report.pdf", size: "420 KB" } },
  ],
  c7: [
    { id: "m1", senderId: "u8", text: "Updated onboarding checklist for new hires is uploaded.", time: "10:00", date: "Yesterday", delivered: true, read: true, reactions: [r("👍", 2)] },
  ],
  c8: [
    { id: "c8m1", senderId: "u1", text: "Welcome to the Mobile App sprint channel. Let's track API integration and UI polish tasks on the right.", time: "10:00", date: "Today", pinned: true, delivered: true, read: true, reactions: [r("🚀", 3)] },
    { id: "c8m2", senderId: "u5", text: "Push notification service prototype is ready for testing @karthik.", time: "10:18", date: "Today", delivered: true, read: true, reactions: [r("👍", 2)] },
  ],
  c9: [
    { id: "c9m1", senderId: "u2", text: "Q4 festive campaign kick-off! Please review assigned deliverables in the task panel.", time: "11:05", date: "Today", delivered: true, read: true, reactions: [r("🎯", 2)] },
  ],
  g1: [
    { id: "g1m1", senderId: "u1", text: "Team, let's finalize the MindCarve Connect rollout checklist today.", time: "11:15", date: "Today", pinned: true, delivered: true, read: true, reactions: [r("🚀", 3)] },
    { id: "g1m2", senderId: "u5", text: "Frontend messaging layout is ready for review @arun @karthik.", time: "11:24", date: "Today", delivered: true, read: true, reactions: [r("🔥", 2)] },
  ],
  g2: [
    { id: "g2m1", senderId: "u2", text: "Morning standup: share your top 2 tasks for today.", time: "09:30", date: "Today", delivered: true, read: true, reactions: [] },
  ],
};

export const DM_MESSAGES: Record<string, Message[]> = {
  u1: [
    { id: "d1", senderId: "u1", text: "Karthik, can you share the status of the landing page?", time: "09:30", date: "Today", delivered: true, read: true, reactions: [] },
    { id: "d2", senderId: "u3", text: "Yes sir, 80% done. Will share by evening.", time: "09:34", date: "Today", delivered: true, read: true, reactions: [r("👍", 1)] },
  ],
  u2: [
    { id: "d1", senderId: "u2", text: "Hi, please join the quick huddle call at 3 PM.", time: "13:05", date: "Today", delivered: true, read: false, reactions: [] },
  ],
  u3: [
    { id: "d1", senderId: "u3", text: "Sir, the new purple & white theme is ready for your review.", time: "10:40", date: "Today", delivered: true, read: true, reactions: [] },
    { id: "d2", senderId: "u1", text: "Great, share the Figma link.", time: "10:45", date: "Today", delivered: true, read: true, reactions: [] },
  ],
  u4: [
    { id: "d1", senderId: "u4", text: "Hey! Did you see the new brand colors?", time: "15:20", date: "Yesterday", delivered: true, read: true, reactions: [r("😍", 1)] },
  ],
  u5: [],
  u6: [],
  u8: [],
};

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const TASKS: Task[] = [
  { id: "t1", title: "Design landing page hero section", description: "Create hero with CTA and illustration following brand palette.", projectId: "c5", assigneeId: "u3", assignedBy: "u1", priority: "High", status: "In Progress", deadline: day(2), progress: 65, comments: 4, attachments: 2 },
  { id: "t2", title: "Prepare October marketing report", description: "Compile campaign analytics and insights.", projectId: "c9", assigneeId: "u4", assignedBy: "u2", priority: "Medium", status: "Under Review", deadline: day(1), progress: 90, comments: 2, attachments: 1 },
  { id: "t3", title: "Fix client website contact form", description: "Form not submitting on mobile Safari. Client escalated.", projectId: "c5", assigneeId: "u5", assignedBy: "u1", priority: "Critical", status: "In Progress", deadline: day(-1), progress: 40, comments: 7, attachments: 0 },
  { id: "t4", title: "Write 10 Instagram captions", description: "Festival campaign captions in Tamil and English.", projectId: "c9", assigneeId: "u6", assignedBy: "u2", priority: "Low", status: "To Do", deadline: day(5), progress: 0, comments: 1, attachments: 0 },
  { id: "t5", title: "Update employee onboarding checklist", description: "Add MindCarve Connect login steps.", assigneeId: "u8", assignedBy: "u1", priority: "Medium", status: "Completed", deadline: day(-3), progress: 100, comments: 3, attachments: 1 },
  { id: "t6", title: "Deploy staging build for client demo", description: "Deploy latest build and share URL with the client.", projectId: "c5", assigneeId: "u5", assignedBy: "u1", priority: "Critical", status: "To Do", deadline: day(0), progress: 10, comments: 2, attachments: 0 },
  { id: "t7", title: "Brand guideline PDF revision", description: "Add the new purple accent rules.", projectId: "c5", assigneeId: "u3", assignedBy: "u2", priority: "High", status: "On Hold", deadline: day(7), progress: 25, comments: 0, attachments: 1 },
  { id: "t8", title: "Prepare weekly content calendar", description: "Plan posts for all social channels.", projectId: "c9", assigneeId: "u6", assignedBy: "u2", priority: "Medium", status: "In Progress", deadline: day(3), progress: 55, comments: 5, attachments: 0 },
  { id: "t9", title: "Implement mobile push notifications", description: "Connect FCM token registration and notification deep links.", projectId: "c8", assigneeId: "u5", assignedBy: "u1", priority: "High", status: "In Progress", deadline: day(4), progress: 50, comments: 2, attachments: 1 },
  { id: "t10", title: "Design mobile app onboarding screens", description: "Create 3-step onboarding flow matching MindCarve palette.", projectId: "c8", assigneeId: "u3", assignedBy: "u1", priority: "Medium", status: "To Do", deadline: day(6), progress: 15, comments: 1, attachments: 0 },
];

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", kind: "mention", title: "You were mentioned", body: "Karthik mentioned you in #design-team", time: "10 min ago", read: false },
  { id: "n2", kind: "task", title: "New task assigned", body: "Design landing page hero section", time: "1 hr ago", read: false },
  { id: "n3", kind: "critical", title: "Critical task overdue", body: "Fix client website contact form is overdue by 1 day", time: "2 hr ago", read: false },
  { id: "n4", kind: "deadline", title: "Deadline reminder", body: "Deploy staging build is due today", time: "3 hr ago", read: true },
  { id: "n5", kind: "chat", title: "New message", body: "Priya Sharma sent you a message", time: "5 hr ago", read: true },
  { id: "n6", kind: "system", title: "Inactive reminder", body: "You have unread messages in 2 channels", time: "Yesterday", read: true },
];

export const IDEAS: Idea[] = [
  { id: "i1", title: "Weekly design critique sessions", description: "A 30-minute weekly session where designers share work and get feedback.", authorId: "u3", category: "Process", tags: ["design", "culture"], votes: 14, comments: 6, status: "Approved", progress: 40 },
  { id: "i2", title: "Client success dashboard", description: "A simple dashboard to track client satisfaction and project health.", authorId: "u2", category: "Product", tags: ["clients", "analytics"], votes: 9, comments: 3, status: "Under Review", progress: 10 },
  { id: "i3", title: "Monthly learning day", description: "One day per month for skill building and workshops.", authorId: "u8", category: "HR", tags: ["learning"], votes: 21, comments: 11, status: "In Progress", progress: 70 },
  { id: "i4", title: "Reel series: Behind the Brand", description: "Short reels showing how MindCarve builds brand stories.", authorId: "u6", category: "Marketing", tags: ["video", "social"], votes: 7, comments: 2, status: "New", progress: 0 },
];

export const FILES: FileItem[] = [
  { id: "f1", name: "dashboard-concept-v2.png", kind: "image", size: "1.8 MB", by: "u3", channel: "design-team", date: "Today" },
  { id: "f2", name: "october-report.pdf", kind: "file", size: "420 KB", by: "u4", channel: "marketing-team", date: "Today" },
  { id: "f3", name: "https://example.com/hero-reference", kind: "link", size: "-", by: "u3", channel: "project-mindcarve-web", date: "Yesterday" },
  { id: "f4", name: "brand-promo-cut.mp4", kind: "video", size: "24 MB", by: "u6", channel: "content-team", date: "2 days ago" },
  { id: "f5", name: "townhall-q4-brief.pdf", kind: "file", size: "1.2 MB", by: "u1", channel: "company-announcements", date: "Today" },
];

export const ACTIVITY: ActivityItem[] = [
  { id: "a1", who: "Karthik Raja", action: "updated task 'Design landing page hero section' to In Progress", time: "10 min ago" },
  { id: "a2", who: "Priya Sharma", action: "created channel #content-team", time: "1 hr ago" },
  { id: "a3", who: "Suresh Babu", action: "uploaded staging-build-notes.pdf", time: "2 hr ago" },
  { id: "a4", who: "Anitha R", action: "completed task 'Update employee onboarding checklist'", time: "Yesterday" },
  { id: "a5", who: "Vignesh S", action: "registered and is awaiting approval", time: "Yesterday" },
];

export const CALLS: CallItem[] = [
  { id: "call1", title: "Design Review Huddle", kind: "huddle", participants: ["u1", "u3", "u4"], time: "Today · 10:30 AM", duration: "18 min", status: "completed" },
  { id: "call2", title: "Priya Sharma", kind: "voice", participants: ["u2"], time: "Today · 1:05 PM", duration: "Missed", status: "missed" },
  { id: "call3", title: "Launch Squad Sync", kind: "video", participants: ["u1", "u2", "u3", "u5"], time: "Yesterday · 4:15 PM", duration: "32 min", status: "completed" },
];

export const PERMISSIONS = [
  "View all members",
  "Create channels",
  "Post announcements",
  "Assign tasks",
  "Manage critical tasks",
  "Manage brainstorm space",
  "Manage files",
  "View reports",
];

export const ROLE_PERMISSIONS: Record<string, boolean[]> = {
  Admin: [true, true, true, true, true, true, true, true],
  "Manager / Team Lead": [true, false, false, true, true, true, false, true],
  Employee: [true, false, false, false, false, false, false, false],
};

export const getUser = (id: string) => DEMO_USERS.find((u) => u.id === id);
export const initials = (name: string) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
