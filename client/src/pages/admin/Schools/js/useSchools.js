import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { schoolService } from '../../../../services/schoolService';

const schoolSchema = z.object({
  name: z.string().trim().min(2, 'School name is required').max(150),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{2,20}$/, 'Code must be 2–20 uppercase letters/numbers/_/-'),
  city: z.string().trim().max(100).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  contactEmail: z
    .string()
    .trim()
    .email('Invalid email address')
    .optional()
    .or(z.literal(''))
    .default(''),
  contactPhone: z.string().trim().max(30).optional().default(''),
  logoUrl: z.string().trim().max(500).optional().default(''),
});

export function useSchools() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schoolSchema),
    defaultValues: {
      name: '',
      code: '',
      city: '',
      address: '',
      contactEmail: '',
      contactPhone: '',
      logoUrl: '',
    },
  });

  const schoolsQuery = useQuery({
    queryKey: ['admin-schools', page, limit, debouncedSearch, statusFilter],
    queryFn: async () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter !== '') params.isActive = statusFilter;
      return schoolService.list(params);
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values) => {
      if (editingSchool) {
        const { code: _omitCode, ...updatePayload } = values;
        return schoolService.update(editingSchool._id, updatePayload);
      }
      return schoolService.create(values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-schools'] });
      toast.success(editingSchool ? 'School updated successfully' : 'School created successfully');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save school');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => schoolService.toggleStatus(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-schools'] });
      toast.success(res.message || 'School status updated');
      setToggleTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
    },
  });

  const openCreateModal = () => {
    setEditingSchool(null);
    reset({
      name: '',
      code: '',
      city: '',
      address: '',
      contactEmail: '',
      contactPhone: '',
      logoUrl: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (school) => {
    setEditingSchool(school);
    reset({
      name: school.name || '',
      code: school.code || '',
      city: school.city || '',
      address: school.address || '',
      contactEmail: school.contactEmail || '',
      contactPhone: school.contactPhone || '',
      logoUrl: school.logoUrl || '',
    });
    setModalOpen(true);
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    resetPage();
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    resetPage();
  };

  return {
    schools: schoolsQuery.data?.data || [],
    meta: schoolsQuery.data?.meta || { page: 1, totalPages: 1, total: 0 },
    isLoading: schoolsQuery.isLoading,
    search,
    handleSearchChange,
    statusFilter,
    handleStatusFilterChange,
    page,
    setPage,
    modalOpen,
    setModalOpen,
    editingSchool,
    openCreateModal,
    openEditModal,
    register,
    errors,
    onSubmit: handleSubmit((values) => saveMutation.mutate(values)),
    isSaving: saveMutation.isPending,
    toggleTarget,
    setToggleTarget,
    confirmToggle: () => toggleTarget && toggleMutation.mutate(toggleTarget._id),
    isToggling: toggleMutation.isPending,
  };
}
