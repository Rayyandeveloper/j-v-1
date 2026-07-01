import type { Goal } from "@/types/goal";
import type { Note } from "@/types/note";
import type { Project } from "@/types/project";
import type { Roadmap } from "@/types/roadmap";
import type { Task } from "@/types/task";

export type SearchResult = {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
};

export function searchWorkspace(
  query: string,
  tasks: Task[],
  goals: Goal[],
  notes: Note[],
  roadmaps: Roadmap[],
  projects: Project[]
): SearchResult[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const results: SearchResult[] = [];

  tasks.forEach((task) => {
    if ([task.title, task.description].join(" ").toLowerCase().includes(trimmed)) {
      results.push({
        id: task.id,
        title: task.title,
        description: task.description || "Task",
        href: "/tasks",
        category: "Tasks",
      });
    }
  });

  goals.forEach((goal) => {
    if ([goal.title, goal.description].join(" ").toLowerCase().includes(trimmed)) {
      results.push({
        id: goal.id,
        title: goal.title,
        description: goal.description || "Goal",
        href: "/goals",
        category: "Goals",
      });
    }
  });

  notes.forEach((note) => {
    if ([note.title, note.content].join(" ").toLowerCase().includes(trimmed)) {
      results.push({
        id: note.id,
        title: note.title,
        description: note.content.slice(0, 60) || "Note",
        href: "/notes",
        category: "Notes",
      });
    }
  });

  roadmaps.forEach((roadmap) => {
    if (roadmap.title.toLowerCase().includes(trimmed) || roadmap.content.toLowerCase().includes(trimmed)) {
      results.push({
        id: roadmap.id,
        title: roadmap.title,
        description: roadmap.content.slice(0, 60) || "Roadmap",
        href: "/planner",
        category: "Roadmaps",
      });
    }
  });

  projects.forEach((project) => {
    if ([project.title, project.description].join(" ").toLowerCase().includes(trimmed)) {
      results.push({
        id: project.id,
        title: project.title,
        description: project.description || "Project",
        href: "/project",
        category: "Projects",
      });
    }
  });

  return results.slice(0, 8);
}
