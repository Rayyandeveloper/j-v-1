import type { PostgrestError } from "@supabase/supabase-js";

export type RepositoryResult<T> = {
  data: T | null;
  error: PostgrestError | Error | null;
};

export type RepositoryListResult<T> = {
  data: T[];
  error: PostgrestError | Error | null;
};
