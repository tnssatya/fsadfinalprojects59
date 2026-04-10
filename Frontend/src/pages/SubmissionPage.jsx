import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/layout.css";
import { createSubmission, getSubmissionsByGroup } from "../services/api";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function SubmissionPage() {
  const { groupId } = useParams();
  const [fileUrl, setFileUrl] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await getSubmissionsByGroup(groupId);
    setItems(res.data);
  }, [groupId]);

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
    setError("");
    setLoading(true);
    try {
      await createSubmission({ fileUrl, groupId: Number(groupId) });
      setFileUrl("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t submit. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Submissions</h1>
          <p className="muted">Group #{groupId}</p>
        </div>
      </div>

      <div className="card">
        <h2>Submit work</h2>
        <form className="form-row" onSubmit={onSubmit}>
          <input
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="Paste a file URL (Drive/GitHub/ZIP link)"
            required
          />
          {error && <div className="alert">{error}</div>}
          <button className="btn primary" disabled={loading}>
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>

      <div className="grid">
        {items.map((s) => (
          <div key={s.id} className="card">
            <h2>Submission #{s.id}</h2>
            <p className="muted break">{s.fileUrl}</p>
            <a className="btn" href={s.fileUrl} target="_blank" rel="noreferrer">
              Open link
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

