"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Icon } from "@/components/ui/Icon";
import type { TaskFilter, TaskSort } from "@/types/task";

type TaskFiltersProps = {
  search: string;
  filter: TaskFilter;
  sort: TaskSort;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: TaskFilter) => void;
  onSortChange: (value: TaskSort) => void;
};

const filterOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "high", label: "High Priority" },
];

const sortOptions = [
  { value: "dueDate", label: "Due Date" },
  { value: "priority", label: "Priority" },
  { value: "createdAt", label: "Created Date" },
];

export function TaskFilters({
  search,
  filter,
  sort,
  onSearchChange,
  onFilterChange,
  onSortChange,
}: TaskFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative lg:col-span-2">
        <Icon
          name="search"
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="pl-10"
        />
      </div>
      <Select
        label="Filter"
        value={filter}
        onChange={(e) => onFilterChange(e.target.value as TaskFilter)}
        options={filterOptions}
      />
      <Select
        label="Sort by"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as TaskSort)}
        options={sortOptions}
      />
    </div>
  );
}
