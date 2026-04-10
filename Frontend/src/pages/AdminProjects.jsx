import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { createProject, deleteProject, getProjects, updateProject } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function AdminProjects() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");

  const [editing, setEditing] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editStatus, setEditStatus] = useState("ACTIVE");

  const load = useCallback(async () => {
    const res = await getProjects();
    setItems(res.data || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load projects."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const stats = useMemo(() => {
    const total = items.length;
    const active = items.filter((p) => (p.status || "ACTIVE") === "ACTIVE").length;
    return { total, active };
  }, [items]);

  const onCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createProject({ title, description, deadline: deadline || null });
      setTitle("");
      setDescription("");
      setDeadline("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t create project."));
    }
  };

  const beginEdit = (p) => {
    setEditing(p);
    setEditTitle(p.title || "");
    setEditDescription(p.description || "");
    setEditDeadline(p.deadline || "");
    setEditStatus(p.status || "ACTIVE");
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setError("");
    try {
      await updateProject(editing.id, {
        title: editTitle,
        description: editDescription,
        deadline: editDeadline || null,
        status: editStatus,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t update project."));
    }
  };

  const onDelete = async (id) => {
    setError("");
    try {
      await deleteProject(id);
      if (editing?.id === id) setEditing(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t delete project."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="muted">Create and manage student group projects.</p>
        </div>
        <div className="page-actions">
          <span className="badge">Total: {stats.total}</span>
          <span className="badge">Active: {stats.active}</span>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="split">
        <Section title="All projects" subtitle="Open a project to manage groups, tasks, milestones and submissions.">
          {items.length === 0 ? (
            <p className="muted">No projects yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th style={{ width: 240 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{p.title}</div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        {p.description || "—"}
                      </div>
                    </td>
                    <td>{p.deadline || "—"}</td>
                    <td>
                      <span className="badge">{p.status || "ACTIVE"}</span>
                    </td>
                    <td>
                      <div className="toolbar">
                        <a className="btn" href={`/admin/groups?projectId=${p.id}`}>
                          Groups
                        </a>
                        <button className="btn" onClick={() => beginEdit(p)} type="button">
                          Edit
                        </button>
                        <button className="btn" onClick={() => onDelete(p.id)} type="button">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <div>
          <Section title="Create project" subtitle="Set the project details for students.">
            <form className="form-row" onSubmit={onCreate}>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
              <input value={deadline} onChange={(e) => setDeadline(e.target.value)} type="date" />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                rows={4}
              />
              <button className="btn primary">Create</button>
            </form>
          </Section>

          {editing && (
            <div style={{ height: 12 }} />
          )}

          {editing && (
            <Section title="Edit project" subtitle={`Project #${editing.id}`}>
              <form className="form-row" onSubmit={onSave}>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Title" required />
                <input value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} type="date" />
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Description"
                  rows={4}
                />
                <div className="toolbar">
                  <button className="btn primary">Save</button>
                  <button className="btn" type="button" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

