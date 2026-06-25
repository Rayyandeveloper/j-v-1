/**
 * Repository layer — swap localStorage implementations for Supabase in Phase 2.
 */
export type Repository<T, CreateInput, UpdateInput> = {
  getAll: () => Promise<T[]>;
  create: (input: CreateInput) => Promise<T>;
  update: (id: string, input: UpdateInput) => Promise<T | null>;
  delete: (id: string) => Promise<void>;
};
