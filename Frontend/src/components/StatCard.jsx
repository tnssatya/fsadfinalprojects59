import "../styles/ui.css";

export default function StatCard({ label, value, helper, to, icon }) {
  const Comp = to ? "a" : "div";
  const props = to ? { href: to } : {};
  return (
    <Comp className={`stat-card ${to ? "clickable" : ""}`} {...props}>
      <div className="stat-head">
        <div className="stat-label">{label}</div>
        {icon ? <div className="stat-icon">{icon}</div> : null}
      </div>
      <div className="stat-value">{value}</div>
      {helper ? <div className="stat-helper">{helper}</div> : null}
    </Comp>
  );
}

