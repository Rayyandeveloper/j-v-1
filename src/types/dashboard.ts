export type NavItem = {
  id: string;
  label: string;
  icon: string;
  href: string;
  active?: boolean;
};

export type OverviewStat = {
  id: string;
  label: string;
  value: string;
  icon: string;
  color: "cyan" | "green" | "purple" | "orange";
};

export type ScheduleEvent = {
  id: string;
  time: string;
  title: string;
  color: "green" | "cyan" | "orange" | "purple";
};

export type QuickAction = {
  id: string;
  label: string;
  icon: string;
  color: "green" | "cyan" | "orange" | "blue";
};

export type RoadmapStep = {
  id: number;
  title: string;
  status: "completed" | "in-progress" | "locked";
};

export type GoalItem = {
  id: string;
  title: string;
  progress: number;
  color: "green" | "purple" | "orange";
};

export type Suggestion = {
  id: string;
  label: string;
  icon: string;
};

export type WeeklyData = {
  day: string;
  hours: number;
};

export type CurrentTask = {
  title: string;
  subtitle: string;
  progress: number;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  status: string;
};

export type UserProfile = {
  name: string;
  greeting: string;
  avatar: string;
};

export type WeatherInfo = {
  temperature: string;
  condition: string;
  icon: "moon" | "sun" | "cloud";
};

export type MotivationQuote = {
  text: string;
  author: string;
};
