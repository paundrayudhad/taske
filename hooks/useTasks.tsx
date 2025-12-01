import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import uuid from "react-native-uuid";
import { loadTasks, saveTasks } from "../storage/storage";
import { loadProgress, saveProgress } from "../storage/progress";
import { cancelNotification, scheduleDeadlineNotification } from "../storage/notifications";
import { ProgressState, Task } from "../storage/types";

type TaskContextValue = {
  tasks: Task[];
  progress: ProgressState;
  loading: boolean;
  refresh: () => Promise<void>;
  addTask: (task: Omit<Task, "id">) => Promise<Task>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
};

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

const BASE_EXP = 50;

function calculateLevel(exp: number) {
  return Math.max(1, Math.floor(exp / 100) + 1);
}

function updateStreak(progress: ProgressState, now = new Date()): ProgressState {
  if (!progress.lastCompletion) {
    return { ...progress, streak: 1, lastCompletion: now.toISOString() };
  }

  const last = new Date(progress.lastCompletion);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const lastDay = new Date(last);
  lastDay.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - lastDay.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return { ...progress, lastCompletion: now.toISOString() };
  }

  if (diffDays === 1) {
    return { ...progress, streak: progress.streak + 1, lastCompletion: now.toISOString() };
  }

  return { ...progress, streak: 1, lastCompletion: now.toISOString() };
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [progress, setProgress] = useState<ProgressState>({
    exp: 0,
    level: 1,
    streak: 0,
    lastCompletion: null,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [loadedTasks, loadedProgress] = await Promise.all([loadTasks(), loadProgress()]);
    setTasks(loadedTasks);
    setProgress({ ...loadedProgress, level: calculateLevel(loadedProgress.exp) });
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const persist = useCallback(async (updatedTasks: Task[], updatedProgress?: ProgressState) => {
    setTasks(updatedTasks);
    await saveTasks(updatedTasks);
    if (updatedProgress) {
      const normalized = { ...updatedProgress, level: calculateLevel(updatedProgress.exp) };
      setProgress(normalized);
      await saveProgress(normalized);
    }
  }, []);

  const addTask = useCallback(
    async (task: Omit<Task, "id">) => {
      const newTask: Task = { ...task, id: uuid.v4().toString(), completed: false };

      const deadlineDate = new Date(task.deadline);
      if (task.notificationId === null) {
        newTask.notificationId = null;
      } else {
        try {
          newTask.notificationId = await scheduleDeadlineNotification(task.name, deadlineDate);
        } catch {
          newTask.notificationId = null;
        }
      }

      const updated = [...tasks, newTask];
      await persist(updated);
      return newTask;
    },
    [persist, tasks]
  );

  const toggleTask = useCallback(
    async (taskId: string) => {
      const now = new Date();
      const updatedTasks = tasks.map((task) => {
        if (task.id !== taskId) return task;
        const completed = !task.completed;
        return {
          ...task,
          completed,
          completedAt: completed ? now.toISOString() : null,
        };
      });

      let updatedProgress = progress;
      const toggled = updatedTasks.find((t) => t.id === taskId);
      if (toggled?.completed) {
        const gainedExp = progress.exp + BASE_EXP;
        const streakProgress = updateStreak(progress, now);
        updatedProgress = {
          ...streakProgress,
          exp: gainedExp,
          level: calculateLevel(gainedExp),
        };
      }

      await persist(updatedTasks, updatedProgress);
    },
    [persist, progress, tasks]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (target?.notificationId) {
        await cancelNotification(target.notificationId);
      }

      const updated = tasks.filter((task) => task.id !== taskId);
      await persist(updated);
    },
    [persist, tasks]
  );

  const value = useMemo(
    () => ({ tasks, progress, loading, refresh, addTask, toggleTask, deleteTask }),
    [tasks, progress, loading, refresh, addTask, toggleTask, deleteTask]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within TaskProvider");
  return ctx;
}
