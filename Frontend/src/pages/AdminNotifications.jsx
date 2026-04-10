import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { getNotifications, markNotificationRead } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await getNotifications();
    setItems(res.data || []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load notifications."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const unread = useMemo(() => items.filter((n) => !n.readStatus).length, [items]);

  const onRead = async (id) => {
    setError("");
    try {
      await markNotificationRead(id);
      await load();
    } catch (e) {
      setError(getErrorMessage(e, "Couldn’t mark as read."));
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p className="muted">Updates from assignments and submissions.</p>
        </div>
        <div className="page-actions">
          <span className="badge">Unread: {unread}</span>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section title="Inbox" subtitle="Mark items read once you’ve reviewed them.">
        {items.length === 0 ? (
          <p className="muted">No notifications.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Message</th>
                <th>Created</th>
                <th>Status</th>
                <th style={{ width: 140 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((n) => (
                <tr key={n.id}>
                  <td>{n.message}</td>
                  <td className="muted">{n.createdAt || "—"}</td>
                  <td>
                    <span className="badge">{n.readStatus ? "READ" : "UNREAD"}</span>
                  </td>
                  <td>
                    <button className="btn" type="button" disabled={n.readStatus} onClick={() => onRead(n.id)}>
                      Mark read
                    </button>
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

