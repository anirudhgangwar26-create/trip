import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import Card from '../../ui/Card/Card';
import './PieChartCard.css';

const CHART_COLORS = ['#0E7C86', '#F26B4E', '#3BB2C1', '#94A3B8'];

export default function PieChartCard({
  title,
  subtitle,
  data = [],
  nameKey = 'name',
  valueKey = 'value',
}) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div className="pie-chart-card__canvas">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey={valueKey}
              nameKey={nameKey}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={3}
            >
              {data.map((entry, index) => (
                <Cell key={entry[nameKey] || index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
