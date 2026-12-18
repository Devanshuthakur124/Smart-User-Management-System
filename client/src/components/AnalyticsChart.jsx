export default function AnalyticsChart({ data = [] }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="card card-hover">
      <div className="card-header">
        <div>
          <h3 className="card-title">User Analytics</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {total} total registrations in the last 7 days
          </span>
        </div>
        <span className="badge badge-accent">7D Trend</span>
      </div>

      {data.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          No analytics data available yet.
        </p>
      ) : (
        <div className="chart-bars" role="img" aria-label="User activity chart">
          {data.map((item) => {
            const pct = item.value === 0 ? 6 : Math.max(14, Math.round((item.value / maxVal) * 100));
            return (
              <div className="chart-col" key={item.label}>
                <span className="chart-count">{item.value}</span>
                <div className="chart-bar-wrap" title={`${item.label}: ${item.value}`}>
                  <div
                    className={`chart-bar ${item.value === 0 ? 'chart-bar-empty' : ''}`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="chart-label">{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
