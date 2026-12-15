import { useMemo, useState } from "react";
import { Target, Search, Plus, Pencil, Trash2, Check, Calendar, TriangleAlert, ArrowUpDown } from "lucide-react";
import { useTaskState, useTaskActions } from "../../store/TaskContext";
import { CATEGORIES, PRIORITIES, STATUSES, SORTS, categoryColor } from "../../lib/constants";
import { toISO, todayISO, parseISO, relativeLabel, isOverdue, greeting } from "../../lib/dates";
import TaskModal from "./TaskModal";
import "./Trackwise.css";

// Circular progress ring drawn with SVG
function ProgressRing({ percent, size = 132, stroke = 12 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="tk-ring">
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="track" />
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="value"
        strokeDasharray={c} strokeDashoffset={c - (percent / 100) * c}
        transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="48%" textAnchor="middle" className="num">{percent}%</text>
      <text x="50%" y="64%" textAnchor="middle" className="lbl">complete</text>
    </svg>
  );
}

// Design for Darshan — top navigation, charts first, task list below
export default function Trackwise() {
  const { tasks, visibleTasks, stats, filters } = useTaskState();
  const { setFilter, setStatus, toggleDone, deleteTask } = useTaskActions();
  const [modal, setModal] = useState(null);
  const today = todayISO();

  // Tasks due on each day of the current week (Mon–Sun), split into done and open
  const week = useMemo(() => {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday); d.setDate(monday.getDate() + i);
      const iso = toISO(d);
      const due = tasks.filter((t) => t.due === iso);
      return { iso, label: d.toLocaleDateString("en-US", { weekday: "short" }),
        done: due.filter((t) => t.status === "done").length,
        open: due.filter((t) => t.status !== "done").length };
    });
  }, [tasks]);
  const maxBar = Math.max(3, ...week.map((d) => d.done + d.open));

  const perCategory = CATEGORIES.map((c) => ({ ...c, count: tasks.filter((t) => t.category === c.key).length }));
  const openByPriority = PRIORITIES.map((p) => ({
    p, count: tasks.filter((t) => t.priority === p && t.status !== "done").length,
  }));
  const maxPriority = Math.max(1, ...openByPriority.map((x) => x.count));

  return (
    <div className="tk">
      <header className="tk-top">
        <div className="tk-brand"><span><Target size={17} /></span>Trackwise</div>
        <label className="tk-search">
          <Search size={16} />
          <input placeholder="Search tasks, notes…" value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)} />
        </label>
        <button className="tk-btn" onClick={() => setModal({ task: null })}><Plus size={16} /> New task</button>
        <div className="tk-user"><span>D</span>Darshan</div>
      </header>

      <main className="tk-main">
        <section className="tk-row-top">
          <div className="tk-hero">
            <div className="tk-hero-text">
              <p className="tk-hero-date">
                {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
              </p>
              <h1>{greeting()}, Darshan</h1>
              <p>You have finished {stats.done} of {stats.total} tasks. {stats.dueToday} still due today.</p>
              <div className="tk-hero-chips">
                <span><b>{stats.todo}</b> To do</span>
                <span><b>{stats.inprogress}</b> In progress</span>
                <span className={stats.overdue ? "warn" : ""}><b>{stats.overdue}</b> Overdue</span>
              </div>
            </div>
            <ProgressRing percent={stats.percent} />
          </div>

          <div className="tk-card tk-week">
            <div className="tk-card-head">
              <div><h2>This week</h2><p>Tasks due each day</p></div>
              <div className="tk-legend"><span><i className="open" />Open</span><span><i className="done" />Done</span></div>
            </div>
            <div className="tk-bars">
              {week.map((d) => (
                <div key={d.iso} className={`tk-bar ${d.iso === today ? "today" : ""}`}>
                  <div className="tk-bar-track">
                    <i className="open" style={{ height: `${(d.open / maxBar) * 100}%` }} />
                    <i className="done" style={{ height: `${(d.done / maxBar) * 100}%` }} />
                  </div>
                  <small>{d.label}</small>
                  <b>{parseISO(d.iso).getDate()}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="tk-row-bottom">
          <div className="tk-card tk-list">
            <div className="tk-card-head">
              <div><h2>My tasks</h2><p>{visibleTasks.length} shown</p></div>
              <div className="tk-list-controls">
                <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)}>
                  <option value="all">All categories</option>
                  {CATEGORIES.map((c) => <option key={c.key}>{c.key}</option>)}
                </select>
                <label><ArrowUpDown size={14} />
                  <select value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)}>
                    {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <div className="tk-tabs">
              {[{ key: "all", label: "All" }, ...STATUSES].map((s) => (
                <button key={s.key} className={filters.status === s.key ? "on" : ""}
                  onClick={() => setFilter("status", s.key)}>
                  {s.label}<span>{s.key === "all" ? stats.total : stats[s.key]}</span>
                </button>
              ))}
            </div>

            {visibleTasks.map((t) => (
              <div key={t.id} className={`tk-task pr-${t.priority.toLowerCase()} ${t.status === "done" ? "done" : ""}`}>
                <button className="tk-check" onClick={() => toggleDone(t.id)} aria-label="Mark done">
                  {t.status === "done" && <Check size={13} strokeWidth={3} />}
                </button>
                <div className="tk-task-body">
                  <strong>{t.title}</strong>
                  <small>{t.description}</small>
                </div>
                <span className="tk-tag" style={{ "--c": categoryColor(t.category) }}>{t.category}</span>
                <span className={`tk-due ${isOverdue(t) ? "late" : ""}`}>
                  {isOverdue(t) ? <TriangleAlert size={13} /> : <Calendar size={13} />}{relativeLabel(t.due)}
                </span>
                <select className={`tk-status s-${t.status}`} value={t.status}
                  onChange={(e) => setStatus(t.id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
                <div className="tk-actions">
                  <button onClick={() => setModal({ task: t })} aria-label="Edit"><Pencil size={15} /></button>
                  <button onClick={() => deleteTask(t.id)} aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
            {visibleTasks.length === 0 && <p className="tk-empty">No tasks match. Try another filter.</p>}
          </div>

          <aside className="tk-side">
            <div className="tk-card">
              <h2>Category split</h2>
              <div className="tk-split">
                {perCategory.filter((c) => c.count).map((c) => (
                  <i key={c.key} style={{ flex: c.count, background: c.color }} title={c.key} />
                ))}
              </div>
              {perCategory.map((c) => (
                <div key={c.key} className="tk-split-row">
                  <i style={{ background: c.color }} />{c.key}
                  <b>{c.count}</b>
                  <small>{stats.total ? Math.round((c.count / stats.total) * 100) : 0}%</small>
                </div>
              ))}
            </div>

            <div className="tk-card">
              <h2>Open by priority</h2>
              {openByPriority.map(({ p, count }) => (
                <div key={p} className={`tk-pri-row pr-${p.toLowerCase()}`}>
                  <span>{p}</span>
                  <div><i style={{ width: `${(count / maxPriority) * 100}%` }} /></div>
                  <b>{count}</b>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>

      {modal && <TaskModal task={modal.task} onClose={() => setModal(null)} />}
    </div>
  );
}
