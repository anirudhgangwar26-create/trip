import EmptyState from '../EmptyState/EmptyState';
import Skeleton from '../Skeleton/Skeleton';
import './Table.css';

export default function Table({
  columns = [],
  data = [],
  keyField = '_id',
  isLoading = false,
  emptyTitle,
  emptyDescription,
}) {
  if (isLoading) {
    return <Skeleton variant="table" count={5} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={row[keyField] || rowIndex}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row, rowIndex) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
