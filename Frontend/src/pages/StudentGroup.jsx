import { useCallback, useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import Section from "../components/Section.jsx";
import { getGroupMembers, getMyGroups } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function StudentGroup() {
  const [memberships, setMemberships] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");

  const groupId = useMemo(() => memberships[0]?.group?.id || "", [memberships]);

  const load = useCallback(async () => {
    const ms = await getMyGroups();
    const list = ms.data || [];
    setMemberships(list);

    const gid = list[0]?.group?.id;
    if (gid) {
      const res = await getGroupMembers(gid);
      setMembers(res.data || []);
    } else {
      setMembers([]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Couldn’t load group."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const group = memberships[0]?.group || null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Group</h1>
          <p className="muted">See your group members and coordinate work.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <Section title="Group" subtitle={group ? `Group #${groupId}` : "No group assigned"}>
        {!group ? (
          <p className="muted">No group assigned yet.</p>
        ) : (
          <>
            <div style={{ fontWeight: 800 }}>{group.name || `Group #${group.id}`}</div>
            <div className="muted" style={{ marginTop: 8 }}>
              Project: {group.project?.title || `#${group.project?.id || "—"}`}
            </div>
          </>
        )}
      </Section>

      <div style={{ height: 14 }} />

      <Section title="Members" subtitle="These are the students in your group.">
        {members.length === 0 ? (
          <p className="muted">No members found.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>ID</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.user?.name || "—"}</td>
                  <td className="muted">{m.user?.email || "—"}</td>
                  <td className="muted">#{m.user?.id || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>
    </div>
  );
}

