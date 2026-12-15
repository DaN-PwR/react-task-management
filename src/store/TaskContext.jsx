import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { taskReducer, initialState } from "./taskReducer";
import { isOverdue, isDueToday } from "../lib/dates";

const STORAGE_KEY = "darshan-task-manager";
const RANK = { High: 0, Medium: 1, Low: 2 };

// Two contexts: one for reading state, one for dispatching changes.
// Components that only change state do not re-render when the state changes.
const StateContext = createContext(null);
const ActionsContext = createContext(null);

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialState;
  } catch {
    return initialState;
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, undefined, loadState);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const actions = useMemo(() => ({
    addTask: (task) => dispatch({ type: "task/added", task }),
    updateTask: (id, changes) => dispatch({ type: "task/updated", id, changes }),
    setStatus: (id, status) => dispatch({ type: "task/updated", id, changes: { status } }),
    toggleDone: (id) => dispatch({ type: "task/toggled", id }),
    deleteTask: (id) => dispatch({ type: "task/deleted", id }),
    setFilter: (key, value) => dispatch({ type: "filters/changed", changes: { [key]: value } }),
  }), []);

  // Derived data, recalculated only when tasks or filters change
  const derived = useMemo(() => {
    const { tasks, filters } = state;
    const by = (fn) => tasks.filter(fn).length;
    const total = tasks.length;
    const done = by((t) => t.status === "done");
    const stats = {
      total, done,
      todo: by((t) => t.status === "todo"),
      inprogress: by((t) => t.status === "inprogress"),
      overdue: by(isOverdue),
      dueToday: by((t) => isDueToday(t) && t.status !== "done"),
      percent: total ? Math.round((done / total) * 100) : 0,
    };
    const q = filters.search.trim().toLowerCase();
    const visibleTasks = tasks
      .filter((t) => filters.status === "all" || t.status === filters.status)
      .filter((t) => filters.category === "all" || t.category === filters.category)
      .filter((t) => !q || `${t.title} ${t.description}`.toLowerCase().includes(q))
      .sort((a, b) =>
        filters.sort === "priority" ? RANK[a.priority] - RANK[b.priority]
        : filters.sort === "newest" ? b.createdAt - a.createdAt
        : a.due.localeCompare(b.due));
    return { stats, visibleTasks };
  }, [state]);

  return (
    <StateContext.Provider value={{ ...state, ...derived }}>
      <ActionsContext.Provider value={actions}>{children}</ActionsContext.Provider>
    </StateContext.Provider>
  );
}

export function useTaskState() {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useTaskState must be used inside <TaskProvider>");
  return ctx;
}

export function useTaskActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error("useTaskActions must be used inside <TaskProvider>");
  return ctx;
}

// Convenience hook when a component needs both
export const useTasks = () => ({ ...useTaskState(), ...useTaskActions() });
