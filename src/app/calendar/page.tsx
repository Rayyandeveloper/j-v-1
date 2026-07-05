"use client";

import { useEffect, useMemo, useState } from "react";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useRoadmaps } from "@/hooks/useRoadmaps";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Project } from "@/types/project";

const views = ["month", "week", "day"] as const;

type ViewType = (typeof views)[number];

type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  category: "Task" | "Goal" | "Roadmap" | "Project" | "Event";
  date: string;
  startTime: string;
  endTime: string;
};

function formatDateLabel(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function CalendarPage() {
  const { tasks } = useTasks();
  const { goals } = useGoals();
  const { roadmaps } = useRoadmaps();
  const [projects] = useLocalStorage<Project[]>("jarvis-projects", []);
  const [view, setView] = useState<ViewType>("month");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const [customEvents, setCustomEvents] = useLocalStorage<CalendarEvent[]>("jarvis-calendar-events", []);

  const linkedEvents = useMemo<CalendarEvent[]>(() => {
    const taskEvents: CalendarEvent[] = tasks
      .filter((task) => !task.completed)
      .slice(0, 3)
      .map((task): CalendarEvent => ({
        id: task.id,
        title: task.title,
        description: task.description ?? "",
        category: "Task",
        date: task.dueDate,
        startTime: "09:00",
        endTime: "10:00",
      }));

    const goalEvents: CalendarEvent[] = goals.slice(0, 2).map((goal): CalendarEvent => ({
      id: goal.id,
      title: goal.title,
      description: goal.description ?? "",
      category: "Goal",
      date: goal.deadline,
      startTime: "11:00",
      endTime: "12:00",
    }));

    const roadmapEvents: CalendarEvent[] = roadmaps.slice(0, 2).map((roadmap): CalendarEvent => ({
      id: roadmap.id,
      title: roadmap.title,
      description: roadmap.content ?? "",
      category: "Roadmap",
      date: roadmap.createdAt,
      startTime: "14:00",
      endTime: "15:00",
    }));

    const projectEvents: CalendarEvent[] = projects.slice(0, 2).map((project): CalendarEvent => ({
      id: project.id,
      title: project.title,
      description: project.description ?? "",
      category: "Project",
      date: project.createdAt,
      startTime: "16:00",
      endTime: "17:00",
    }));

    return [...taskEvents, ...goalEvents, ...roadmapEvents, ...projectEvents];
  }, [tasks, goals, roadmaps, projects]);

  const events = useMemo(() => [...linkedEvents, ...customEvents], [linkedEvents, customEvents]);

  const nextEvents = useMemo(
    () =>
      events
        .slice()
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 8),
    [events]
  );

  const [formValues, setFormValues] = useState({
    title: "",
    description: "",
    date: selectedDate,
    startTime: "09:00",
    endTime: "10:00",
    category: "Event",
  });

  useEffect(() => {
    setFormValues((prev) => ({ ...prev, date: selectedDate }));
  }, [selectedDate]);

  const openEditor = (event?: CalendarEvent) => {
    if (event) {
      setEditingEvent(event);
      setFormValues({
        title: event.title,
        description: event.description,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        category: event.category,
      });
    } else {
      setEditingEvent(null);
      setFormValues((prev) => ({ ...prev, title: "", description: "", category: "Event" }));
    }
    setIsModalOpen(true);
  };

  const saveEvent = () => {
    const event: CalendarEvent = {
      id: editingEvent?.id ?? crypto.randomUUID(),
      title: formValues.title,
      description: formValues.description,
      category: formValues.category as CalendarEvent["category"],
      date: formValues.date,
      startTime: formValues.startTime,
      endTime: formValues.endTime,
    };

    setCustomEvents((current) => {
      if (editingEvent) {
        return current.map((entry) => (entry.id === editingEvent.id ? event : entry));
      }
      return [event, ...current];
    });
    setIsModalOpen(false);
  };

  const deleteEvent = (id: string) => {
    setCustomEvents((current) => current.filter((entry) => entry.id !== id));
  };

  const handleDragStart = (id: string) => setDragId(id);
  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    setCustomEvents((current) => {
      const copy = [...current];
      const from = copy.findIndex((item) => item.id === dragId);
      const to = copy.findIndex((item) => item.id === targetId);
      if (from === -1 || to === -1) return copy;
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setDragId(null);
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <ModuleLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Calendar</h1>
            <p className="mt-1 text-sm text-slate-500">Manage schedule, deadlines, and events across tasks, goals, and projects.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {views.map((item) => (
              <Button key={item} size="sm" variant={view === item ? "primary" : "secondary"} onClick={() => setView(item)}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Button>
            ))}
            <Button size="sm" variant="secondary" onClick={() => {
              setView("day");
              setSelectedDate(today);
            }}>
              Today
            </Button>
            <Button size="sm" variant="primary" onClick={() => openEditor()}>
              <Icon name="plus" size={14} />
              New Event
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.7fr_0.9fr]">
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-white">{view.toUpperCase()} SCHEDULE</p>
                <p className="text-sm text-slate-500">Drag and drop events, edit details, and keep deadlines on track.</p>
              </div>
              <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-sm text-slate-300">
                Selected: {formatDateLabel(selectedDate)}
              </div>
            </div>

            {view === "month" ? (
              <div className="grid grid-cols-7 gap-2 text-center text-[11px] uppercase tracking-[0.2em] text-slate-500">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="py-2">{day}</div>
                ))}
                {Array.from({ length: 35 }).map((_, index) => {
                  const date = new Date();
                  date.setDate(index + 1);
                  const iso = date.toISOString().slice(0, 10);
                  const dayEvents = events.filter((event) => event.date === iso);
                  return (
                    <div key={index} className="min-h-[90px] rounded-2xl border border-white/[0.05] bg-white/[0.03] p-3 text-left text-xs text-slate-300">
                      <div className="mb-2 font-semibold text-slate-100">{date.getDate()}</div>
                      {dayEvents.slice(0, 2).map((event) => (
                        <div key={event.id} className="mb-1 rounded-lg bg-[#00E5FF]/10 px-2 py-1 text-[11px] text-[#00E5FF]">
                          {event.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ) : view === "week" ? (
              <div className="space-y-3">
                {Array.from({ length: 7 }).map((_, index) => {
                  const date = new Date();
                  date.setDate(date.getDate() + index - date.getDay());
                  const iso = date.toISOString().slice(0, 10);
                  const dayEvents = events.filter((event) => event.date === iso);
                  return (
                    <div key={iso} className="rounded-2xl border border-white/[0.05] bg-white/[0.03] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-white">{formatDateLabel(iso)}</p>
                          <p className="text-xs text-slate-500">{dayEvents.length} event(s)</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => setSelectedDate(iso)}>
                          View
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {dayEvents.length === 0 ? (
                          <div className="rounded-xl border border-white/[0.05] bg-[#020617]/80 p-3 text-sm text-slate-500">No events scheduled.</div>
                        ) : (
                          dayEvents.map((event) => (
                            <div
                              key={event.id}
                              className="rounded-xl border border-white/[0.05] bg-[#020617]/80 p-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-white">{event.title}</p>
                                  <p className="text-xs text-slate-500">{event.startTime} — {event.endTime}</p>
                                </div>
                                <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-[#00E5FF]">
                                  {event.category}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {events.filter((event) => event.date === selectedDate).length === 0 ? (
                  <div className="rounded-2xl border border-white/[0.05] bg-[#020617]/80 p-8 text-center text-sm text-slate-500">
                    No events for this day. Create one to stay on track.
                  </div>
                ) : (
                  events
                    .filter((event) => event.date === selectedDate)
                    .map((event) => (
                      <div
                        key={event.id}
                        draggable
                        onDragStart={() => handleDragStart(event.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(event.id)}
                        className="rounded-2xl border border-white/[0.05] bg-[#020617]/80 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-white">{event.title}</p>
                            <p className="text-xs text-slate-500">{event.startTime} — {event.endTime}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="secondary" onClick={() => openEditor(event)}>
                              Edit
                            </Button>
                            {event.category === "Event" && (
                              <Button size="sm" variant="danger" onClick={() => deleteEvent(event.id)}>
                                Delete
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}
          </GlassCard>

          <div className="space-y-4">
            <GlassCard>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white">Upcoming events</p>
                <span className="text-xs text-slate-500">Next 8</span>
              </div>
              <div className="mt-4 space-y-3">
                {nextEvents.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.category} • {formatDateLabel(item.date)}</p>
                      </div>
                      <span className="text-[11px] text-slate-400">{item.startTime}</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingEvent ? "Edit event" : "Create event"}>
        <div className="space-y-4">
          <Input
            label="Title"
            value={formValues.title}
            onChange={(event) => setFormValues((prev) => ({ ...prev, title: event.target.value }))}
          />
          <Input
            label="Date"
            type="date"
            value={formValues.date}
            onChange={(event) => setFormValues((prev) => ({ ...prev, date: event.target.value }))}
          />
          <Input
            label="Start time"
            type="time"
            value={formValues.startTime}
            onChange={(event) => setFormValues((prev) => ({ ...prev, startTime: event.target.value }))}
          />
          <Input
            label="End time"
            type="time"
            value={formValues.endTime}
            onChange={(event) => setFormValues((prev) => ({ ...prev, endTime: event.target.value }))}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Category</label>
            <select
              value={formValues.category}
              onChange={(event) => setFormValues((prev) => ({ ...prev, category: event.target.value }))}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-slate-200"
            >
              <option value="Event">Event</option>
              <option value="Task">Task</option>
              <option value="Goal">Goal</option>
              <option value="Roadmap">Roadmap</option>
              <option value="Project">Project</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Description</label>
            <textarea
              rows={4}
              value={formValues.description}
              onChange={(event) => setFormValues((prev) => ({ ...prev, description: event.target.value }))}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-slate-200"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={saveEvent}>{editingEvent ? "Save changes" : "Create event"}</Button>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </ModuleLayout>
  );
}
