"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ModuleLayout } from "@/components/layout/ModuleLayout";
import { GoalCard } from "@/components/goals/GoalCard";
import { GoalForm } from "@/components/goals/GoalForm";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { Icon } from "@/components/ui/Icon";
import { useGoals } from "@/hooks/useGoals";
import type { Goal } from "@/types/goal";

function GoalsContent() {
  const searchParams = useSearchParams();
  const { goals, isLoaded, createGoal, updateGoal, updateProgress, deleteGoal } =
    useGoals();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setEditingGoal(null);
      setModalOpen(true);
    }
  }, [searchParams]);

  const openCreate = () => {
    setEditingGoal(null);
    setModalOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingGoal(null);
  };

  const handleSubmit = (data: Parameters<typeof createGoal>[0]) => {
    if (editingGoal) {
      updateGoal(editingGoal.id, data);
    } else {
      createGoal(data);
    }
    closeModal();
  };

  if (!isLoaded) {
    return <LoadingState label="Loading goals..." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Goals</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track progress toward your long-term objectives
          </p>
        </div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={16} />
          Create Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon="target"
          title="No goals yet"
          description="Set your first goal and start tracking your progress."
          actionLabel="Create Goal"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {goals.map((goal, i) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              colorIndex={i}
              onEdit={openEdit}
              onDelete={deleteGoal}
              onProgressChange={updateProgress}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingGoal ? "Edit Goal" : "Create Goal"}
      >
        <GoalForm
          initial={editingGoal ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </>
  );
}

export default function GoalsPage() {
  return (
    <ModuleLayout>
      <Suspense fallback={<LoadingState label="Loading goals..." />}>
        <GoalsContent />
      </Suspense>
    </ModuleLayout>
  );
}
