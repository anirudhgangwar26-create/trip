import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { classService } from '../../../../services/classService';
import { departmentService } from '../../../../services/departmentService';
import { subjectService } from '../../../../services/subjectService';
import { teacherService } from '../../../../services/teacherService';
import { yearService } from '../../../../services/yearService';

const EMPTY_SUBJECT = {
  subjectName: '',
  subjectCode: '',
  description: '',
  departmentId: '',
  yearId: '',
  teacherIds: [],
  classIds: [],
};

export function useSubjects() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(EMPTY_SUBJECT);

  const subjectsQuery = useQuery({
    queryKey: ['sa-subjects', page, limit, debouncedSearch, departmentFilter],
    queryFn: () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (departmentFilter) params.departmentId = departmentFilter;
      return subjectService.list(params);
    },
  });

  const depsQuery = useQuery({
    queryKey: ['sa-departments'],
    queryFn: async () => (await departmentService.list()).data || [],
  });
  const yearsQuery = useQuery({
    queryKey: ['sa-years'],
    queryFn: async () => (await yearService.list()).data || [],
  });
  const teachersQuery = useQuery({
    queryKey: ['sa-teachers-options'],
    queryFn: async () => (await teacherService.list({ limit: 200 })).data || [],
  });
  const classesQuery = useQuery({
    queryKey: ['sa-classes'],
    queryFn: async () => (await classService.list({ limit: 200 })).data || [],
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingSubject
        ? subjectService.update(editingSubject._id, payload)
        : subjectService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sa-subjects'] });
      toast.success(editingSubject ? 'Subject updated' : 'Subject created');
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save subject');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => subjectService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sa-subjects'] });
      toast.success('Subject deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Cannot delete subject');
    },
  });

  const openCreate = () => {
    setEditingSubject(null);
    setFormState(EMPTY_SUBJECT);
    setModalOpen(true);
  };

  const openEdit = (subj) => {
    setEditingSubject(subj);
    setFormState({
      subjectName: subj.subjectName || '',
      subjectCode: subj.subjectCode || '',
      description: subj.description || '',
      departmentId: subj.departmentId?._id || subj.departmentId || '',
      yearId: subj.yearId?._id || subj.yearId || '',
      teacherIds: (subj.teacherIds || []).map((t) => t._id || t),
      classIds: (subj.classIds || []).map((c) => c._id || c),
    });
    setModalOpen(true);
  };

  const toggleArrayField = (field, id) => {
    setFormState((prev) => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter((x) => x !== id)
        : [...prev[field], id],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({
      ...formState,
      departmentId: formState.departmentId || null,
      yearId: formState.yearId || null,
    });
  };

  return {
    subjects: subjectsQuery.data?.data || [],
    meta: subjectsQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoading: subjectsQuery.isLoading,
    departments: depsQuery.data || [],
    years: yearsQuery.data || [],
    teachers: teachersQuery.data || [],
    classes: classesQuery.data || [],
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    departmentFilter,
    setDepartmentFilter: (e) => {
      setDepartmentFilter(e.target.value);
      resetPage();
    },
    setPage,
    modalOpen,
    setModalOpen,
    editingSubject,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleArrayField,
    handleSubmit,
    isSaving: saveMutation.isPending,
    deleteTarget,
    setDeleteTarget,
    confirmDelete: () => deleteTarget && deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
  };
}
