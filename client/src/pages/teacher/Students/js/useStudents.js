import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { classService } from '../../../../services/classService';
import { studentService } from '../../../../services/studentService';
import { downloadBlobAsFile } from '../../../../utils/csvDownload';

const EMPTY_STUDENT = {
  name: '',
  email: '',
  rollNumber: '',
  classId: '',
  temporaryPassword: '',
  isActive: true,
};

export function useStudents() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 12);

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formState, setFormState] = useState(EMPTY_STUDENT);

  const [resetTarget, setResetTarget] = useState(null);
  const [credentialInfo, setCredentialInfo] = useState(null);

  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvClassId, setCsvClassId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [importReport, setImportReport] = useState(null);

  const classesQuery = useQuery({
    queryKey: ['teacher-classes'],
    queryFn: async () => (await classService.list({ limit: 100 })).data || [],
  });

  const studentsQuery = useQuery({
    queryKey: ['teacher-students', page, limit, debouncedSearch, classFilter],
    queryFn: () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (classFilter) params.classId = classFilter;
      return studentService.list(params);
    },
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editingStudent) {
        return studentService.update(editingStudent._id, {
          name: formState.name,
          rollNumber: formState.rollNumber || null,
          classId: formState.classId,
          isActive: formState.isActive,
        });
      }
      const payload = {
        name: formState.name,
        email: formState.email,
        rollNumber: formState.rollNumber || null,
        classId: formState.classId,
      };
      if (formState.temporaryPassword) payload.temporaryPassword = formState.temporaryPassword;
      return studentService.create(payload);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['teacher-students'] });
      setModalOpen(false);
      if (!editingStudent && res.data?.temporaryPassword) {
        setCredentialInfo({
          email: res.data.user?.email,
          temporaryPassword: res.data.temporaryPassword,
        });
      }
      toast.success(editingStudent ? 'Student updated' : 'Student enrolled');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save student');
    },
  });

  const resetMutation = useMutation({
    mutationFn: (id) => studentService.resetPassword(id, {}),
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
    mutationFn: () => studentService.importCsv(selectedFile, csvClassId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['teacher-students'] });
      setImportReport(res.data);
      toast.success(`Imported ${res.data?.importedCount || 0} students`);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Student CSV import failed');
    },
  });

  const openCreate = () => {
    const classes = classesQuery.data || [];
    setEditingStudent(null);
    setFormState({ ...EMPTY_STUDENT, classId: classFilter || classes[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setFormState({
      name: student.name || '',
      email: student.email || '',
      rollNumber: student.rollNumber || '',
      classId: student.classId?._id || student.classId || '',
      temporaryPassword: '',
      isActive: Boolean(student.isActive),
    });
    setModalOpen(true);
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await studentService.downloadTemplate();
      downloadBlobAsFile(blob, 'students_template.csv');
    } catch {
      toast.error('Failed to download student CSV template');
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
      toast.info('Copy the temporary password shown above.');
    }
  };

  return {
    students: studentsQuery.data?.data || [],
    meta: studentsQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoading: studentsQuery.isLoading,
    classes: classesQuery.data || [],
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    classFilter,
    setClassFilter: (e) => {
      setClassFilter(e.target.value);
      resetPage();
    },
    setPage,
    modalOpen,
    setModalOpen,
    editingStudent,
    formState,
    setFormState,
    openCreate,
    openEdit,
    handleSubmit: (e) => {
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
      if (open && !csvClassId) {
        const list = classesQuery.data || [];
        setCsvClassId(classFilter || list[0]?._id || '');
      }
      if (!open) {
        setSelectedFile(null);
        setImportReport(null);
      }
    },
    csvClassId,
    setCsvClassId,
    selectedFile,
    setSelectedFile,
    importReport,
    handleDownloadTemplate,
    handleCsvImport: () => selectedFile && csvClassId && importMutation.mutate(),
    isImporting: importMutation.isPending,
  };
}
