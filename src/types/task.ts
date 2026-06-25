export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate: string;
};

export type UpdateTaskInput = Partial<Omit<Task, "id" | "createdAt">>;

export type TaskFilter = "all" | "completed" | "pending" | "high";

export type TaskSort = "dueDate" | "priority" | "createdAt";
