import { addDays } from "../lib/dates";

// Starter tasks (due dates are relative to today)
const seed = [
  ["Complete DBMS lab record", "Write up experiments 6 to 8.", "Study", "High", "inprogress", 0],
  ["Submit internship timesheet", "Fill in this week's hours.", "Work", "High", "todo", 0],
  ["Renew library books", "Two books were due yesterday.", "Personal", "Medium", "todo", -1],
  ["Revise OS scheduling notes", "FCFS, SJF and round robin.", "Study", "Medium", "todo", 1],
  ["Team sync for mini project", "Agree on the API routes.", "Work", "Medium", "inprogress", 2],
  ["Buy birthday gift", "Something under ₹1,500.", "Personal", "Low", "todo", 3],
  ["Gym: leg day", "Squats and lunges.", "Other", "Low", "done", -1],
  ["Fix login bug in mini project", "Password field was not validating.", "Work", "High", "done", -2],
];

export const initialState = {
  tasks: seed.map(([title, description, category, priority, status, offset], i) => ({
    id: i + 1, title, description, category, priority, status,
    due: addDays(offset), createdAt: Date.now() - (seed.length - i) * 60000,
  })),
  filters: { status: "all", category: "all", search: "", sort: "due" },
  nextId: seed.length + 1,
};

// Pure function: takes the current state and an action, returns the next state
export function taskReducer(state, action) {
  switch (action.type) {
    case "task/added":
      return {
        ...state,
        tasks: [...state.tasks, { status: "todo", ...action.task, id: state.nextId, createdAt: Date.now() }],
        nextId: state.nextId + 1,
      };
    case "task/updated":
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.changes } : t)),
      };
    case "task/toggled":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
        ),
      };
    case "task/deleted":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case "filters/changed":
      return { ...state, filters: { ...state.filters, ...action.changes } };
    default:
      return state;
  }
}
