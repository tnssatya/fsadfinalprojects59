import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { getMilestonesByProject, getMyGroups } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function StudentMilestones() {
  const [memberships, setMemberships] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const projectId = useMemo(() => memberships[0]?.group?.project?.id || "", [memberships]);

  const load = useCallback(async () => {
    const ms = await getMyGroups();
    const list = ms.data || [];
    setMemberships(list);
    const pid = list[0]?.group?.project?.id;
    if (pid) {
      const res = await getMilestonesByProject(pid);
      setItems(res.data || []);
    } else {
      setItems([]);
    }
  }, []);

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

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Milestones</h1>
          <p className="muted">Track important checkpoints for your project.</p>
        </div>
        <div className="page-actions">
          {projectId ? <span className="badge">Project #{projectId}</span> : null}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section title="Milestones" subtitle="These are managed by your teacher.">
        {items.length === 0 ? (
          <p className="muted">No milestones available yet.</p>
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
                    <div style={{ fontWeight: 800 }}>{m.title}</div>
                    <div className="muted" style={{ marginTop: 6 }}>
                      {m.description || "—"}
                    </div>
                  </td>
                  <td>{m.dueDate || "—"}</td>
                  <td>
                    <span className="badge">{m.status || "PENDING"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>
    </div>
  );
}

