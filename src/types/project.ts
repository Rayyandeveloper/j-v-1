export type ProjectStatus = "planning" | "active" | "paused" | "completed";

export type Project = {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  createdAt: string;
};

export type CreateProjectInput = {
  title: string;
  description?: string;
  status?: ProjectStatus;
  progress?: number;
};
