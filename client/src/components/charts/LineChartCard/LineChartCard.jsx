import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Card from '../../ui/Card/Card';
import './LineChartCard.css';

export default function LineChartCard({
  title,
  subtitle,
  data = [],
  xKey,
  lineKey,
  lineLabel = 'Score',
  stroke = '#F26B4E',
}) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div className="line-chart-card__canvas">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey={xKey} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={lineKey}
              name={lineLabel}
              stroke={stroke}
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
