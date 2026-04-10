import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/navbar.css";
import useAuth from "../context/useAuth.js";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, clearAuth } = useAuth();

  const logout = () => {
    clearAuth();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const adminLinks = [
    { path: "/admin/dashboard", label: "Dashboard" },
    { path: "/admin/projects", label: "Projects" },
    { path: "/admin/groups", label: "Groups" },
    { path: "/admin/tasks", label: "Tasks" },
    { path: "/admin/milestones", label: "Milestones" },
    { path: "/admin/submissions", label: "Submissions" },
    { path: "/admin/notifications", label: "Notifications" },
  ];

  const studentLinks = [
    { path: "/student/dashboard", label: "Dashboard" },
    { path: "/student/project", label: "Project" },
    { path: "/student/group", label: "Group" },
    { path: "/student/tasks", label: "Tasks" },
    { path: "/student/milestones", label: "Milestones" },
    { path: "/student/submission", label: "Submission" },
    { path: "/student/notifications", label: "Notifications" },
  ];

  const links = user?.role === "ADMIN" ? adminLinks : user?.role === "STUDENT" ? studentLinks : [];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">Student PMS</div>

        {user && (
          <div className="nav-menu">
            {links.map((link) => (
              <Link key={link.path} to={link.path} className={`nav-link ${isActive(link.path) ? "active" : ""}`}>
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-user">{user.name}</span>
              <button className="btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="nav-link" to="/login">
                Login
              </Link>
              <Link className="nav-link" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

