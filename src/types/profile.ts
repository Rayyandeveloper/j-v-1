export type Profile = {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
};

export type UpdateProfileInput = {
  fullName?: string;
  avatarUrl?: string | null;
};
