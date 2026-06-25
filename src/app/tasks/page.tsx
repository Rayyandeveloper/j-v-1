"use client";

import { useMemo, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { Icon } from "@/components/ui/Icon";
import {
  filterTasks,
  searchTasks,
  sortTasks,
  useTasks,
} from "@/hooks/useTasks";
import type { Task, TaskFilter, TaskSort } from "@/types/task";

function TasksContent() {
  const searchParams = useSearchParams();
  const { tasks, isLoaded, createTask, updateTask, deleteTask, toggleComplete } =
    useTasks();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [sort, setSort] = useState<TaskSort>("dueDate");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setEditingTask(null);
      setModalOpen(true);
    }
  }, [searchParams]);

  const displayedTasks = useMemo(() => {
    const searched = searchTasks(tasks, search);
    const filtered = filterTasks(searched, filter);
    return sortTasks(filtered, sort);
  }, [tasks, search, filter, sort]);

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmit = (data: Parameters<typeof createTask>[0] & { completed?: boolean }) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      createTask(data);
    }
    closeModal();
  };

  if (!isLoaded) {
    return <LoadingState label="Loading tasks..." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your tasks, priorities, and deadlines
          </p>
        </div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={16} />
          Add Task
        </Button>
      </div>

      <div className="mb-6">
        <TaskFilters
          search={search}
          filter={filter}
          sort={sort}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onSortChange={setSort}
        />
      </div>

      {displayedTasks.length === 0 ? (
        <EmptyState
          icon="check-square"
          title={tasks.length === 0 ? "No tasks yet" : "No tasks match your filters"}
          description={
            tasks.length === 0
              ? "Create your first task to get started."
              : "Try adjusting your search or filters."
          }
          actionLabel={tasks.length === 0 ? "Add Task" : undefined}
          onAction={tasks.length === 0 ? openCreate : undefined}
        />
      ) : (
        <div className="space-y-3">
          {displayedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={toggleComplete}
              onEdit={openEdit}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingTask ? "Edit Task" : "Create Task"}
      >
        <TaskForm
          initial={editingTask ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </>
  );
}

export default function TasksPage() {
  return (
    <ModuleLayout>
      <Suspense fallback={<LoadingState label="Loading tasks..." />}>
        <TasksContent />
      </Suspense>
    </ModuleLayout>
  );
}
