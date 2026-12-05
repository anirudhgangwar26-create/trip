import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { announcementService } from '../../../../services/announcementService';
import { notificationService } from '../../../../services/notificationService';
import { extractApiError } from '../../../../utils/apiError';

export function useNotifications() {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [announcements, setAnnouncements] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [notifRes, annRes] = await Promise.all([
        notificationService.list({
          page,
          limit: 12,
          unreadOnly: unreadOnly ? 'true' : undefined,
        }),
        announcementService.list({ limit: 20 }),
      ]);

      const notifData = notifRes.data || {};
      setNotifications(notifData.items || []);
      setUnreadCount(notifData.unreadCount || 0);
      setMeta(notifRes.meta || { page: 1, totalPages: 1, total: 0 });
      setAnnouncements(annRes.data || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load notifications.'));
    } finally {
      setIsLoading(false);
    }
  }, [page, unreadOnly, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markRead = async (id) => {
    try {
      setIsUpdating(true);
      await notificationService.markRead(id);
      await loadData();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to mark notification as read.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const markAllRead = async () => {
    try {
      setIsUpdating(true);
      await notificationService.markAllRead();
      toast.success('All notifications marked as read.');
      await loadData();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to mark all notifications as read.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleUnreadFilter = () => {
    setPage(1);
    setUnreadOnly((prev) => !prev);
  };

  return {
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
  };
}
