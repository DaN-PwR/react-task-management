import { useEffect } from "react";
import { X, ClipboardList } from "lucide-react";
import { useTaskForm } from "../../hooks/useTaskForm";
import { CATEGORIES, PRIORITIES, STATUSES } from "../../lib/constants";

export default function TaskModal({ task, onClose }) {
  const { form, setForm, field, submit, error, isEdit } = useTaskForm({ task, onDone: onClose });

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="tk-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="tk-modal" onSubmit={submit}>
        <div className="tk-modal-band">
          <span><ClipboardList size={20} /></span>
          <div>
            <h2>{isEdit ? "Edit task" : "Add a new task"}</h2>
            <p>{isEdit ? "Change anything and save." : "Fill in the details below."}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="tk-modal-body">
          <div className="tk-col">
            <label className="tk-field"><span>Task name</span>
              <input autoFocus placeholder="e.g. Finish DBMS assignment" {...field("title")} />
              {error && <em>{error}</em>}
            </label>
            <label className="tk-field"><span>Notes</span>
              <textarea rows={6} placeholder="Anything to remember about this task" {...field("description")} />
            </label>
          </div>

          <div className="tk-col">
            <label className="tk-field"><span>Category</span>
              <select {...field("category")}>{CATEGORIES.map((c) => <option key={c.key}>{c.key}</option>)}</select>
            </label>
            <div className="tk-field"><span>Priority</span>
              <div className="tk-radio">
                {PRIORITIES.map((p) => (
                  <button type="button" key={p} className={`${form.priority === p ? "on" : ""} pr-${p.toLowerCase()}`}
                    onClick={() => setForm((f) => ({ ...f, priority: p }))}>{p}</button>
                ))}
              </div>
            </div>
            <label className="tk-field"><span>Due date</span><input type="date" {...field("due")} /></label>
            <label className="tk-field"><span>Status</span>
              <select {...field("status")}>{STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
            </label>
          </div>
        </div>

        <div className="tk-modal-foot">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="tk-btn">{isEdit ? "Save changes" : "Add task"}</button>
        </div>
      </form>
    </div>
  );
}
