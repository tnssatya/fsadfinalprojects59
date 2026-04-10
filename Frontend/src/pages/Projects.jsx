import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/layout.css";
import { createProject, getProjects } from "../services/api";
import getErrorMessage from "../utils/getErrorMessage.js";

export default function Projects() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "ADMIN";

  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const res = await getProjects();
    setItems(res.data);
  };

  useEffect(() => {
    load().catch((e) => setError(getErrorMessage(e, "Couldn’t load projects.")));
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await createProject({
        title,
        description,
        deadline: deadline ? deadline : null,
      });
      setTitle("");
      setDescription("");
      setDeadline("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn’t create project."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="muted">Open a project to manage groups, tasks, milestones, and submissions.</p>
        </div>
      </div>

      {isAdmin && (
        <div className="card">
          <h2>Create project</h2>
          <form className="form-row" onSubmit={onCreate}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
            <input value={deadline} onChange={(e) => setDeadline(e.target.value)} type="date" />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={3}
            />
            {error && <div className="alert">{error}</div>}
            <button className="btn primary" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </button>
          </form>
        </div>
      )}

      <div className="grid">
        {items.map((p) => (
          <Link key={p.id} className="card card-link" to={`/project/${p.id}`}>
            <h2>{p.title}</h2>
            <p className="muted line-clamp">{p.description || "No description"}</p>
            <div className="meta">
              <span className="pill">Deadline: {p.deadline || "—"}</span>
              <span className="pill">{p.id ? `#${p.id}` : ""}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

