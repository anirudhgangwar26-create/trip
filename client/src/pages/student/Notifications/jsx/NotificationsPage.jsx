import { Bell, CheckCheck, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import Tabs from '../../../../components/ui/Tabs/Tabs';
import { formatDateTime } from '../../../../utils/formatDate';
import { useNotifications } from '../js/useNotifications';
import '../css/NotificationsPage.css';

const PRIORITY_VARIANT = {
  high: 'danger',
  medium: 'warning',
  low: 'info',
};

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    announcements,
    meta,
    page,
    setPage,
    unreadOnly,
    toggleUnreadFilter,
    isLoading,
    isUpdating,
    markRead,
    markAllRead,
  } = useNotifications();

  const tabItems = [
    {
      value: 'notifications',
      label: `Notifications (${unreadCount} unread)`,
      content: (
        <Card
          title="Personal Alerts"
          subtitle="Quiz schedules, result updates, and reminders"
          actions={
            <div className="snotif-actions">
              <Button variant="outline" size="sm" onClick={toggleUnreadFilter}>
                {unreadOnly ? 'Show All' : 'Unread Only'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={markAllRead}
                disabled={unreadCount === 0 || isUpdating}
              >
                <CheckCheck size={14} />
                Mark All Read
              </Button>
            </div>
          }
        >
          {isLoading ? (
            <Skeleton variant="card" count={3} />
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
              description="You are all caught up with quizzes, results, and announcements."
            />
          ) : (
            <>
              <div className="snotif-list">
                {notifications.map((item) => (
                  <article
                    key={item._id}
                    className={`snotif-item ${item.isRead ? '' : 'snotif-item--unread'}`}
                  >
                    <div className="snotif-item__main">
                      <div className="snotif-item__badges">
                        <Badge variant={item.isRead ? 'neutral' : 'info'}>{item.type}</Badge>
                        {!item.isRead && <Badge variant="warning">Unread</Badge>}
                      </div>
                      <h4>{item.title}</h4>
                      <p>{item.message}</p>
                      <span className="snotif-sub">{formatDateTime(item.createdAt)}</span>
                    </div>

                    <div className="snotif-item__controls">
                      {item.relatedQuizId?._id && (
                        <Link to="/student/quizzes">
                          <Button variant="outline" size="sm">
                            Open Quizzes
                          </Button>
                        </Link>
                      )}
                      {!item.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markRead(item._id)}
                          disabled={isUpdating}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              <Pagination
                page={meta.page || page}
                totalPages={meta.totalPages || 1}
                total={meta.total || 0}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      ),
    },
    {
      value: 'announcements',
      label: `Announcements (${announcements.length})`,
      content: (
        <Card title="Published Announcements" subtitle="Notices from your teachers, school, and platform">
          {isLoading ? (
            <Skeleton variant="card" count={3} />
          ) : announcements.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No active announcements"
              description="Important notices for your class or school will appear here."
            />
          ) : (
            <div className="snotif-list">
              {announcements.map((ann) => (
                <article key={ann._id} className="snotif-item">
                  <div className="snotif-item__main">
                    <div className="snotif-item__badges">
                      <Badge variant={PRIORITY_VARIANT[ann.priority] || 'info'}>
                        {ann.priority}
                      </Badge>
                      <Badge variant="neutral">{ann.scope}</Badge>
                    </div>
                    <h4>{ann.title}</h4>
                    <p>{ann.content}</p>
                    <span className="snotif-sub">
                      By {ann.createdBy?.name || 'Administration'} · {formatDateTime(ann.publishAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      ),
    },
  ];

  return (
    <div className="snotif-page">
      <div className="page-header">
        <div>
          <h1>Notifications & Notices</h1>
          <p>Track quiz invitations, evaluation alerts, and school-wide announcements.</p>
        </div>
      </div>

      <Tabs items={tabItems} defaultValue="notifications" />
    </div>
  );
}
