export default function StatCard({ label, value, trend, trendType = 'up', icon: Icon }) {
  return (
    <div className="card card-hover stat-card">
      <div className="stat-top">
        <div className="stat-label">{label}</div>
        {Icon && (
          <div className={`stat-icon ${trendType === 'warn' ? 'stat-icon-warn' : ''}`}>
            <Icon />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {trend && (
        <span className={`stat-trend ${trendType === 'warn' ? 'trend-warn' : 'trend-up'}`}>
          {trend}
        </span>
      )}
    </div>
  );
}
