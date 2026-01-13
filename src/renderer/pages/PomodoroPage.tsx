import React, { useEffect, useMemo, useState } from "react";
import { PomodoroSettings, RunningTimer, TimeLogEntry, TodoistTask } from "../types";

type Props = {
  tasks: TodoistTask[];
  lastTaskId: string;
  runningTimer: RunningTimer | null;
  settings: PomodoroSettings;
  onUpdateSettings: (settings: PomodoroSettings) => void;
  onLogPomodoro: (
    task: TodoistTask,
    start: Date,
    end: Date,
    pomodoroType: TimeLogEntry["pomodoro_type"],
    note: string
  ) => void;
};

type SessionType = "focus" | "short_break" | "long_break";

type Status = "idle" | "running" | "paused";

const secondsForType = (type: SessionType, settings: PomodoroSettings) => {
  switch (type) {
    case "short_break":
      return settings.shortBreakMinutes * 60;
    case "long_break":
      return settings.longBreakMinutes * 60;
    default:
      return settings.focusMinutes * 60;
  }
};

const formatClock = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

export default function PomodoroPage({
  tasks,
  lastTaskId,
  runningTimer,
  settings,
  onUpdateSettings,
  onLogPomodoro
}: Props) {
  const [sessionType, setSessionType] = useState<SessionType>("focus");
  const [status, setStatus] = useState<Status>("idle");
  const [remaining, setRemaining] = useState(secondsForType("focus", settings));
  const [elapsed, setElapsed] = useState(0);
  const [taskId, setTaskId] = useState(lastTaskId || "");
  const [note, setNote] = useState("");

  const totalSeconds = useMemo(
    () => secondsForType(sessionType, settings),
    [sessionType, settings]
  );

  useEffect(() => {
    if (status === "idle") {
      setRemaining(totalSeconds);
      setElapsed(0);
    }
  }, [status, totalSeconds]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }
    const interval = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (status === "running" && remaining === 0) {
      handleComplete();
    }
  }, [remaining, status]);

  const handleStart = () => {
    if (sessionType === "focus") {
      if (runningTimer) {
        window.alert("Stop the active timer before starting a focus session.");
        return;
      }
      if (!taskId) {
        window.alert("Select a task for the focus session.");
        return;
      }
    }
    setRemaining(totalSeconds);
    setElapsed(0);
    setStatus("running");
  };

  const handlePause = () => setStatus("paused");
  const handleResume = () => setStatus("running");

  const handleSkip = () => {
    setStatus("idle");
  };

  const handleComplete = () => {
    if (sessionType === "focus" && taskId) {
      const task = tasks.find((item) => item.id === taskId);
      if (task) {
        const end = new Date();
        const start = new Date(end.getTime() - elapsed * 1000);
        onLogPomodoro(task, start, end, sessionType, note);
      }
    }
    setStatus("idle");
  };

  const progressDegrees = totalSeconds
    ? Math.min(360, Math.round(((totalSeconds - remaining) / totalSeconds) * 360))
    : 0;

  return (
    <section>
      <div className="page-title">Pomodoro</div>
      <div className="panel row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="notice">Session type</div>
          <select value={sessionType} onChange={(event) => setSessionType(event.target.value as SessionType)}>
            <option value="focus">Focus</option>
            <option value="short_break">Short break</option>
            <option value="long_break">Long break</option>
          </select>
          <div className="notice" style={{ marginTop: 12 }}>
            Link task (focus sessions)
          </div>
          <select value={taskId} onChange={(event) => setTaskId(event.target.value)}>
            <option value="">Select task</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.content}
              </option>
            ))}
          </select>
          <div style={{ marginTop: 12 }}>
            <input
              placeholder="Optional note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div className="pomodoro-circle" style={{ "--progress": `${progressDegrees}deg` } as React.CSSProperties}>
            <div className="timer-display">{formatClock(remaining)}</div>
          </div>
          <div className="row" style={{ justifyContent: "center" }}>
            {status === "idle" && <button className="primary" onClick={handleStart}>Start</button>}
            {status === "running" && <button onClick={handlePause}>Pause</button>}
            {status === "paused" && <button onClick={handleResume}>Resume</button>}
            {status !== "idle" && <button onClick={handleSkip}>Skip</button>}
            {status !== "idle" && <button className="primary" onClick={handleComplete}>Complete</button>}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="notice">Pomodoro settings (minutes)</div>
        <div className="row" style={{ marginTop: 12 }}>
          <input
            type="number"
            min={1}
            value={settings.focusMinutes}
            onChange={(event) =>
              onUpdateSettings({ ...settings, focusMinutes: Number(event.target.value) || 1 })
            }
          />
          <input
            type="number"
            min={1}
            value={settings.shortBreakMinutes}
            onChange={(event) =>
              onUpdateSettings({ ...settings, shortBreakMinutes: Number(event.target.value) || 1 })
            }
          />
          <input
            type="number"
            min={1}
            value={settings.longBreakMinutes}
            onChange={(event) =>
              onUpdateSettings({ ...settings, longBreakMinutes: Number(event.target.value) || 1 })
            }
          />
        </div>
      </div>
    </section>
  );
}
