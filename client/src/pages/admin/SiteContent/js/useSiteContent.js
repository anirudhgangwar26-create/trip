import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { siteContentService } from '../../../../services/siteContentService';

const EMPTY_FORM = {
  sectionType: 'carousel',
  title: '',
  subtitle: '',
  description: '',
  imageUrl: '',
  ctaText: '',
  ctaLink: '/login',
  iconName: 'ShieldCheck',
  authorName: '',
  authorRole: '',
  order: 1,
  isActive: true,
};

export function useSiteContent() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('carousel');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const query = useQuery({
    queryKey: ['admin-site-content'],
    queryFn: async () => {
      const res = await siteContentService.listAll();
      return res.data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingItem
        ? siteContentService.update(editingItem._id, payload)
        : siteContentService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-site-content'] });
      queryClient.invalidateQueries({ queryKey: ['public-landing-content'] });
      toast.success(editingItem ? 'Content item updated' : 'Content item added');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save content item');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => siteContentService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-site-content'] });
      queryClient.invalidateQueries({ queryKey: ['public-landing-content'] });
      toast.success('Content item deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete content item');
    },
  });

  const allItems = query.data || [];
  const itemsByType = (type) => allItems.filter((item) => item.sectionType === type);

  const openCreate = (sectionType = activeTab) => {
    setEditingItem(null);
    setFormState({ ...EMPTY_FORM, sectionType });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormState({
      sectionType: item.sectionType || 'carousel',
      title: item.title || '',
      subtitle: item.subtitle || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      ctaText: item.ctaText || '',
      ctaLink: item.ctaLink || '/login',
      iconName: item.iconName || 'ShieldCheck',
      authorName: item.authorName || '',
      authorRole: item.authorRole || '',
      order: item.order ?? 1,
      isActive: item.isActive ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({
      ...formState,
      order: Number(formState.order) || 0,
    });
  };

  return {
    activeTab,
    setActiveTab,
    itemsByType,
    isLoading: query.isLoading,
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
