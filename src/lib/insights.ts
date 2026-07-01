import type { Goal } from "@/types/goal";
import type { Note } from "@/types/note";
import type { Project } from "@/types/project";
import type { Roadmap } from "@/types/roadmap";
import type { Task } from "@/types/task";

export type InsightItem = {
  title: string;
  detail: string;
  tone: "positive" | "info" | "warning";
};

export function buildInsights(tasks: Task[], goals: Goal[], notes: Note[], roadmaps: Roadmap[], projects: Project[]): InsightItem[] {
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const activeGoals = goals.filter((goal) => goal.status === "in-progress").length;
  const completedGoals = goals.filter((goal) => goal.status === "completed").length;
  const focusProjects = projects.filter((project) => project.status === "active").length;

  const suggestions: InsightItem[] = [];

  if (completionRate >= 70) {
    suggestions.push({
      title: "Momentum is strong",
      detail: `${completionRate}% of your tasks are complete. You are trending toward a very productive week.`,
      tone: "positive",
    });
  } else {
    suggestions.push({
      title: "A lighter sprint would help",
      detail: `You have ${tasks.length - completedTasks} pending tasks. Breaking them into two focused sessions may raise output quickly.`,
      tone: "warning",
    });
  }

  if (activeGoals > 0) {
    suggestions.push({
      title: "Goal focus is healthy",
      detail: `${activeGoals} goals are still active and ${completedGoals} goals are already complete.`,
      tone: "info",
    });
  }

  if (notes.length > 0) {
    suggestions.push({
      title: "Your notes are building context",
      detail: `You have ${notes.length} notes ready to support future plans and ideas.`,
      tone: "info",
    });
  }

  if (roadmaps.length > 0 && focusProjects > 0) {
    suggestions.push({
      title: "Plan alignment looks good",
      detail: `Your roadmap and ${focusProjects} active projects are moving together.`,
      tone: "positive",
    });
  }

  return suggestions;
}
