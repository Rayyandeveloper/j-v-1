"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { getLocalMigrationPayload } from "@/services/migration.service";

export function MigrationPrompt() {
  const {
    migrationAvailable,
    isMigrating,
    migrateLocalData,
    dismissMigration,
  } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!migrationAvailable) return null;

  const { tasks, goals, notes } = getLocalMigrationPayload();
  const total = tasks.length + goals.length + notes.length;

  const handleMigrate = async () => {
    setError(null);
    const migrationError = await migrateLocalData();
    if (migrationError) {
      setError(migrationError);
      return;
    }
    window.location.reload();
  };

  return (
    <Modal open onClose={dismissMigration} title="Migrate your local data">
      <p className="mb-4 text-sm leading-relaxed text-slate-400">
        We found {total} item{total === 1 ? "" : "s"} saved on this device (
        {tasks.length} tasks, {goals.length} goals, {notes.length} notes). Would you like to
        move them to your JARVIS cloud account?
      </p>

      {error && (
        <p className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={dismissMigration} disabled={isMigrating}>
          Not now
        </Button>
        <Button onClick={handleMigrate} disabled={isMigrating}>
          {isMigrating ? "Migrating..." : "Migrate to Cloud"}
        </Button>
      </div>
    </Modal>
  );
}
