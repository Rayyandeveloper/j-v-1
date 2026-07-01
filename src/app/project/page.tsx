"use client";

import { useMemo, useState } from "react";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useTasks } from "@/hooks/useTasks";
import { useNotes } from "@/hooks/useNotes";
import type { Project, ProjectStatus } from "@/types/project";

const statusStyles: Record<ProjectStatus, string> = {
  planning: "text-slate-400",
  active: "text-[#00E5FF]",
  paused: "text-orange-400",
  completed: "text-green-400",
};

export default function ProjectPage() {
  const { tasks } = useTasks();
  const { notes } = useNotes();
  const [projects, setProjects] = useLocalStorage<Project[]>("jarvis-projects", []);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("planning");

  const totalProgress = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round(projects.reduce((acc, project) => acc + project.progress, 0) / projects.length);
  }, [projects]);

  const linkedData = useMemo(
    () =>
      projects.map((project) => ({
        project,
        tasks: tasks.filter((task) => task.title.toLowerCase().includes(project.title.toLowerCase()) || task.description.toLowerCase().includes(project.title.toLowerCase())),
        notes: notes.filter((note) => note.title.toLowerCase().includes(project.title.toLowerCase()) || note.content.toLowerCase().includes(project.title.toLowerCase())),
      })),
    [notes, projects, tasks]
  );

  const addProject = () => {
    if (!title.trim()) return;
    setProjects((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        status,
        progress: status === "completed" ? 100 : status === "active" ? 45 : 20,
        createdAt: new Date().toISOString(),
      },
    ]);
    setTitle("");
    setDescription("");
    setStatus("planning");
  };

  const removeProject = (id: string) => {
    setProjects((prev) => prev.filter((project) => project.id !== id));
  };

  return (
    <ModuleLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Project Assistant</h1>
            <p className="mt-1 text-sm text-slate-500">Create projects, track milestones, and see linked tasks and notes.</p>
          </div>
          <div className="rounded-2xl border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-4 py-2 text-sm text-[#00E5FF]">
            Progress {totalProgress}%
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">New project</p>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
              placeholder="Project title"
            />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
              rows={4}
              placeholder="Describe milestones and goals"
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ProjectStatus)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#020617]/70 px-3 py-2 text-sm text-white"
            >
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
            <Button onClick={addProject}>
              <Icon name="plus" size={16} />
              Add project
            </Button>
          </GlassCard>

          <GlassCard className="space-y-4">
            <p className="text-lg font-semibold text-white">Projects</p>
            {projects.length === 0 ? (
              <p className="text-sm text-slate-500">No projects yet. Add a project to start tracking milestones.</p>
            ) : (
              <div className="space-y-3">
                {linkedData.map(({ project, tasks, notes }) => (
                  <div key={project.id} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{project.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{project.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${statusStyles[project.status]}`}>
                          {project.status}
                        </span>
                        <Button variant="danger" size="sm" onClick={() => removeProject(project.id)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.06] bg-[#020617]/70 p-3 text-sm">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Linked tasks</p>
                        <p className="mt-2 text-base font-semibold text-white">{tasks.length}</p>
                        {tasks.slice(0, 2).map((task) => (
                          <p key={task.id} className="mt-1 text-xs text-slate-400">
                            {task.title}
                          </p>
                        ))}
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-[#020617]/70 p-3 text-sm">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Linked notes</p>
                        <p className="mt-2 text-base font-semibold text-white">{notes.length}</p>
                        {notes.slice(0, 2).map((note) => (
                          <p key={note.id} className="mt-1 text-xs text-slate-400">
                            {note.title}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </ModuleLayout>
  );
}
