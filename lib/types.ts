export type ThemeName = "Soft Blush" | "Midnight Romance" | "Vintage Parchment";
export type Section = "home" | "archive" | "gallery" | "design";

export type EventItem = {
  id: string;
  title: string;
  eventDate: string;
  subtitle: string;
  theme: ThemeName;
  accent: string;
};

export type LetterDraft = { title: string; body: string; postscript: string; updatedAt: string };

export type Memory = {
  id: string;
  date: string;
  title: string;
  caption: string;
  color: string;
  emoji: string;
  fileUrl?: string;
  mediaType?: "image" | "video";
  storageUrl?: string;
  thumbnailUrl?: string;
  memoryDate?: string;
  tags?: string[];
};
