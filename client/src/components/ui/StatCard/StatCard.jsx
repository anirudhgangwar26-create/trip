import './StatCard.css';

export default function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && (
          <span className="stat-card__icon">
            <Icon size={20} />
          </span>
        )}
      </div>
      <div className="stat-card__value">{value}</div>
      {hint && <p className="stat-card__hint">{hint}</p>}
    </article>
  );
}
