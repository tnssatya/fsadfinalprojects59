import { Link } from "react-router-dom";
import "../styles/layout.css";

export default function Unauthorized() {
  return (
    <div className="page">
      <div className="card">
        <h1>Unauthorized</h1>
        <p className="muted">You don’t have access to this page.</p>
        <div className="row">
          <Link className="btn primary" to="/login">
            Go to login
          </Link>
        </div>
      </div>
    </div>
  );
}

