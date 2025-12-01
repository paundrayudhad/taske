import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "./types";

const TASKS_KEY = "tasks_list_v2";

const normalizeTask = (task: any): Task => {
  const parsedDeadline = new Date(task.deadline);
  const safeDeadline = isNaN(parsedDeadline.getTime())
    ? new Date().toISOString()
    : parsedDeadline.toISOString();

  return {
    id: task.id,
    name: task.name,
    deadline: safeDeadline,
    completed: Boolean(task.completed),
    completedAt: task.completedAt ?? null,
    notificationId: task.notificationId ?? null,
  };
};

export async function loadTasks(): Promise<Task[]> {
  try {
    const json = await AsyncStorage.getItem(TASKS_KEY);
    if (!json) return [];
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeTask);
  } catch {
    return [];
  }
}

export async function saveTasks(tasks: Task[]) {
  try {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {}
}
