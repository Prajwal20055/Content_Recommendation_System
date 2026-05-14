// ============================================
// ProgressChart – Dashboard Component
// ============================================
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--color-bg-secondary)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      fontSize: '0.8rem',
    }}>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 700 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const EmptyMessage = ({ text }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '220px', color: 'var(--color-text-muted)', fontSize: '0.9rem',
  }}>
    {text}
  </div>
);

const ProgressChart = ({ data, type = 'area' }) => {

  if (type === 'radar') {
    if (!data || data.length === 0) return <EmptyMessage text="Take quizzes to see your subject mastery here!" />;

    return (
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data}>
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#6c63ff"
            fill="#6c63ff"
            fillOpacity={0.25}
          />
          <Tooltip contentStyle={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px', fontSize: '0.8rem',
          }} />
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  // Area chart – show weekly quiz activity
  if (!data || data.length === 0) {
    return <EmptyMessage text="Complete quizzes to see your weekly activity here!" />;
  }

  // Check if all values are 0 (no activity)
  const hasActivity = data.some(d => d.quizzes > 0 || d.avgScore > 0);
  if (!hasActivity) {
    return <EmptyMessage text="Complete quizzes to see your weekly activity here!" />;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gradQuiz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#6c63ff" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradScore" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#00d4aa" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: '0.8rem', paddingTop: '12px' }}
          formatter={(value) => <span style={{ color: 'var(--color-text-secondary)' }}>{value}</span>}
        />
        <Area type="monotone" dataKey="quizzes"  name="Quizzes Taken" stroke="#6c63ff" fill="url(#gradQuiz)"  strokeWidth={2.5} dot={{ r: 4 }} />
        <Area type="monotone" dataKey="avgScore" name="Avg Score"     stroke="#00d4aa" fill="url(#gradScore)" strokeWidth={2.5} dot={{ r: 4 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default ProgressChart;
