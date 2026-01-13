import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";

type PomodoroSettings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
};

type RunningTimer = {
  taskId: string;
  taskContent: string;
  projectId: string;
  startUtc: string;
  note?: string;
};

type AppConfig = {
  todoistToken: string;
  logDir: string;
  pomodoro: PomodoroSettings;
  lastTaskId: string;
  runningTimer: RunningTimer | null;
};

type TimeLogEntry = {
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

const isDev = process.env.NODE_ENV === "development";
let mainWindow: BrowserWindow | null = null;

const configFilePath = () => path.join(app.getPath("userData"), "config.json");

const defaultLogDir = () => path.join(app.getPath("home"), "OneDrive", "TimeLogs");

const defaultConfig = (): AppConfig => ({
  todoistToken: "",
  logDir: defaultLogDir(),
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15
  },
  lastTaskId: "",
  runningTimer: null
});

const readConfig = async (): Promise<AppConfig> => {
  const filePath = configFilePath();
  if (!existsSync(filePath)) {
    const config = defaultConfig();
    await writeConfig(config);
    return config;
  }
  const raw = await fs.readFile(filePath, "utf-8");
  try {
    return { ...defaultConfig(), ...JSON.parse(raw) } as AppConfig;
  } catch {
    const config = defaultConfig();
    await writeConfig(config);
    return config;
  }
};

const writeConfig = async (config: AppConfig): Promise<void> => {
  const filePath = configFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(config, null, 2), "utf-8");
};

const updateConfig = async (partial: Partial<AppConfig>): Promise<AppConfig> => {
  const current = await readConfig();
  const updated = { ...current, ...partial };
  await writeConfig(updated);
  return updated;
};

const ensureLogDir = async (dir: string): Promise<void> => {
  await fs.mkdir(dir, { recursive: true });
};

const csvHeader =
  "task_id,task_content,project_id,start_utc,end_utc,duration_seconds,duration_minutes,mode,pomodoro_type,note\n";

const csvEscape = (value: string): string => {
  if (value.includes(",") || value.includes("\n") || value.includes("\"")) {
    return `"${value.replace(/\"/g, '""')}"`;
  }
  return value;
};

const appendLog = async (entry: TimeLogEntry, logDir: string): Promise<void> => {
  await ensureLogDir(logDir);
  const csvPath = path.join(logDir, "time_logs.csv");
  const jsonlPath = path.join(logDir, "time_logs.jsonl");

  if (!existsSync(csvPath)) {
    await fs.writeFile(csvPath, csvHeader, "utf-8");
  }

  const csvLine = [
    entry.task_id,
    entry.task_content,
    entry.project_id,
    entry.start_utc,
    entry.end_utc,
    entry.duration_seconds.toString(),
    entry.duration_minutes.toString(),
    entry.mode,
    entry.pomodoro_type,
    entry.note
  ]
    .map((value) => csvEscape(value ?? ""))
    .join(",");

  const jsonLine = JSON.stringify({ ...entry, app_version: app.getVersion() });

  await fs.appendFile(csvPath, `${csvLine}\n`, "utf-8");
  await fs.appendFile(jsonlPath, `${jsonLine}\n`, "utf-8");
};

const readRecentLogs = async (logDir: string, max = 50): Promise<TimeLogEntry[]> => {
  const jsonlPath = path.join(logDir, "time_logs.jsonl");
  if (!existsSync(jsonlPath)) {
    return [];
  }
  const raw = await fs.readFile(jsonlPath, "utf-8");
  const lines = raw.trim().split("\n").filter(Boolean);
  const slice = lines.slice(-max);
  const parsed: TimeLogEntry[] = [];
  for (const line of slice) {
    try {
      parsed.push(JSON.parse(line) as TimeLogEntry);
    } catch {
      // ignore malformed lines
    }
  }
  return parsed.reverse();
};

const todoistRequest = async (token: string, endpoint: string) => {
  const response = await fetch(`https://api.todoist.com/rest/v2${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Todoist API error ${response.status}: ${text}`);
  }
  return response.json();
};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
};

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("config:get", async () => {
  return readConfig();
});

ipcMain.handle("config:set", async (_event, partial: Partial<AppConfig>) => {
  return updateConfig(partial);
});

ipcMain.handle("config:pickLogDir", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory", "createDirectory"]
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle("todoist:getTasks", async (_event, token: string) => {
  if (!token) {
    return [];
  }
  return todoistRequest(token, "/tasks");
});

ipcMain.handle("todoist:getProjects", async (_event, token: string) => {
  if (!token) {
    return [];
  }
  return todoistRequest(token, "/projects");
});

ipcMain.handle("log:append", async (_event, entry: TimeLogEntry, logDir: string) => {
  await appendLog(entry, logDir);
  return true;
});

ipcMain.handle("log:recent", async (_event, logDir: string) => {
  return readRecentLogs(logDir, 50);
});

ipcMain.handle("log:openFolder", async (_event, logDir: string) => {
  await ensureLogDir(logDir);
  shell.openPath(logDir);
  return true;
});

ipcMain.handle("log:openCsv", async (_event, logDir: string) => {
  await ensureLogDir(logDir);
  const csvPath = path.join(logDir, "time_logs.csv");
  if (!existsSync(csvPath)) {
    await fs.writeFile(csvPath, csvHeader, "utf-8");
  }
  shell.openPath(csvPath);
  return true;
});

ipcMain.handle("app:getVersion", () => app.getVersion());
