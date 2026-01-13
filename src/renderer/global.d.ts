import type { AppConfig, TimeLogEntry, TodoistProject, TodoistTask } from "./types";

export {};

declare global {
  interface Window {
    api: {
      getConfig: () => Promise<AppConfig>;
      setConfig: (partial: Partial<AppConfig>) => Promise<AppConfig>;
      pickLogDir: () => Promise<string | null>;
      getTasks: (token: string) => Promise<TodoistTask[]>;
      getProjects: (token: string) => Promise<TodoistProject[]>;
      appendLog: (entry: TimeLogEntry, logDir: string) => Promise<boolean>;
      recentLogs: (logDir: string) => Promise<TimeLogEntry[]>;
      openLogFolder: (logDir: string) => Promise<boolean>;
      openCsv: (logDir: string) => Promise<boolean>;
      getVersion: () => Promise<string>;
    };
  }
}
