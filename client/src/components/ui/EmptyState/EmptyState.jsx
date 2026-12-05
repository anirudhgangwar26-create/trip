import { Inbox } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your filters or create a new item to get started.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon-wrap">
        <Icon size={28} />
      </div>
      <h4 className="empty-state__title">{title}</h4>
      <p className="empty-state__desc">{description}</p>
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
