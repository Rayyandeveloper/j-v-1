export type GoalStatus = "not-started" | "in-progress" | "completed";

export type GoalCategory =
  | "personal"
  | "career"
  | "health"
  | "learning"
  | "finance"
  | "other";

export type Goal = {
  id: string;
  title: string;
  description: string;
  progress: number;
  deadline: string;
  status: GoalStatus;
  category: GoalCategory;
  createdAt: string;
};

export type CreateGoalInput = {
  title: string;
  description?: string;
  progress?: number;
  deadline: string;
  status?: GoalStatus;
  category: GoalCategory;
};

export type UpdateGoalInput = Partial<Omit<Goal, "id" | "createdAt">>;

export const GOAL_CATEGORIES: { value: GoalCategory; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "career", label: "Career" },
  { value: "health", label: "Health" },
  { value: "learning", label: "Learning" },
  { value: "finance", label: "Finance" },
  { value: "other", label: "Other" },
];

export const GOAL_STATUSES: { value: GoalStatus; label: string }[] = [
  { value: "not-started", label: "Not Started" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];
