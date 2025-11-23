
export enum ProgressLevel {
  NotStarted = 'Not Started Yet',
  OnGoing = 'On Going',
  Complete = 'Complete',
  Hold = 'Hold'
}

export interface Entry {
  id: string;
  date: string;
  topic: string;
  subject: string;
  module?: string; // New field for grouping
  progress: ProgressLevel;
  videoUrl?: string;
  websiteUrl?: string;
  otherUrl?: string;
  docsUrl?: string;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  entries: Entry[];
  createdAt: string;
  themeColor: string; // Hex code or tailwind class reference
}

export interface AppState {
  skills: Skill[];
}

export type Theme = 'light' | 'dark';
