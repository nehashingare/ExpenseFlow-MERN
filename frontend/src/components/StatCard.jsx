export default function StatCard({ label, value, icon: Icon, tone, note }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon ${tone}`}>
          <Icon size={18} />
        </div>
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-note">{note}</div>
    </article>
  );
}
