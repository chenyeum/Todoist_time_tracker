import React, { useEffect, useMemo, useState } from "react";
import { AppConfig, TimeLogEntry, TodoistProject, TodoistTask } from "./types";
import { demoTasks } from "./mock";
import TasksPage from "./pages/TasksPage";
import TimerPage from "./pages/TimerPage";
import PomodoroPage from "./pages/PomodoroPage";
import LogsPage from "./pages/LogsPage";
import SettingsPage from "./pages/SettingsPage";

const defaultConfig: AppConfig = {
  todoistToken: "",
  logDir: "",
  pomodoro: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15
  },
  lastTaskId: "",
  runningTimer: null
};

type NavKey = "Tasks" | "Timer" | "Pomodoro" | "Logs" | "Settings";

const formatIso = (date: Date) => date.toISOString();

const diffSeconds = (start: Date, end: Date) =>
  Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000));

const buildLogEntry = (
  task: TodoistTask,
  start: Date,
  end: Date,
  mode: TimeLogEntry["mode"],
  pomodoroType: TimeLogEntry["pomodoro_type"],
  note: string
): TimeLogEntry => {
  const durationSeconds = diffSeconds(start, end);
  return {
    task_id: task.id,
    task_content: task.content,
    project_id: task.project_id,
    start_utc: formatIso(start),
    end_utc: formatIso(end),
    duration_seconds: durationSeconds,
    duration_minutes: Math.round(durationSeconds / 60),
    mode,
    pomodoro_type: pomodoroType,
    note
  };
};

export default function App() {
  const [nav, setNav] = useState<NavKey>("Tasks");
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [tasks, setTasks] = useState<TodoistTask[]>([]);
  const [projects, setProjects] = useState<TodoistProject[]>([]);
  const [error, setError] = useState<string>("");
  const [version, setVersion] = useState<string>("");

  useEffect(() => {
    window.api.getConfig().then((cfg) => {
      setConfig(cfg);
      return cfg;
    });
    window.api.getVersion().then(setVersion).catch(() => setVersion(""));
  }, []);

  const projectMap = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((project) => map.set(project.id, project.name));
    return map;
  }, [projects]);

  const refreshTasks = async (token = config.todoistToken) => {
    try {
      if (!token) {
        setTasks(demoTasks);
        setProjects([]);
        return;
      }
      const [taskData, projectData] = await Promise.all([
        window.api.getTasks(token),
        window.api.getProjects(token)
      ]);
      setTasks(taskData);
      setProjects(projectData);
      setError("");
    } catch (err) {
      setError((err as Error).message);
      setTasks(demoTasks);
    }
  };

  useEffect(() => {
    refreshTasks();
  }, [config.todoistToken]);

  const updateConfig = async (partial: Partial<AppConfig>) => {
    const next = await window.api.setConfig(partial);
    setConfig(next);
    return next;
  };

  const ensureLogDir = () => {
    if (!config.logDir) {
      window.alert("Log directory is not set. Configure it in Settings.");
      return false;
    }
    return true;
  };

  const handleStartTimer = async (task: TodoistTask, note: string) => {
    if (config.runningTimer) {
      window.alert("A timer is already running. Stop it before starting a new one.");
      return;
    }
    const runningTimer = {
      taskId: task.id,
      taskContent: task.content,
      projectId: task.project_id,
      startUtc: formatIso(new Date()),
      note
    };
    await updateConfig({ runningTimer, lastTaskId: task.id });
    setNav("Timer");
  };

  const handleStopTimer = async () => {
    if (!config.runningTimer) {
      return;
    }
    const task = tasks.find((item) => item.id === config.runningTimer?.taskId);
    const taskFallback: TodoistTask = task ?? {
      id: config.runningTimer.taskId,
      content: config.runningTimer.taskContent,
      project_id: config.runningTimer.projectId
    };
    const start = new Date(config.runningTimer.startUtc);
    const end = new Date();
    const entry = buildLogEntry(
      taskFallback,
      start,
      end,
      "timer",
      "",
      config.runningTimer.note ?? ""
    );
    if (ensureLogDir()) {
      await window.api.appendLog(entry, config.logDir);
    }
    await updateConfig({ runningTimer: null });
  };

  const handleManualEntry = async (
    task: TodoistTask,
    startLocal: string,
    endLocal: string,
    note: string
  ) => {
    const start = new Date(startLocal);
    const end = new Date(endLocal);
    if (!startLocal || !endLocal || end <= start) {
      window.alert("Please select a valid start and end time.");
      return;
    }
    const entry = buildLogEntry(task, start, end, "manual", "", note);
    if (ensureLogDir()) {
      await window.api.appendLog(entry, config.logDir);
    }
    await updateConfig({ lastTaskId: task.id });
  };

  const handlePomodoroLog = async (
    task: TodoistTask,
    start: Date,
    end: Date,
    pomodoroType: TimeLogEntry["pomodoro_type"],
    note: string
  ) => {
    const entry = buildLogEntry(task, start, end, "pomodoro", pomodoroType, note);
    if (ensureLogDir()) {
      await window.api.appendLog(entry, config.logDir);
    }
    await updateConfig({ lastTaskId: task.id });
  };

  const navItems: NavKey[] = ["Tasks", "Timer", "Pomodoro", "Logs", "Settings"];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">Todoist Tracker</div>
        {navItems.map((item) => (
          <button
            key={item}
            className={`nav-button ${nav === item ? "active" : ""}`}
            onClick={() => setNav(item)}
          >
            {item}
          </button>
        ))}
        <div className="notice">v{version || "0.0"}</div>
      </aside>
      <main className="main">
        {error && <div className="panel">{error}</div>}
        {nav === "Tasks" && (
          <TasksPage
            tasks={tasks}
            projectMap={projectMap}
            onRefresh={() => refreshTasks()}
            onStartTimer={handleStartTimer}
          />
        )}
        {nav === "Timer" && (
          <TimerPage
            tasks={tasks}
            projectMap={projectMap}
            runningTimer={config.runningTimer}
            lastTaskId={config.lastTaskId}
            onStartTimer={handleStartTimer}
            onStopTimer={handleStopTimer}
            onManualEntry={handleManualEntry}
          />
        )}
        {nav === "Pomodoro" && (
          <PomodoroPage
            tasks={tasks}
            lastTaskId={config.lastTaskId}
            runningTimer={config.runningTimer}
            settings={config.pomodoro}
            onUpdateSettings={(pomodoro) => updateConfig({ pomodoro })}
            onLogPomodoro={handlePomodoroLog}
          />
        )}
        {nav === "Logs" && (
          <LogsPage logDir={config.logDir} onOpenFolder={() => window.api.openLogFolder(config.logDir)} />
        )}
        {nav === "Settings" && (
          <SettingsPage
            config={config}
            onSave={updateConfig}
            onPickLogDir={async () => {
              const result = await window.api.pickLogDir();
              if (result) {
                await updateConfig({ logDir: result });
              }
            }}
            onRefreshTasks={() => refreshTasks()}
          />
        )}
      </main>
    </div>
  );
}
