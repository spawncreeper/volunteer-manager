# Volunteer Flow Board

A simple kanban-style tool for tracking volunteer task progress locally in VS Code.

## Features

- Add volunteer tasks with assignee, category, priority, due date, and notes
- Drag tasks between `To Do`, `In Progress`, and `Done`
- Filter by volunteer or search by task details
- Auto-save board state in browser `localStorage`
- Reset back to sample data anytime

## Run locally

### Option 1: Node server

1. Open this folder in VS Code.
2. Open the integrated terminal.
3. Run:

```bash
npm start
```

4. Open `http://localhost:3000`

### Option 2: One-command launcher from CMD

From this project folder, run:

```bat
volunteers
```

That uses `volunteers.cmd`, starts the local server, and opens the app in your browser.

### Option 3: Direct open

You can also open `index.html` directly in a browser, but using the local server is the cleaner setup.

## Files

- `index.html` - app structure
- `styles.css` - UI styling
- `app.js` - board logic and local storage
- `server.js` - tiny local static server
- `volunteers.cmd` - one-command launcher for CMD
