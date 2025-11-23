import { Skill } from '../types';

const STORAGE_KEY = 'skillflow_data_v1';

export const loadSkills = (): Skill[] => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return [];
    return JSON.parse(serialized);
  } catch (e) {
    console.error("Failed to load skills from storage", e);
    return [];
  }
};

export const saveSkills = (skills: Skill[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
  } catch (e) {
    console.error("Failed to save skills to storage", e);
  }
};

export const clearData = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
