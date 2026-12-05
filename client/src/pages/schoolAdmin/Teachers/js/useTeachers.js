import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { classService } from '../../../../services/classService';
import { subjectService } from '../../../../services/subjectService';
import { teacherService } from '../../../../services/teacherService';
import { downloadBlobAsFile } from '../../../../utils/csvDownload';

const EMPTY_TEACHER = {
  name: '',
  email: '',
  employeeId: '',
  department: '',
  classIds: [],
  subjectIds: [],
  temporaryPassword: '',
  isActive: true,
};

export function useTeachers() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formState, setFormState] = useState(EMPTY_TEACHER);

  const [resetTarget, setResetTarget] = useState(null);
  const [credentialInfo, setCredentialInfo] = useState(null);

  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importReport, setImportReport] = useState(null);

  const teachersQuery = useQuery({
    queryKey: ['sa-teachers', page, limit, debouncedSearch, statusFilter],
    queryFn: () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter !== '') params.isActive = statusFilter;
      return teacherService.list(params);
    },
  });

  const classesQuery = useQuery({
    queryKey: ['sa-classes'],
    queryFn: async () => (await classService.list({ limit: 200 })).data || [],
  });
  const subjectsQuery = useQuery({
    queryKey: ['sa-subjects-options'],
    queryFn: async () => (await subjectService.list({ limit: 200 })).data || [],
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingTeacher) {
        return teacherService.update(editingTeacher._id, {
          name: formState.name,
          employeeId: formState.employeeId || null,
          department: formState.department,
          classIds: formState.classIds,
          subjectIds: formState.subjectIds,
          isActive: formState.isActive,
        });
      }
      const payload = {
        name: formState.name,
        email: formState.email,
        employeeId: formState.employeeId || null,
        department: formState.department,
        classIds: formState.classIds,
        subjectIds: formState.subjectIds,
      };
      if (formState.temporaryPassword) {
        payload.temporaryPassword = formState.temporaryPassword;
      }
      return teacherService.create(payload);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['sa-teachers'] });
      setFormModalOpen(false);
      if (!editingTeacher && res.data?.temporaryPassword) {
        setCredentialInfo({
          email: res.data.user?.email,
          temporaryPassword: res.data.temporaryPassword,
        });
      }
      toast.success(editingTeacher ? 'Teacher updated' : 'Teacher created');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save teacher');
    },
  });

  const resetMutation = useMutation({
    mutationFn: (id) => teacherService.resetPassword(id, {}),
    onSuccess: (res) => {
      setResetTarget(null);
      setCredentialInfo({
        email: res.data?.email,
        temporaryPassword: res.data?.temporaryPassword,
      });
      toast.success('Temporary password generated');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Password reset failed');
    },
  });

  const importMutation = useMutation({
    mutationFn: (file) => teacherService.importCsv(file),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['sa-teachers'] });
      setImportReport(res.data);
      toast.success(`Imported ${res.data?.importedCount || 0} teachers`);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'CSV import failed');
    },
  });

  const openCreate = () => {
    setEditingTeacher(null);
    setFormState(EMPTY_TEACHER);
    setFormModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditingTeacher(teacher);
    setFormState({
      name: teacher.name || '',
      email: teacher.email || '',
      employeeId: teacher.employeeId || '',
      department: teacher.department || '',
      classIds: (teacher.assignedClasses || []).map((c) => c._id),
      subjectIds: (teacher.assignedSubjects || []).map((s) => s._id),
      temporaryPassword: '',
      isActive: Boolean(teacher.isActive),
    });
    setFormModalOpen(true);
  };

  const toggleSelection = (field, id) => {
    setFormState((prev) => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter((x) => x !== id)
        : [...prev[field], id],
    }));
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await teacherService.downloadTemplate();
      downloadBlobAsFile(blob, 'teachers_template.csv');
    } catch {
      toast.error('Failed to download CSV template');
    }
  };

  const copyCredentials = async () => {
    if (!credentialInfo) return;
    try {
      await navigator.clipboard.writeText(
        `Email: ${credentialInfo.email}\nTemporary Password: ${credentialInfo.temporaryPassword}`
      );
      toast.success('Credentials copied');
    } catch {
      toast.info('Copy the temporary password directly from the dialog.');
    }
  };

  return {
    teachers: teachersQuery.data?.data || [],
    meta: teachersQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoading: teachersQuery.isLoading,
    classes: classesQuery.data || [],
    subjects: subjectsQuery.data || [],
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    statusFilter,
    setStatusFilter: (e) => {
      setStatusFilter(e.target.value);
      resetPage();
    },
    setPage,
    formModalOpen,
    setFormModalOpen,
    editingTeacher,
    formState,
    setFormState,
    openCreate,
    openEdit,
    toggleSelection,
    handleSaveSubmit: (e) => {
      e.preventDefault();
      saveMutation.mutate();
    },
    isSaving: saveMutation.isPending,
    resetTarget,
    setResetTarget,
    confirmReset: () => resetTarget && resetMutation.mutate(resetTarget._id),
    isResetting: resetMutation.isPending,
    credentialInfo,
    setCredentialInfo,
    copyCredentials,
    csvModalOpen,
    setCsvModalOpen: (open) => {
      setCsvModalOpen(open);
      if (!open) {
        setSelectedFile(null);
        setImportReport(null);
      }
    },
    selectedFile,
    setSelectedFile,
    importReport,
    handleDownloadTemplate,
    handleCsvImport: () => selectedFile && importMutation.mutate(selectedFile),
    isImporting: importMutation.isPending,
  };
}
