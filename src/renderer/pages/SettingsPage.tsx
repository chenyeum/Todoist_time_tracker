import React, { useEffect, useState } from "react";
import { AppConfig } from "../types";

type Props = {
  config: AppConfig;
  onSave: (partial: Partial<AppConfig>) => void;
  onPickLogDir: () => void;
  onRefreshTasks: () => void;
};

export default function SettingsPage({ config, onSave, onPickLogDir, onRefreshTasks }: Props) {
  const [token, setToken] = useState(config.todoistToken);
  const [logDir, setLogDir] = useState(config.logDir);

  useEffect(() => {
    setToken(config.todoistToken);
    setLogDir(config.logDir);
  }, [config.todoistToken, config.logDir]);

  const save = () => {
    onSave({ todoistToken: token.trim(), logDir: logDir.trim() });
    onRefreshTasks();
  };

  return (
    <section>
      <div className="page-title">Settings</div>
      <div className="panel">
        <div className="notice">Todoist API token</div>
        <div className="row" style={{ marginTop: 8 }}>
          <input
            style={{ minWidth: 320 }}
            placeholder="Paste your Todoist API token"
            value={token}
            onChange={(event) => setToken(event.target.value)}
          />
          <button className="primary" onClick={save}>
            Save
          </button>
        </div>
        <div className="notice" style={{ marginTop: 12 }}>
          If no token is set, the app loads demo tasks.
        </div>
      </div>

      <div className="panel">
        <div className="notice">Log directory</div>
        <div className="row" style={{ marginTop: 8 }}>
          <input
            style={{ minWidth: 320 }}
            value={logDir}
            onChange={(event) => setLogDir(event.target.value)}
          />
          <button onClick={onPickLogDir}>Choose folder</button>
          <button className="primary" onClick={save}>
            Save
          </button>
        </div>
        <div className="notice" style={{ marginTop: 12 }}>
          Default: ~/OneDrive/TimeLogs/
        </div>
      </div>
    </section>
  );
}
