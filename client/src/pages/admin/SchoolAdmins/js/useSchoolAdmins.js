import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { schoolAdminService } from '../../../../services/schoolAdminService';
import { schoolService } from '../../../../services/schoolService';

const createAdminSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  schoolId: z.string().min(1, 'Please select a school'),
  employeeId: z.string().trim().max(50).optional().default(''),
  department: z.string().trim().max(100).optional().default('Administration'),
  temporaryPassword: z
    .string()
    .trim()
    .refine((v) => v === '' || v.length >= 6, 'Temporary password must be at least 6 characters')
    .optional()
    .default(''),
});

export function useSchoolAdmins() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [credentialInfo, setCredentialInfo] = useState(null);

  const form = useForm({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      name: '',
      email: '',
      schoolId: '',
      employeeId: '',
      department: 'Administration',
      temporaryPassword: '',
    },
  });

  const [editValues, setEditValues] = useState({
    name: '',
    employeeId: '',
    department: '',
    isActive: true,
  });

  const schoolsQuery = useQuery({
    queryKey: ['admin-schools-options'],
    queryFn: async () => {
      const res = await schoolService.list({ limit: 100 });
      return res.data || [];
    },
  });

  const adminsQuery = useQuery({
    queryKey: ['admin-school-admins', page, limit, debouncedSearch, schoolFilter],
    queryFn: async () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (schoolFilter) params.schoolId = schoolFilter;
      return schoolAdminService.list(params);
    },
  });

  const createMutation = useMutation({
    mutationFn: (values) => {
      const payload = {
        name: values.name,
        email: values.email,
        schoolId: values.schoolId,
        employeeId: values.employeeId || null,
        department: values.department || 'Administration',
      };
      if (values.temporaryPassword) {
        payload.temporaryPassword = values.temporaryPassword;
      }
      return schoolAdminService.create(payload);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-school-admins'] });
      setCreateOpen(false);
      form.reset();
      setCredentialInfo({
        email: res.data?.user?.email,
        temporaryPassword: res.data?.temporaryPassword,
      });
      toast.success('School admin provisioned successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create school admin');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => schoolAdminService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-school-admins'] });
      setEditTarget(null);
      toast.success('School admin updated');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update school admin');
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id) => schoolAdminService.resetPassword(id, {}),
    onSuccess: (res) => {
      setResetTarget(null);
      setCredentialInfo({
        email: res.data?.email,
        temporaryPassword: res.data?.temporaryPassword,
      });
      toast.success('Temporary password regenerated');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    },
  });

  const openEditModal = (admin) => {
    setEditTarget(admin);
    setEditValues({
      name: admin.name || '',
      employeeId: admin.employeeId || '',
      department: admin.department || 'Administration',
      isActive: Boolean(admin.isActive),
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editTarget) return;
    updateMutation.mutate({
      id: editTarget._id,
      payload: editValues,
    });
  };

  const copyCredentials = async () => {
    if (!credentialInfo) return;
    const text = `Email: ${credentialInfo.email}\nTemporary Password: ${credentialInfo.temporaryPassword}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Credentials copied to clipboard');
    } catch {
      toast.info('Select and copy the temporary password shown above.');
    }
  };

  return {
    admins: adminsQuery.data?.data || [],
    meta: adminsQuery.data?.meta || { page: 1, totalPages: 1, total: 0 },
    isLoading: adminsQuery.isLoading,
    schools: schoolsQuery.data || [],
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    schoolFilter,
    setSchoolFilter: (e) => {
      setSchoolFilter(e.target.value);
      resetPage();
    },
    setPage,
    createOpen,
    setCreateOpen,
    register: form.register,
    errors: form.formState.errors,
    onCreateSubmit: form.handleSubmit((values) => createMutation.mutate(values)),
    isCreating: createMutation.isPending,
    editTarget,
    setEditTarget,
    editValues,
    setEditValues,
    openEditModal,
    handleEditSubmit,
    isUpdating: updateMutation.isPending,
    resetTarget,
    setResetTarget,
    confirmReset: () => resetTarget && resetPasswordMutation.mutate(resetTarget._id),
    isResetting: resetPasswordMutation.isPending,
    credentialInfo,
    setCredentialInfo,
    copyCredentials,
  };
}
