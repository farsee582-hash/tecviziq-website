/** Shapes shared by the admin page (browser) and the server. */
export type Media = { url: string; type: "image" | "video"; width?: number; height?: number };

export type Work = {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: string;
  services: string[];
  year: string;
  summary: string;
  challenge: string;
  approach: string;
  focus: string[];
  cover: Media | null;
  media: Media[];
  before: Media | null;
  after: Media | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

/** What the admin form sends. The server fills in the rest. */
export type WorkInput = Omit<Work, "id" | "slug" | "createdAt" | "updatedAt"> & { id?: string };

export type WorksData = { works: Work[]; showConcepts: boolean };

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MAX_UPLOAD_MB = 200;
