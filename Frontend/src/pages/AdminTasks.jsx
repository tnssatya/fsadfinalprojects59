import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";
import {
  assignTask,
  createTask,
  getGroupMembers,
  getGroupsByProject,
  getProjects,
  getTasksByGroup,
  updateTaskStatus,
} from "../services/api.js";

export default function AdminTasks() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState("");
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedUserId, setAssignedUserId] = useState("");

  const loadProjects = useCallback(async () => {
    const res = await getProjects();
    setProjects(res.data || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadProjects();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load projects."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadProjects]);

  const loadGroups = useCallback(async () => {
    if (!projectId) {
      setGroups([]);
      setGroupId("");
      return;
    }
    const res = await getGroupsByProject(projectId);
    setGroups(res.data || []);
  }, [projectId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadGroups();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load groups."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadGroups]);

  const loadGroupData = useCallback(async () => {
    if (!groupId) {
      setMembers([]);
      setTasks([]);
      return;
    }
    const [m, t] = await Promise.all([getGroupMembers(groupId), getTasksByGroup(groupId)]);
    setMembers(m.data || []);
    setTasks(t.data || []);
  }, [groupId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadGroupData();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load group data."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadGroupData]);

  const memberOptions = useMemo(
    () => members.map((gm) => gm.user).filter(Boolean),
    [members]
  );

  const onCreateTask = async (e) => {
    e.preventDefault();
    if (!groupId) return;
    setError("");
    try {
      await createTask({
        title,
        description,
        dueDate: dueDate || null,
        assignedUserId: assignedUserId ? Number(assignedUserId) : null,
        groupId: Number(groupId),
        projectId: projectId ? Number(projectId) : null,
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setAssignedUserId("");
      await loadGroupData();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t create task."));
    }
  };

  const onAssign = async (taskId, userId) => {
    setError("");
    try {
      await assignTask(taskId, { assignedUserId: userId ? Number(userId) : null });
      await loadGroupData();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t assign task."));
    }
  };

  const onStatus = async (taskId, status) => {
    setError("");
    try {
      await updateTaskStatus(taskId, { status });
      await loadGroupData();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t update task status."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tasks</h1>
          <p className="muted">Assign tasks to group members and monitor progress.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section
        title="Scope"
        subtitle="Select project and group to manage tasks."
        actions={
          <div className="toolbar">
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">Select project…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} — {p.title}
                </option>
              ))}
            </select>
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)} disabled={!projectId}>
              <option value="">Select group…</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name ? g.name : `Group #${g.id}`}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {!groupId ? <p className="muted">Pick a group to view and assign tasks.</p> : null}
      </Section>

      <div style={{ height: 14 }} />

      <div className="split">
        <Section title="Create task" subtitle="Task creation is admin-only.">
          <form className="form-row" onSubmit={onCreateTask}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
            <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" />
            <select value={assignedUserId} onChange={(e) => setAssignedUserId(e.target.value)} disabled={!groupId}>
              <option value="">Assign to (optional)…</option>
              {memberOptions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — #{u.id}
                </option>
              ))}
            </select>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={4}
            />
            <button className="btn primary" disabled={!groupId}>
              Create task
            </button>
          </form>
        </Section>

        <Section title="Group tasks" subtitle="Assign, update status, and track progress.">
          {tasks.length === 0 ? (
            <p className="muted">No tasks yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Due</th>
                  <th>Assignee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{t.title}</div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        {t.description || "—"}
                      </div>
                    </td>
                    <td>{t.dueDate || "—"}</td>
                    <td>
                      <select
                        value={t.assignedUser?.id || ""}
                        onChange={(e) => onAssign(t.id, e.target.value || null)}
                      >
                        <option value="">Unassigned</option>
                        {memberOptions.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select value={t.status || "TODO"} onChange={(e) => onStatus(t.id, e.target.value)}>
                        <option value="TODO">TODO</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="DONE">DONE</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>
      </div>
    </div>
  );
}

