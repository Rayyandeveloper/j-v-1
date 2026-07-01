export type Roadmap = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

export type CreateRoadmapInput = {
  title: string;
  content: string;
};
