import AsyncStorage from "@react-native-async-storage/async-storage";
import { ProgressState } from "./types";

const PROGRESS_KEY = "taskhero_progress_v1";

const defaultProgress: ProgressState = {
  exp: 0,
  level: 1,
  streak: 0,
  lastCompletion: null,
};

export async function loadProgress(): Promise<ProgressState> {
  try {
    const json = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!json) return defaultProgress;

    const parsed = JSON.parse(json);
    return {
      ...defaultProgress,
      ...parsed,
      level: parsed.level || 1,
    };
  } catch {
    return defaultProgress;
  }
}

export async function saveProgress(progress: ProgressState) {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {}
}
