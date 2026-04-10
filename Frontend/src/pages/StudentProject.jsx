import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { getMyGroups, getProjectById } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function StudentProject() {
  const [memberships, setMemberships] = useState([]);
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await getMyGroups();
    const ms = res.data || [];
    setMemberships(ms);

    const first = ms[0];
    const projectId = first?.group?.project?.id;
    if (projectId) {
      const p = await getProjectById(projectId);
      setProject(p.data);
    } else {
      setProject(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load project."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const group = useMemo(() => memberships[0]?.group || null, [memberships]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Project</h1>
          <p className="muted">Your assigned project and group.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="split">
        <Section title="Project" subtitle="Project details provided by your teacher.">
          {!project ? (
            <p className="muted">No project assigned yet.</p>
          ) : (
            <>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{project.title}</div>
              <div className="muted" style={{ marginTop: 8 }}>
                {project.description || "—"}
              </div>
              <div className="meta">
                <span className="badge">Status: {project.status || "ACTIVE"}</span>
                <span className="badge">Deadline: {project.deadline || "—"}</span>
                <span className="badge">Project #{project.id}</span>
              </div>
            </>
          )}
        </Section>

        <Section title="Group" subtitle="Your working group for this project.">
          {!group ? (
            <p className="muted">No group assigned yet.</p>
          ) : (
            <>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{group.name || `Group #${group.id}`}</div>
              <div className="meta">
                <a className="btn" href="/student/group">
                  View group
                </a>
                <a className="btn" href="/student/tasks">
                  Tasks
                </a>
                <a className="btn" href="/student/submission">
                  Submission
                </a>
              </div>
            </>
          )}
        </Section>
      </div>
    </div>
  );
}

