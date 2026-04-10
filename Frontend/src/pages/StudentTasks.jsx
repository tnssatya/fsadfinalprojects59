import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import "../styles/kanban.css";
import Section from "../components/Section.jsx";
import CommentsBox from "../components/CommentsBox.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";
import { addTaskComment, getMyGroups, getTaskComments, getTasksByGroup, updateTaskStatus } from "../services/api.js";

const columns = [
  { key: "TODO", label: "To Do" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "DONE", label: "Done" },
];

export default function StudentTasks() {
  const [memberships, setMemberships] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [error, setError] = useState("");

  const groupId = useMemo(() => memberships[0]?.group?.id || "", [memberships]);

  const load = useCallback(async () => {
    const ms = await getMyGroups();
    const list = ms.data || [];
    setMemberships(list);
    const gid = list[0]?.group?.id;
    if (gid) {
      const t = await getTasksByGroup(gid);
      setTasks(t.data || []);
    } else {
      setTasks([]);
    }
  }, []);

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

  const onMove = async (taskId, status) => {
    setError("");
    try {
      await updateTaskStatus(taskId, { status });
      await load();
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t update task status."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p className="muted">Move tasks across columns and coordinate via comments.</p>
        </div>
        <div className="page-actions">
          {groupId ? <span className="badge">Group #{groupId}</span> : null}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {!groupId ? (
        <Section title="No group assigned" subtitle="Ask your teacher to add you to a project group.">
          <p className="muted">Once you’re assigned, your tasks will appear here.</p>
        </Section>
      ) : (
        <>
          <Section title="Kanban board" subtitle="Click a task card to view comments.">
            <div className="kanban">
              {columns.map((c) => (
                <div key={c.key} className="kanban-col">
                  <div className="kanban-col-title">
                    <span>{c.label}</span>
                    <span className="pill">{grouped[c.key]?.length || 0}</span>
                  </div>
                  <div className="kanban-col-body">
                    {(grouped[c.key] || []).map((t) => (
                      <div
                        key={t.id}
                        className="task"
                        style={{ cursor: "pointer" }}
                        onClick={() => setSelectedTask(t)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && setSelectedTask(t)}
                      >
                        <div className="task-title">{t.title}</div>
                        {t.dueDate ? <div className="muted">Due: {t.dueDate}</div> : null}
                        {t.description ? <div className="task-desc">{t.description}</div> : null}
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
          </Section>

          <div style={{ height: 14 }} />

          <Section title="Task comments" subtitle={selectedTask ? `Task #${selectedTask.id}` : "Select a task"}>
            {!selectedTask ? (
              <p className="muted">Select a task card to view/add comments.</p>
            ) : (
              <CommentsBox
                title={selectedTask.title}
                loadComments={() => getTaskComments(selectedTask.id)}
                postComment={(data) => addTaskComment(selectedTask.id, data)}
              />
            )}
          </Section>
        </>
      )}
    </div>
  );
}

