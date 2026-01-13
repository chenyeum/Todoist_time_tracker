import React, { useEffect, useState } from "react";
import { TimeLogEntry } from "../types";

type Props = {
  logDir: string;
  onOpenFolder: () => void;
};

export default function LogsPage({ logDir, onOpenFolder }: Props) {
  const [logs, setLogs] = useState<TimeLogEntry[]>([]);

  const refresh = async () => {
    const data = await window.api.recentLogs(logDir);
    setLogs(data);
  };

  useEffect(() => {
    if (logDir) {
      refresh();
    }
  }, [logDir]);

  return (
    <section>
      <div className="page-title">Logs</div>
      <div className="panel row">
        <button onClick={refresh}>Refresh</button>
        <button onClick={() => window.api.openCsv(logDir)}>Export CSV</button>
        <button onClick={onOpenFolder}>Open log folder</button>
      </div>
      <div className="panel">
        <table className="log-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Start (UTC)</th>
              <th>End (UTC)</th>
              <th>Minutes</th>
              <th>Mode</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((entry, index) => (
              <tr key={`${entry.start_utc}-${index}`}>
                <td>{entry.task_content}</td>
                <td>{entry.project_id}</td>
                <td>{entry.start_utc}</td>
                <td>{entry.end_utc}</td>
                <td>{entry.duration_minutes}</td>
                <td>{entry.mode}</td>
                <td>{entry.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!logs.length && <div className="notice">No entries yet.</div>}
      </div>
    </section>
  );
}
