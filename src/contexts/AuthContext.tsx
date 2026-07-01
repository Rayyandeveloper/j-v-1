"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { Session, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { fetchProfile, updateProfile as updateProfileRepo } from "@/repositories/profiles.repository";
import {
  hasLocalDataToMigrate,
  migrateLocalDataToSupabase,
} from "@/services/migration.service";
import { uploadAvatar } from "@/services/storage.service";
import { getSupabaseErrorMessage } from "@/lib/supabase/realtime";
import type { Profile, UpdateProfileInput } from "@/types/profile";

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  migrationAvailable: boolean;
  isMigrating: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<string | null>;
  uploadProfileAvatar: (file: File) => Promise<string | null>;
  migrateLocalData: () => Promise<string | null>;
  dismissMigration: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [migrationAvailable, setMigrationAvailable] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }

    const { profile: nextProfile, error } = await fetchProfile(supabase, user.id);
    if (!error && nextProfile) {
      setProfile(nextProfile);
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "",
      })
      .select("*")
      .single();

    if (data) {
      setProfile({
        id: data.id,
        email: data.email ?? "",
        fullName: data.full_name ?? "",
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
      });
    }
  }, [supabase, user]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setMigrationAvailable(false);
      return;
    }

    void refreshProfile();
    setMigrationAvailable(hasLocalDataToMigrate());
  }, [user, refreshProfile]);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      return error ? getSupabaseErrorMessage(error, "Sign up failed") : null;
    },
    [supabase]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? getSupabaseErrorMessage(error, "Sign in failed") : null;
    },
    [supabase]
  );

  const router = useRouter();

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setMigrationAvailable(false);
    router.push("/login");
  }, [router, supabase]);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!user) return "You must be signed in.";
      const { profile: nextProfile, error } = await updateProfileRepo(
        supabase,
        user.id,
        input
      );
      if (error) return getSupabaseErrorMessage(error, "Failed to update profile");
      setProfile(nextProfile);
      return null;
    },
    [supabase, user]
  );

  const uploadProfileAvatar = useCallback(
    async (file: File) => {
      if (!user) return "You must be signed in.";
      const { url, error } = await uploadAvatar(supabase, user.id, file);
      if (error || !url) return error ?? "Upload failed";
      return updateProfile({ avatarUrl: url });
    },
    [updateProfile, user]
  );

  const migrateLocalData = useCallback(async () => {
    if (!user) return "You must be signed in.";
    setIsMigrating(true);
    const migrationError = await migrateLocalDataToSupabase(supabase, user.id);
    setIsMigrating(false);
    if (migrationError.error) return migrationError.error;
    setMigrationAvailable(false);
    return null;
  }, [supabase, user]);

  const dismissMigration = useCallback(() => {
    setMigrationAvailable(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      isLoading,
      migrationAvailable,
      isMigrating,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      updateProfile,
      uploadProfileAvatar,
      migrateLocalData,
      dismissMigration,
    }),
    [
      user,
      session,
      profile,
      isLoading,
      migrationAvailable,
      isMigrating,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      updateProfile,
      uploadProfileAvatar,
      migrateLocalData,
      dismissMigration,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
