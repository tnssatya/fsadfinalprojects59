import { useCallback, useEffect, useState } from "react";
import "../styles/ui.css";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function CommentsBox({ title, loadComments, postComment }) {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await loadComments();
    setItems(res.data || []);
  }, [loadComments]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load comments."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const onSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setError("");
    setLoading(true);
    try {
      await postComment({ message });
      setMessage("");
      await load();
    } catch (e2) {
      setError(getErrorMessage(e2, "Couldn’t send comment."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="section-head">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="muted">Use comments to coordinate with your team and teacher.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <form className="form-row" onSubmit={onSend}>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Write a comment…" />
        <button className="btn primary" disabled={loading}>
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      <div className="stack">
        {items.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          items.map((c) => (
            <div key={c.id} className="card" style={{ background: "rgba(0,0,0,0.12)" }}>
              <div className="row">
                <span className="badge">{c.user?.name || "User"}</span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {c.createdAt || "—"}
                </span>
              </div>
              <div style={{ marginTop: 8 }}>{c.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

