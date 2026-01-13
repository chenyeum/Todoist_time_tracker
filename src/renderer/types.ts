export type PomodoroSettings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
};

export type RunningTimer = {
  taskId: string;
  taskContent: string;
  projectId: string;
  startUtc: string;
  note?: string;
};

export type AppConfig = {
  todoistToken: string;
  logDir: string;
  pomodoro: PomodoroSettings;
  lastTaskId: string;
  runningTimer: RunningTimer | null;
};

export type TodoistTask = {
  id: string;
  content: string;
  project_id: string;
  due?: {
    date?: string;
    datetime?: string;
  } | null;
};

export type TodoistProject = {
  id: string;
  name: string;
};

export type TimeLogEntry = {
  task_id: string;
  task_content: string;
  project_id: string;
  start_utc: string;
  end_utc: string;
  duration_seconds: number;
  duration_minutes: number;
  mode: "manual" | "timer" | "pomodoro";
  pomodoro_type: "focus" | "short_break" | "long_break" | "";
  note: string;
  app_version?: string;
};
