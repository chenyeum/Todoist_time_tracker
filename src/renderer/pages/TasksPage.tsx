import React, { useMemo, useState } from "react";
import { TodoistTask } from "../types";

type Props = {
  tasks: TodoistTask[];
  projectMap: Map<string, string>;
  onRefresh: () => void;
  onStartTimer: (task: TodoistTask, note: string) => void;
};

const formatDue = (task: TodoistTask) => {
  if (!task.due) {
    return "";
  }
  return task.due.datetime ?? task.due.date ?? "";
};

export default function TasksPage({ tasks, projectMap, onRefresh, onStartTimer }: Props) {
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) {
      return tasks;
    }
    const lower = query.toLowerCase();
    return tasks.filter((task) => task.content.toLowerCase().includes(lower));
  }, [tasks, query]);

  return (
    <section>
      <div className="page-title">Tasks</div>
      <div className="panel row">
        <input
          placeholder="Search tasks"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <input
          placeholder="Quick note for timers"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <button onClick={onRefresh}>Refresh</button>
      </div>
      <div className="task-list">
        {filtered.map((task) => (
          <div className="task-card" key={task.id}>
            <div>{task.content}</div>
            <div className="task-meta">
              Project: {projectMap.get(task.project_id) ?? task.project_id}
            </div>
            {formatDue(task) && <div className="task-meta">Due: {formatDue(task)}</div>}
            <button className="primary" onClick={() => onStartTimer(task, note)}>
              Start timer
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
