import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { faqService } from '../../../../services/faqService';

const EMPTY_FAQ = {
  question: '',
  answer: '',
  order: 1,
  isActive: true,
};

export function useFaqs() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FAQ);

  const query = useQuery({
    queryKey: ['admin-faqs'],
    queryFn: async () => {
      const res = await faqService.listAll();
      return res.data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingFaq ? faqService.update(editingFaq._id, payload) : faqService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      queryClient.invalidateQueries({ queryKey: ['public-landing-content'] });
      toast.success(editingFaq ? 'FAQ updated' : 'FAQ created');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save FAQ');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => faqService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      queryClient.invalidateQueries({ queryKey: ['public-landing-content'] });
      toast.success('FAQ deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete FAQ');
    },
  });

  const openCreate = () => {
    setEditingFaq(null);
    setFormState({ ...EMPTY_FAQ, order: (query.data?.length || 0) + 1 });
    setModalOpen(true);
  };

  const openEdit = (faq) => {
    setEditingFaq(faq);
    setFormState({
      question: faq.question || '',
      answer: faq.answer || '',
      order: faq.order ?? 1,
      isActive: faq.isActive ?? true,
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
    faqs: query.data || [],
    isLoading: query.isLoading,
    modalOpen,
    setModalOpen,
    editingFaq,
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
