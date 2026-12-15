# Trackwise – Task Manager (React State Management)

A task dashboard built with **React** and **Vite**.
App state is managed with React's built-in **Context API + `useReducer`**, split into a state context and an actions context.

![Dashboard](docs/screenshots/dashboard.png)

![Add task window](docs/screenshots/add-task.png)

## Features

- Add, edit, delete and complete tasks from a pop-up form
- Change a task's status from the list: To do / In progress / Done
- Filter by status and category, sort by due date, priority or newest
- Search tasks from the top bar
- Progress ring showing overall completion
- "This week" bar chart of tasks due each day (open vs done)
- Category split and open-tasks-by-priority charts
- Overdue tasks are highlighted
- Form validation (a task needs a name)
- Tasks are saved in the browser (`localStorage`), so they stay after a refresh

## Tech stack

| Part | Used |
|---|---|
| UI library | React 19 |
| Build tool | Vite |
| State management | Context API + `useReducer` |
| Icons | lucide-react |
| Font | Manrope (via Fontsource) |

## How the state management works

```
Component ──▶ useTaskActions() ──▶ dispatch({ type: "task/added", ... })
                                          │
                                          ▼
                          taskReducer(state, action) ──▶ new state
                                          │
                                          ▼
                    StateContext shares the new state + derived data
                                          │
                                          ▼
                  components using useTaskState() re-render
```

1. **Reducer in its own file.** `src/store/taskReducer.js` holds the starter data and the reducer. The reducer is a pure function: it returns a new state object and never changes the old one.
2. **Two contexts.** `src/store/TaskContext.jsx` provides:
   - `StateContext` for the data: tasks, filters, stats and the filtered list
   - `ActionsContext` for the functions that change the data

   Because the actions object is created once with `useMemo`, components that only change state, like the form, don't re-render when the task list changes.
3. **Actions.**

   | Action | What it does |
   |---|---|
   | `task/added` | Adds a new task with the next id |
   | `task/updated` | Changes any fields of a task (edit, status) |
   | `task/toggled` | Switches a task between done and to do |
   | `task/deleted` | Removes a task |
   | `filters/changed` | Updates status / category / search / sort |

4. **Derived values.** Stats (total, done, overdue, percent) and the filtered, sorted list are calculated with `useMemo` from the state, not stored separately.
5. **Hooks.** `useTaskState()` reads data, `useTaskActions()` gets the functions, and `useTasks()` returns both.
6. **Local vs global state.** The form fields live in local state inside `useTaskForm`. Only the finished task goes to the store. Whether the modal is open is local state in the dashboard component.
7. **Saving.** A `useEffect` saves the state to `localStorage` after every change, and the reducer's initializer loads it back on start.

## Project structure

```
src/
├── main.jsx                  # Entry point, loads fonts and global CSS
├── App.jsx                   # Wraps the app in <TaskProvider>
├── index.css                 # Global reset
├── store/
│   ├── taskReducer.js        # Starter data + reducer
│   └── TaskContext.jsx       # Provider, two contexts, hooks, derived data
├── hooks/
│   └── useTaskForm.js        # Local form state + validation
├── lib/
│   ├── constants.js          # Categories, priorities, statuses
│   └── dates.js              # Date helpers
└── designs/trackwise/
    ├── Trackwise.jsx         # Dashboard page with charts and task list
    ├── TaskModal.jsx         # Pop-up form for adding / editing tasks
    └── Trackwise.css         # Styles
```

## Run it locally

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

## Deployment

The workflow in `.github/workflows/deploy.yml` deploys the site to **GitHub Pages** on every push to `main`.
To turn it on: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

Made by **Darshan**
