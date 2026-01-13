# Todoist Tracker

Lightweight cross-platform desktop app for manual time tracking + Pomodoro, linked to Todoist tasks. Built with Electron, React, TypeScript, and Vite.

## Features
- Todoist REST API v2 integration (user token stored locally)
- Task list with search + quick start timer
- Manual time entry
- Pomodoro focus + breaks with task linking
- Local logging to CSV + JSONL (UTC timestamps)
- Offline-first logs with OneDrive-friendly default folder
- Persists settings, last task, and running timer state
- Demo tasks when no token is configured

## Setup

```bash
npm install
```

## Run in development

```bash
npm run dev
```

This starts Vite and Electron together.

## Build packages

```bash
npm run dist
```

### Linux AppImage
`electron-builder` is configured to output AppImage by default:

```bash
npm run dist
```

The AppImage will be available in the `dist/` folder.

## Notes
- Default log directory: `~/OneDrive/TimeLogs/`
- Logs are appended to:
  - `time_logs.csv`
  - `time_logs.jsonl`
- If no Todoist token is set, the app uses demo tasks so the UI remains usable.
- Build artifacts (AppImage/DMG/ZIP) are not committed; build locally with `npm run dist`.

## Todoist API token
Find your personal token in Todoist: **Settings → Integrations → Developer**.

## Unfinished tasks
- None at the moment.
