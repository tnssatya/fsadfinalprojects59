import { useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import StatCard from "../components/StatCard.jsx";
import Section from "../components/Section.jsx";
import { getMyGroups, getNotifications, getTasksByGroup } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function StudentDashboard() {
  const [groupId, setGroupId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const ms = await getMyGroups();
        const gid = ms.data?.[0]?.group?.id || null;
        setGroupId(gid);

        const [n, t] = await Promise.all([
          getNotifications(),
          gid ? getTasksByGroup(gid) : Promise.resolve({ data: [] }),
        ]);

        setNotifications(n.data || []);
        setTasks(t.data || []);
      } catch (e) {
        setError(getErrorMessage(e, "Couldn’t load dashboard."));
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const unread = notifications.filter((x) => !x.readStatus).length;
    const todo = tasks.filter((t) => (t.status || "TODO") === "TODO").length;
    const inProg = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    return { unread, todo, inProg };
  }, [notifications, tasks]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Student Dashboard</h1>
          <p className="muted">Track tasks, milestones and submissions for your group project.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="stat-grid">
        <StatCard label="My group" value={groupId ? `#${groupId}` : "—"} helper="View members" to="/student/group" />
        <StatCard label="To do" value={stats.todo} helper="Start tasks" to="/student/tasks" />
        <StatCard label="Unread notifications" value={stats.unread} helper="See updates" to="/student/notifications" />
      </div>

      <div style={{ height: 14 }} />

      <Section title="Quick actions" subtitle="Everything you need in one place.">
        <div className="grid">
          <a className="card card-link" href="/student/project">
            <h2>Project</h2>
            <p className="muted">See your assigned project details.</p>
          </a>
          <a className="card card-link" href="/student/milestones">
            <h2>Milestones</h2>
            <p className="muted">Track checkpoints and due dates.</p>
          </a>
          <a className="card card-link" href="/student/submission">
            <h2>Submission</h2>
            <p className="muted">Submit your final work and track review status.</p>
          </a>
        </div>
      </Section>
    </div>
  );
}

