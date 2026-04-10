import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../styles/layout.css";
import getErrorMessage from "../utils/getErrorMessage.js";
import {
  addGroupMember,
  createGroup,
  getGroupsByProject,
  getMilestonesByProject,
  getProjectById,
  getGroupMembers,
  createMilestone,
  getUsers,
} from "../services/api";

export default function ProjectPage() {
  const { projectId } = useParams();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "ADMIN";

  const [project, setProject] = useState(null);
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [members, setMembers] = useState([]);
  const [students, setStudents] = useState([]);
  const [memberUserId, setMemberUserId] = useState("");
  const [error, setError] = useState("");
  const [milestones, setMilestones] = useState([]);
  const [msTitle, setMsTitle] = useState("");
  const [msDueDate, setMsDueDate] = useState("");

  const load = useCallback(async () => {
    const [p, g, ms] = await Promise.all([
      getProjectById(projectId),
      getGroupsByProject(projectId),
      getMilestonesByProject(projectId),
    ]);
    setProject(p.data);
    setGroups(g.data);
    setMilestones(ms.data);

    if (isAdmin) {
      const usersRes = await getUsers({ role: "STUDENT" });
      setStudents(usersRes.data);
    }
  }, [projectId, isAdmin]);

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

  const onCreateGroup = async () => {
    setError("");
    try {
      await createGroup({ projectId: Number(projectId) });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create group");
    }
  };

  const onSelectGroup = async (groupId) => {
    setSelectedGroupId(groupId);
    setMembers([]);
    try {
      const res = await getGroupMembers(groupId);
      setMembers(res.data);
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t load group members."));
    }
  };

  const onAddMember = async (e) => {
    e.preventDefault();
    if (!selectedGroupId) return;
    setError("");
    try {
      await addGroupMember(selectedGroupId, { userId: Number(memberUserId) });
      setMemberUserId("");
      await onSelectGroup(selectedGroupId);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add member");
    }
  };

  const onCreateMilestone = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createMilestone({
        title: msTitle,
        dueDate: msDueDate ? msDueDate : null,
        projectId: Number(projectId),
      });
      setMsTitle("");
      setMsDueDate("");
      const ms = await getMilestonesByProject(projectId);
      setMilestones(ms.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create milestone");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{project?.title || "Project"}</h1>
          <p className="muted">{project?.description || "No description"}</p>
        </div>
        <div className="page-actions">
          {selectedGroupId && (
            <>
              <Link className="btn" to={`/project/${projectId}/board/${selectedGroupId}`}>
                Task Board
              </Link>
              <Link className="btn" to={`/project/${projectId}/submission/${selectedGroupId}`}>
                Submissions
              </Link>
            </>
          )}
          {isAdmin && (
            <button className="btn primary" onClick={onCreateGroup}>
              Create Group
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="grid two">
        <div className="card">
          <h2>Groups</h2>
          {groups.length === 0 ? (
            <p className="muted">No groups yet.</p>
          ) : (
            <div className="stack">
              {groups.map((g) => (
                <button
                  key={g.id}
                  className={`list-btn ${selectedGroupId === g.id ? "active" : ""}`}
                  onClick={() => onSelectGroup(g.id)}
                >
                  Group #{g.id}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Group members</h2>
          {!selectedGroupId ? (
            <p className="muted">Select a group to see members.</p>
          ) : (
            <>
              {isAdmin && (
                <form className="form-row" onSubmit={onAddMember}>
                  <select value={memberUserId} onChange={(e) => setMemberUserId(e.target.value)} required>
                    <option value="" disabled>
                      Select a student
                    </option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.email}) — #{s.id}
                      </option>
                    ))}
                  </select>
                  <button className="btn primary">Add member</button>
                </form>
              )}

              <div className="stack">
                {members.length === 0 ? (
                  <p className="muted">No members yet.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} className="row">
                      <span className="pill">Member #{m.id}</span>
                      <span className="muted">{m.user?.name || `User #${m.user?.id}`}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="grid two">
        <div className="card">
          <h2>Milestones</h2>
          {milestones.length === 0 ? (
            <p className="muted">No milestones yet.</p>
          ) : (
            <div className="stack">
              {milestones.map((m) => (
                <div key={m.id} className="row">
                  <span className="pill">{m.dueDate || "No date"}</span>
                  <span>{m.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Create milestone</h2>
          {!isAdmin ? (
            <p className="muted">Only admin can create milestones.</p>
          ) : (
            <form className="form-row" onSubmit={onCreateMilestone}>
              <input value={msTitle} onChange={(e) => setMsTitle(e.target.value)} placeholder="Title" required />
              <input value={msDueDate} onChange={(e) => setMsDueDate(e.target.value)} type="date" />
              <button className="btn primary">Create milestone</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

