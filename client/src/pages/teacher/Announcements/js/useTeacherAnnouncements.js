import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../../../../hooks/useAuth';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { announcementService } from '../../../../services/announcementService';
import { classService } from '../../../../services/classService';
import { toDateTimeLocalValue } from '../../../../utils/formatDate';

const EMPTY_FORM = {
  title: '',
  content: '',
  priority: 'medium',
  classIds: [],
  publishAt: '',
  expiresAt: '',
  isActive: true,
};

export function useTeacherAnnouncements() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage } = usePagination(1, 10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const query = useQuery({
    queryKey: ['teacher-announcements', page, limit],
    queryFn: () => announcementService.list({ page, limit }),
  });

  const classesQuery = useQuery({
    queryKey: ['teacher-classes'],
    queryFn: async () => (await classService.list({ limit: 100 })).data || [],
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingItem
        ? announcementService.update(editingItem._id, payload)
        : announcementService.create({ ...payload, scope: 'class' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-announcements'] });
      toast.success(editingItem ? 'Announcement updated' : 'Class announcement published');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save announcement');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => announcementService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-announcements'] });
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
      classIds: (item.classIds || []).map((c) => c._id || c),
      publishAt: toDateTimeLocalValue(item.publishAt),
      expiresAt: toDateTimeLocalValue(item.expiresAt),
      isActive: item.isActive ?? true,
    });
    setModalOpen(true);
  };

  const toggleClassId = (id) => {
    setFormState((prev) => ({
      ...prev,
      classIds: prev.classIds.includes(id)
        ? prev.classIds.filter((x) => x !== id)
        : [...prev.classIds, id],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formState.classIds.length === 0) {
      toast.error('Select at least one target class.');
      return;
    }
    const payload = {
      title: formState.title,
      content: formState.content,
      priority: formState.priority,
      classIds: formState.classIds,
      isActive: formState.isActive,
    };
    if (formState.publishAt) payload.publishAt = new Date(formState.publishAt).toISOString();
    payload.expiresAt = formState.expiresAt ? new Date(formState.expiresAt).toISOString() : null;
    saveMutation.mutate(payload);
  };

  return {
    currentUserId: user?._id,
    announcements: query.data?.data || [],
    meta: query.data?.meta || { page: 1, totalPages: 1 },
    isLoading: query.isLoading,
    classes: classesQuery.data || [],
    setPage,
    modalOpen,
    setModalOpen,
    editingItem,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleClassId,
    handleSubmit,
    isSaving: saveMutation.isPending,
    deleteTarget,
    setDeleteTarget,
    confirmDelete: () => deleteTarget && deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
  };
}
