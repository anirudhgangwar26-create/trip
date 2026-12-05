import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Card from '../../ui/Card/Card';
import './BarChartCard.css';

export default function BarChartCard({
  title,
  subtitle,
  data = [],
  xKey,
  barKey,
  barLabel = 'Value',
  fill = '#0E7C86',
}) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div className="chart-card__canvas">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey={xKey} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey={barKey} name={barLabel} fill={fill} radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
