import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { createMilestone, getMilestonesByProject, getProjects, updateMilestone } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function AdminMilestones() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("PENDING");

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

  const load = useCallback(async () => {
    if (!projectId) {
      setItems([]);
      return;
    }
    const res = await getMilestonesByProject(projectId);
    setItems(res.data || []);
  }, [projectId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load milestones."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const project = useMemo(() => projects.find((p) => String(p.id) === String(projectId)), [projects, projectId]);

  const onCreate = async (e) => {
    e.preventDefault();
    if (!projectId) return;
    setError("");
    try {
      await createMilestone({
        title,
        description,
        dueDate: dueDate || null,
        status,
        projectId: Number(projectId),
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setStatus("PENDING");
      await load();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t create milestone."));
    }
  };

  const onUpdate = async (m, patch) => {
    setError("");
    try {
      await updateMilestone(m.id, patch);
      await load();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t update milestone."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Milestones</h1>
          <p className="muted">Create milestones and track project progress.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section
        title="Select project"
        subtitle="Milestones are managed per project."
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
            {project ? <span className="badge">{project.status || "ACTIVE"}</span> : null}
          </div>
        }
      >
        {!projectId ? <p className="muted">Pick a project to view milestones.</p> : null}
      </Section>

      <div style={{ height: 14 }} />

      <div className="split">
        <Section title="Milestones" subtitle="Update status as work progresses.">
          {items.length === 0 ? (
            <p className="muted">No milestones yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{m.title}</div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        {m.description || "—"}
                      </div>
                    </td>
                    <td>{m.dueDate || "—"}</td>
                    <td>
                      <select
                        value={m.status || "PENDING"}
                        onChange={(e) => onUpdate(m, { status: e.target.value })}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Create milestone" subtitle="Add a new milestone to the selected project.">
          <form className="form-row" onSubmit={onCreate}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
            <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="PENDING">PENDING</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={4}
            />
            <button className="btn primary" disabled={!projectId}>
              Create milestone
            </button>
          </form>
        </Section>
      </div>
    </div>
  );
}

