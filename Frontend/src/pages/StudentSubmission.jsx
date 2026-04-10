import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import CommentsBox from "../components/CommentsBox.jsx";
import getErrorMessage from "../utils/getErrorMessage.js";
import {
  addSubmissionComment,
  createSubmission,
  getMyGroups,
  getSubmissionComments,
  getSubmissionsByGroup,
} from "../services/api.js";

export default function StudentSubmission() {
  const [memberships, setMemberships] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const [fileUrl, setFileUrl] = useState("");
  const [remarks, setRemarks] = useState("");
  const [selected, setSelected] = useState(null);

  const groupId = useMemo(() => memberships[0]?.group?.id || "", [memberships]);

  const load = useCallback(async () => {
    const ms = await getMyGroups();
    const list = ms.data || [];
    setMemberships(list);
    const gid = list[0]?.group?.id;
    if (gid) {
      const res = await getSubmissionsByGroup(gid);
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
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load submissions."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!groupId) return;
    setError("");
    try {
      await createSubmission({ fileUrl, remarks, groupId: Number(groupId) });
      setFileUrl("");
      setRemarks("");
      await load();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t submit. Please try again."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Submission</h1>
          <p className="muted">Submit your group work and track review status.</p>
        </div>
        <div className="page-actions">{groupId ? <span className="badge">Group #{groupId}</span> : null}</div>
      </div>

      {error && <div className="alert">{error}</div>}

      {!groupId ? (
        <Section title="No group assigned" subtitle="Ask your teacher to add you to a group.">
          <p className="muted">Once assigned, you can submit work here.</p>
        </Section>
      ) : (
        <>
          <div className="split">
            <Section title="Submit work" subtitle="Paste a link to your final work (Drive/GitHub/ZIP).">
              <form className="form-row" onSubmit={onSubmit}>
                <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="File URL" required />
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Remarks for teacher (optional)"
                  rows={4}
                />
                <button className="btn primary">Submit</button>
              </form>
            </Section>

            <Section title="Recent submissions" subtitle="Select a submission to view comments.">
              {items.length === 0 ? (
                <p className="muted">No submissions yet.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th style={{ width: 120 }}>Open</th>
                      <th style={{ width: 120 }}>Comments</th>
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
                          <button className="btn" type="button" onClick={() => setSelected(s)}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Section>
          </div>

          <div style={{ height: 14 }} />

          <Section title="Submission comments" subtitle={selected ? `Submission #${selected.id}` : "Select a submission"}>
            {!selected ? (
              <p className="muted">Select a submission to view/add comments.</p>
            ) : (
              <CommentsBox
                title={`Submission #${selected.id}`}
                loadComments={() => getSubmissionComments(selected.id)}
                postComment={(data) => addSubmissionComment(selected.id, data)}
              />
            )}
          </Section>
        </>
      )}
    </div>
  );
}

