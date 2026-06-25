"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { GOAL_CATEGORIES, GOAL_STATUSES } from "@/types/goal";
import type { CreateGoalInput, Goal, GoalCategory, GoalStatus } from "@/types/goal";

type GoalFormProps = {
  initial?: Goal;
  onSubmit: (data: CreateGoalInput | Omit<Goal, "id" | "createdAt">) => void;
  onCancel: () => void;
};

export function GoalForm({ initial, onSubmit, onCancel }: GoalFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [progress, setProgress] = useState(initial?.progress ?? 0);
  const [deadline, setDeadline] = useState(
    initial?.deadline
      ? initial.deadline.split("T")[0]
      : new Date().toISOString().split("T")[0]
  );
  const [status, setStatus] = useState<GoalStatus>(initial?.status ?? "not-started");
  const [category, setCategory] = useState<GoalCategory>(initial?.category ?? "personal");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setProgress(initial.progress);
      setDeadline(initial.deadline.split("T")[0]);
      setStatus(initial.status);
      setCategory(initial.category);
    }
  }, [initial]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      progress,
      deadline: new Date(deadline).toISOString(),
      status,
      category,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Title"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setError("");
        }}
        placeholder="Enter goal title"
        error={error}
        autoFocus
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional description"
        rows={3}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value as GoalCategory)}
          options={GOAL_CATEGORIES}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as GoalStatus)}
          options={GOAL_STATUSES}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Deadline"
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">
            Progress ({progress}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="mt-2 w-full accent-[#00E5FF]"
          />
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? "Save Changes" : "Create Goal"}</Button>
      </div>
    </form>
  );
}
