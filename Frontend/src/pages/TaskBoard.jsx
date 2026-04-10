import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/kanban.css";
import { createTask, getTasksByGroup, updateTaskStatus } from "../services/api";
import getErrorMessage from "../utils/getErrorMessage.js";

const columns = [
  { key: "TODO", label: "To Do" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "DONE", label: "Done" },
];

export default function TaskBoard() {
  const { groupId } = useParams();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await getTasksByGroup(groupId);
    setTasks(res.data);
  }, [groupId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load tasks."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const grouped = useMemo(() => {
    const map = { TODO: [], IN_PROGRESS: [], DONE: [] };
    tasks.forEach((t) => {
      const key = t.status || "TODO";
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [tasks]);

  const onCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createTask({
        title,
        description,
        groupId: Number(groupId),
        assignedUserId: user?.id || null,
      });
      setTitle("");
      setDescription("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t create task."));
    }
  };

  const onMove = async (taskId, status) => {
    setError("");
    try {
      await updateTaskStatus(taskId, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t update task status."));
    }
  };

  return (
    <div className="kanban-page">
      <div className="kanban-header">
        <div>
          <h1>Task Board</h1>
          <p className="muted">Group #{groupId} — drag-style controls (click to move).</p>
        </div>
      </div>

      <div className="kanban-create">
        <form onSubmit={onCreate} className="kanban-form">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" required />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
          />
          <button className="btn primary">Add task</button>
        </form>
        {error && <div className="alert">{error}</div>}
      </div>

      <div className="kanban">
        {columns.map((c) => (
          <div key={c.key} className="kanban-col">
            <div className="kanban-col-title">
              <span>{c.label}</span>
              <span className="pill">{grouped[c.key]?.length || 0}</span>
            </div>
            <div className="kanban-col-body">
              {(grouped[c.key] || []).map((t) => (
                <div key={t.id} className="task">
                  <div className="task-title">{t.title}</div>
                  {t.description && <div className="task-desc">{t.description}</div>}
                  <div className="task-actions">
                    {columns
                      .filter((x) => x.key !== c.key)
                      .map((x) => (
                        <button key={x.key} className="chip" onClick={() => onMove(t.id, x.key)} type="button">
                          Move to {x.label}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

