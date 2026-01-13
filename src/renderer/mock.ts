import { TodoistTask } from "./types";

export const demoTasks: TodoistTask[] = [
  {
    id: "demo-1",
    content: "Draft weekly status update",
    project_id: "proj-marketing",
    due: { date: "2025-01-17" }
  },
  {
    id: "demo-2",
    content: "Review analytics dashboard",
    project_id: "proj-ops",
    due: null
  },
  {
    id: "demo-3",
    content: "Deep work: roadmap planning",
    project_id: "proj-product",
    due: { datetime: "2025-01-18T16:00:00Z" }
  }
];
