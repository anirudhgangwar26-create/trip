import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { announcementService } from '../../../../services/announcementService';
import { toDateTimeLocalValue } from '../../../../utils/formatDate';

const EMPTY_FORM = {
  title: '',
  content: '',
  priority: 'medium',
  publishAt: '',
  expiresAt: '',
  isActive: true,
};

export function useAdminAnnouncements() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage } = usePagination(1, 10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const query = useQuery({
    queryKey: ['admin-announcements', page, limit],
    queryFn: () => announcementService.list({ page, limit, scope: 'platform' }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingItem
        ? announcementService.update(editingItem._id, payload)
        : announcementService.create({ ...payload, scope: 'platform' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
      toast.success(editingItem ? 'Announcement updated' : 'Platform announcement published');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save announcement');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => announcementService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
      toast.success('Announcement deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete announcement');
    },
  });

  const openCreate = () => {
    setEditingItem(null);
    setFormState({ ...EMPTY_FORM, publishAt: toDateTimeLocalValue(new Date()) });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormState({
      title: item.title || '',
      content: item.content || '',
      priority: item.priority || 'medium',
      publishAt: toDateTimeLocalValue(item.publishAt),
      expiresAt: toDateTimeLocalValue(item.expiresAt),
      isActive: item.isActive ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: formState.title,
      content: formState.content,
      priority: formState.priority,
      isActive: formState.isActive,
    };
    if (formState.publishAt) payload.publishAt = new Date(formState.publishAt).toISOString();
    payload.expiresAt = formState.expiresAt ? new Date(formState.expiresAt).toISOString() : null;
    saveMutation.mutate(payload);
  };

  return {
    announcements: query.data?.data || [],
    meta: query.data?.meta || { page: 1, totalPages: 1 },
    isLoading: query.isLoading,
    setPage,
    modalOpen,
    setModalOpen,
    editingItem,
    formState,
    setFormState,
    openCreate,
    openEdit,
    handleSubmit,
    isSaving: saveMutation.isPending,
    deleteTarget,
    setDeleteTarget,
    confirmDelete: () => deleteTarget && deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
  };
}
