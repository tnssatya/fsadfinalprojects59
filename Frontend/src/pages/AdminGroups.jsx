import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";
import {
  addGroupMember,
  createGroup,
  getGroupMembers,
  getGroupsByProject,
  getProjects,
  getUsers,
  removeGroupMember,
} from "../services/api.js";

export default function AdminGroups() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState("");
  const [members, setMembers] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    const res = await getProjects();
    setProjects(res.data || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadProjects();
        const s = await getUsers({ role: "STUDENT" });
        setStudents(s.data || []);
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load data."));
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
      setMembers([]);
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

  const loadMembers = useCallback(async () => {
    if (!groupId) {
      setMembers([]);
      return;
    }
    const res = await getGroupMembers(groupId);
    setMembers(res.data || []);
  }, [groupId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadMembers();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load members."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadMembers]);

  const project = useMemo(() => projects.find((p) => String(p.id) === String(projectId)), [projects, projectId]);

  const onCreateGroup = async (e) => {
    e.preventDefault();
    if (!projectId) return;
    setError("");
    try {
      await createGroup({ projectId: Number(projectId), name: groupName || null });
      setGroupName("");
      await loadGroups();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t create group."));
    }
  };

  const onAddMember = async (e) => {
    e.preventDefault();
    if (!groupId || !selectedStudentId) return;
    setError("");
    try {
      await addGroupMember(groupId, { userId: Number(selectedStudentId) });
      setSelectedStudentId("");
      await loadMembers();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t add member."));
    }
  };

  const onRemove = async (userId) => {
    setError("");
    try {
      await removeGroupMember(groupId, userId);
      await loadMembers();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t remove member."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Groups</h1>
          <p className="muted">Create groups per project and assign students.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section
        title="Select project"
        subtitle="Choose a project to manage groups and memberships."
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
        {!projectId ? <p className="muted">Pick a project to continue.</p> : null}
      </Section>

      <div style={{ height: 14 }} />

      <div className="split">
        <Section title="Project groups" subtitle="Create and select a group.">
          <form className="form-row" onSubmit={onCreateGroup}>
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name (optional)"
              disabled={!projectId}
            />
            <button className="btn primary" disabled={!projectId}>
              Create group
            </button>
          </form>

          <div className="stack">
            {groups.length === 0 ? (
              <p className="muted">No groups yet.</p>
            ) : (
              groups.map((g) => (
                <button
                  key={g.id}
                  className={`list-btn ${String(groupId) === String(g.id) ? "active" : ""}`}
                  onClick={() => setGroupId(String(g.id))}
                  type="button"
                >
                  {g.name ? g.name : `Group #${g.id}`}
                </button>
              ))
            )}
          </div>
        </Section>

        <Section title="Members" subtitle="Add or remove students from the selected group.">
          {!groupId ? (
            <p className="muted">Select a group to manage members.</p>
          ) : (
            <>
              <form className="form-row" onSubmit={onAddMember}>
                <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} required>
                  <option value="" disabled>
                    Select student…
                  </option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email}) — #{s.id}
                    </option>
                  ))}
                </select>
                <button className="btn primary">Add member</button>
              </form>

              <div className="stack">
                {members.length === 0 ? (
                  <p className="muted">No members yet.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} className="row">
                      <span className="badge">{m.user?.name || `User #${m.user?.id}`}</span>
                      <button className="btn" type="button" onClick={() => onRemove(m.user?.id)}>
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </Section>
      </div>
    </div>
  );
}

