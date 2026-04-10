import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";
import {
  getGroupsByProject,
  getProjects,
  getSubmissionsByGroup,
  reviewSubmission,
} from "../services/api.js";

export default function AdminSubmissions() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const [reviewStatus, setReviewStatus] = useState("UNDER_REVIEW");
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);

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
      setItems([]);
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

  const loadSubmissions = useCallback(async () => {
    if (!groupId) {
      setItems([]);
      return;
    }
    const res = await getSubmissionsByGroup(groupId);
    setItems(res.data || []);
  }, [groupId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadSubmissions();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load submissions."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadSubmissions]);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((s) => (s.status || "SUBMITTED") === "SUBMITTED").length;
    return { total, pending };
  }, [items]);

  const openReview = (s) => {
    setSelectedSubmission(s);
    setReviewStatus(s.status || "UNDER_REVIEW");
    setReviewRemarks(s.remarks || "");
  };

  const onReview = async (e) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    setError("");
    try {
      await reviewSubmission(selectedSubmission.id, { status: reviewStatus, remarks: reviewRemarks });
      setSelectedSubmission(null);
      await loadSubmissions();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t save review."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Submissions</h1>
          <p className="muted">Review group work and provide feedback.</p>
        </div>
        <div className="page-actions">
          <span className="badge">Total: {stats.total}</span>
          <span className="badge">New: {stats.pending}</span>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section
        title="Scope"
        subtitle="Select project and group to view submissions."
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
      />

      <div style={{ height: 14 }} />

      <div className="split">
        <Section title="Submissions list" subtitle="Open a submission to review.">
          {items.length === 0 ? (
            <p className="muted">No submissions yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th style={{ width: 220 }}>Link</th>
                  <th style={{ width: 130 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td>#{s.id}</td>
                    <td>
                      <span className="badge">{s.status || "SUBMITTED"}</span>
                    </td>
                    <td className="muted">{s.submittedAt || "—"}</td>
                    <td>
                      <a className="btn" href={s.fileUrl} target="_blank" rel="noreferrer">
                        Open
                      </a>
                    </td>
                    <td>
                      <button className="btn" type="button" onClick={() => openReview(s)}>
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Review" subtitle={selectedSubmission ? `Submission #${selectedSubmission.id}` : "Pick a submission"}>
          {!selectedSubmission ? (
            <p className="muted">Select a submission to review.</p>
          ) : (
            <form className="form-row" onSubmit={onReview}>
              <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
                <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
              <textarea
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                placeholder="Remarks"
                rows={6}
              />
              <div className="toolbar">
                <button className="btn primary">Save review</button>
                <button className="btn" type="button" onClick={() => setSelectedSubmission(null)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Section>
      </div>
    </div>
  );
}

