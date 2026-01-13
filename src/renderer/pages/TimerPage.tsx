import React, { useEffect, useMemo, useState } from "react";
import { RunningTimer, TodoistTask } from "../types";

type Props = {
  tasks: TodoistTask[];
  projectMap: Map<string, string>;
  runningTimer: RunningTimer | null;
  lastTaskId: string;
  onStartTimer: (task: TodoistTask, note: string) => void;
  onStopTimer: () => void;
  onManualEntry: (task: TodoistTask, startLocal: string, endLocal: string, note: string) => void;
};

const formatElapsed = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

export default function TimerPage({
  tasks,
  projectMap,
  runningTimer,
  lastTaskId,
  onStartTimer,
  onStopTimer,
  onManualEntry
}: Props) {
  const [note, setNote] = useState("");
  const [manualTaskId, setManualTaskId] = useState(lastTaskId || "");
  const [manualStart, setManualStart] = useState("");
  const [manualEnd, setManualEnd] = useState("");
  const [manualNote, setManualNote] = useState("");
  const [elapsed, setElapsed] = useState(0);

  const runningTask = useMemo(() => {
    if (!runningTimer) {
      return null;
    }
    return tasks.find((task) => task.id === runningTimer.taskId) ?? null;
  }, [runningTimer, tasks]);

  useEffect(() => {
    if (!runningTimer) {
      setElapsed(0);
      return;
    }
    const start = new Date(runningTimer.startUtc);
    const tick = () => {
      const now = new Date();
      const seconds = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 1000));
      setElapsed(seconds);
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [runningTimer]);

  const handleManualSubmit = () => {
    const task = tasks.find((item) => item.id === manualTaskId);
    if (!task) {
      window.alert("Select a task for manual entry.");
      return;
    }
    onManualEntry(task, manualStart, manualEnd, manualNote);
  };

  return (
    <section>
      <div className="page-title">Timer</div>
      <div className="panel">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="notice">Current task</div>
            <div>{runningTask?.content ?? runningTimer?.taskContent ?? "No timer running"}</div>
            <div className="task-meta">
              Project: {runningTask ? projectMap.get(runningTask.project_id) ?? runningTask.project_id : ""}
            </div>
          </div>
          <div className="timer-display">{formatElapsed(elapsed)}</div>
        </div>
        {runningTimer ? (
          <div className="row" style={{ marginTop: 12 }}>
            <button className="warn" onClick={onStopTimer}>
              Stop timer
            </button>
          </div>
        ) : (
          <div className="row" style={{ marginTop: 12 }}>
            <select value={manualTaskId} onChange={(event) => setManualTaskId(event.target.value)}>
              <option value="">Select task</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.content}
                </option>
              ))}
            </select>
            <input
              placeholder="Note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <button
              className="primary"
              onClick={() => {
                const task = tasks.find((item) => item.id === manualTaskId);
                if (task) {
                  onStartTimer(task, note);
                } else {
                  window.alert("Select a task to start a timer.");
                }
              }}
            >
              Start timer
            </button>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="notice">Manual time entry</div>
        <div className="row" style={{ marginTop: 12 }}>
          <select value={manualTaskId} onChange={(event) => setManualTaskId(event.target.value)}>
            <option value="">Select task</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.content}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            value={manualStart}
            onChange={(event) => setManualStart(event.target.value)}
          />
          <input
            type="datetime-local"
            value={manualEnd}
            onChange={(event) => setManualEnd(event.target.value)}
          />
          <input
            placeholder="Optional note"
            value={manualNote}
            onChange={(event) => setManualNote(event.target.value)}
          />
          <button onClick={handleManualSubmit}>Add entry</button>
        </div>
      </div>
    </section>
  );
}
