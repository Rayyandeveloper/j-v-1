export type Note = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

export type CreateNoteInput = {
  title: string;
  content?: string;
};

export type UpdateNoteInput = Partial<Omit<Note, "id">>;
