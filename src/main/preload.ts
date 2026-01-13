import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  getConfig: () => ipcRenderer.invoke("config:get"),
  setConfig: (partial: unknown) => ipcRenderer.invoke("config:set", partial),
  pickLogDir: () => ipcRenderer.invoke("config:pickLogDir"),
  getTasks: (token: string) => ipcRenderer.invoke("todoist:getTasks", token),
  getProjects: (token: string) => ipcRenderer.invoke("todoist:getProjects", token),
  appendLog: (entry: unknown, logDir: string) => ipcRenderer.invoke("log:append", entry, logDir),
  recentLogs: (logDir: string) => ipcRenderer.invoke("log:recent", logDir),
  openLogFolder: (logDir: string) => ipcRenderer.invoke("log:openFolder", logDir),
  openCsv: (logDir: string) => ipcRenderer.invoke("log:openCsv", logDir),
  getVersion: () => ipcRenderer.invoke("app:getVersion")
});
