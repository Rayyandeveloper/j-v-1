import type {
  MotivationQuote,
  NavItem,
  RoadmapStep,
  ScheduleEvent,
  Suggestion,
  UserProfile,
  WeatherInfo,
  WeeklyData,
} from "@/types/dashboard";

export const userProfile: UserProfile = {
  name: "Hamza",
  greeting: "Welcome back!",
  avatar: "/avatar.svg",
};

export const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "layout-dashboard", href: "/" },
  { id: "voice", label: "Voice Assistant", icon: "mic", href: "/voice" },
  { id: "planner", label: "AI Planner", icon: "brain", href: "/planner" },
  { id: "tasks", label: "Tasks", icon: "check-square", href: "/tasks" },
  { id: "goals", label: "Goals", icon: "target", href: "/goals" },
  { id: "roadmaps", label: "Learning Roadmaps", icon: "map", href: "/roadmaps" },
  { id: "project", label: "Project Assistant", icon: "folder", href: "/project" },
  { id: "notes", label: "Notes", icon: "file-text", href: "/notes" },
  { id: "calendar", label: "Calendar", icon: "calendar", href: "/calendar" },
  { id: "analytics", label: "Analytics", icon: "bar-chart", href: "/analytics" },
  { id: "settings", label: "Settings", icon: "settings", href: "/settings" },
];

export const scheduleEvents: ScheduleEvent[] = [
  { id: "1", time: "09:00 AM", title: "Focus Session", color: "green" },
  { id: "2", time: "11:00 AM", title: "Team Meeting", color: "cyan" },
  { id: "3", time: "02:00 PM", title: "Study Time", color: "orange" },
  { id: "4", time: "07:00 PM", title: "Gym Time", color: "purple" },
];

export const roadmapSteps: RoadmapStep[] = [
  { id: 1, title: "HTML, CSS, JS", status: "completed" },
  { id: 2, title: "React & Next.js", status: "in-progress" },
  { id: 3, title: "AI Integration", status: "locked" },
  { id: 4, title: "Advanced Projects", status: "locked" },
];

export const aiSuggestions: Suggestion[] = [
  { id: "1", label: "Plan my day", icon: "calendar" },
  { id: "2", label: "Create a study roadmap", icon: "map" },
  { id: "3", label: "Suggest a project idea", icon: "lightbulb" },
  { id: "4", label: "Motivate me", icon: "zap" },
];

export const weeklyProductivity: WeeklyData[] = [
  { day: "Mon", hours: 3.2 },
  { day: "Tue", hours: 4.5 },
  { day: "Wed", hours: 2.8 },
  { day: "Thu", hours: 5.1 },
  { day: "Fri", hours: 3.9 },
  { day: "Sat", hours: 2.2 },
  { day: "Sun", hours: 1.8 },
];

export const focusHoursTotal = 23.5;
export const focusHoursGrowth = 12;

export const motivationQuote: MotivationQuote = {
  text: "The future depends on what you do today.",
  author: "Mahatma Gandhi",
};

export const weather: WeatherInfo = {
  temperature: "28°C",
  condition: "Clear",
  icon: "moon",
};
