import "../styles/ui.css";

export default function Section({ title, subtitle, actions, children }) {
  return (
    <div className="section">
      <div className="section-head">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle ? <p className="muted">{subtitle}</p> : null}
        </div>
        {actions ? <div className="section-actions">{actions}</div> : null}
      </div>
      <div className="section-body">{children}</div>
    </div>
  );
}

