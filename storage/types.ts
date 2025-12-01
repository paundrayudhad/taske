export type Task = {
  id: string;
  name: string;
  deadline: string; // ISO string
  completed?: boolean;
  completedAt?: string | null;
  notificationId?: string | null;
};

export type ProgressState = {
  exp: number;
  level: number;
  streak: number;
  lastCompletion?: string | null;
};
