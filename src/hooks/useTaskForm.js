import { useState } from "react";
import { useTaskActions } from "../store/TaskContext";
import { todayISO } from "../lib/dates";

const blank = () => ({
  title: "", description: "", category: "Work", priority: "Medium", due: todayISO(), status: "todo",
});

// Local state for a form. On submit it adds a new task or updates the one being edited.
export function useTaskForm({ task = null, defaults = {}, onDone } = {}) {
  const { addTask, updateTask } = useTaskActions();
  const [form, setForm] = useState(() => (task ? { ...task } : { ...blank(), ...defaults }));
  const [error, setError] = useState("");

  const field = (name) => ({
    value: form[name],
    onChange: (e) => {
      setForm((f) => ({ ...f, [name]: e.target.value }));
      if (name === "title") setError("");
    },
  });

  const submit = (e) => {
    e?.preventDefault();
    if (!form.title.trim()) return setError("Give the task a name.");
    const data = { ...form, title: form.title.trim(), description: form.description.trim() };
    if (task) updateTask(task.id, data);
    else addTask(data);
    setForm({ ...blank(), ...defaults });
    onDone?.();
  };

  return { form, setForm, field, submit, error, isEdit: Boolean(task) };
}
