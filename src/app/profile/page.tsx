"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { LoadingState } from "@/components/ui/LoadingState";
import { ModuleLayout } from "@/components/layout/ModuleLayout";

export default function ProfilePage() {
  const { profile, isLoading, updateProfile, uploadProfileAvatar, signOut, user } =
    useAuth();
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.fullName) {
      setFullName(profile.fullName);
    }
  }, [profile?.fullName]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const result = await updateProfile({ fullName: fullName.trim() });
    setSaving(false);
    if (result) setError(result);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    const result = await uploadProfileAvatar(file);
    setUploading(false);
    if (result) setError(result);
  };

  if (isLoading) {
    return (
      <ModuleLayout>
        <LoadingState label="Loading profile..." />
      </ModuleLayout>
    );
  }

  const avatarSrc = profile?.avatarUrl ?? "/avatar.svg";

  return (
    <ModuleLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your JARVIS account</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold text-white">Account Details</h2>

          <div className="mb-6 flex items-center gap-4">
            <div className="relative h-20 w-20 overflow-hidden rounded-full ring-2 ring-[#00E5FF]/30">
              <Image src={avatarSrc} alt="Profile avatar" fill className="object-cover" sizes="80px" />
            </div>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Avatar"}
              </Button>
              <p className="mt-2 text-xs text-slate-500">JPEG, PNG, WebP, or GIF up to 5 MB</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <Input label="Email" value={profile?.email ?? user?.email ?? ""} disabled />
            <Input
              label="Member since"
              value={
                profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString()
                  : "—"
              }
              disabled
            />

            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="danger" onClick={() => void signOut()}>
                Sign Out
              </Button>
            </div>
          </form>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold text-white">Cloud Sync</h2>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <Icon name="check-circle" size={16} className="text-[#22C55E]" />
              Tasks, goals, and notes synced to Supabase
            </li>
            <li className="flex items-center gap-2">
              <Icon name="check-circle" size={16} className="text-[#22C55E]" />
              Chat history and roadmaps stored securely
            </li>
            <li className="flex items-center gap-2">
              <Icon name="check-circle" size={16} className="text-[#22C55E]" />
              Real-time updates across devices
            </li>
          </ul>
        </GlassCard>
      </div>
    </ModuleLayout>
  );
}
