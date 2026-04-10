import { useEffect, useMemo, useState } from "react";
import "../styles/layout.css";
import "../styles/ui.css";
import StatCard from "../components/StatCard.jsx";
import Section from "../components/Section.jsx";
import { getNotifications, getProjects } from "../services/api.js";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function AdminDashboard() {
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [p, n] = await Promise.all([getProjects(), getNotifications()]);
        setProjects(p.data || []);
        setNotifications(n.data || []);
      } catch (e) {
        setError(getErrorMessage(e, "Couldn’t load dashboard."));
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const active = projects.filter((p) => (p.status || "ACTIVE") === "ACTIVE").length;
    return { total: projects.length, active, unread: notifications.filter((x) => !x.readStatus).length };
  }, [projects, notifications]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Assign projects, manage groups, and monitor progress.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="stat-grid">
        <StatCard label="Projects" value={stats.total} helper="Create & manage projects" to="/admin/projects" />
        <StatCard label="Active projects" value={stats.active} helper="Track ongoing work" to="/admin/projects" />
        <StatCard label="Unread notifications" value={stats.unread} helper="Review updates" to="/admin/notifications" />
      </div>

      <div style={{ height: 14 }} />

      <Section
        title="Quick actions"
        subtitle="Jump directly into the most common admin workflows."
        actions={
          <div className="toolbar">
            <a className="btn primary" href="/admin/projects/new">
              New Project
            </a>
            <a className="btn" href="/admin/groups">
              Manage Groups
            </a>
            <a className="btn" href="/admin/tasks">
              Assign Tasks
            </a>
          </div>
        }
      >
        <div className="grid">
          <a className="card card-link" href="/admin/milestones">
            <h2>Milestones</h2>
            <p className="muted">Create milestones, update status, and keep deadlines visible.</p>
          </a>
          <a className="card card-link" href="/admin/submissions">
            <h2>Submissions</h2>
            <p className="muted">Review group work, add remarks, and approve/reject.</p>
          </a>
          <a className="card card-link" href="/admin/notifications">
            <h2>Notifications</h2>
            <p className="muted">See all updates and mark items as read.</p>
          </a>
        </div>
      </Section>
    </div>
  );
}

