import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { classService } from '../../../../services/classService';
import { departmentService } from '../../../../services/departmentService';
import { divisionService } from '../../../../services/divisionService';
import { teacherService } from '../../../../services/teacherService';
import { yearService } from '../../../../services/yearService';

export function useAcademicStructure() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [expandedDepts, setExpandedDepts] = useState({});
  const [modalState, setModalState] = useState({ open: false, level: 'department', mode: 'create', parentId: '', item: null });
  const [formState, setFormState] = useState({
    name: '',
    code: '',
    order: 1,
    className: '',
    semester: 1,
    academicYear: '2026-27',
    departmentId: '',
    yearId: '',
    divisionId: '',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [assignClassTarget, setAssignClassTarget] = useState(null);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState([]);

  const depsQuery = useQuery({
    queryKey: ['sa-departments'],
    queryFn: async () => (await departmentService.list()).data || [],
  });
  const yearsQuery = useQuery({
    queryKey: ['sa-years'],
    queryFn: async () => (await yearService.list()).data || [],
  });
  const divisionsQuery = useQuery({
    queryKey: ['sa-divisions'],
    queryFn: async () => (await divisionService.list()).data || [],
  });
  const classesQuery = useQuery({
    queryKey: ['sa-classes'],
    queryFn: async () => (await classService.list({ limit: 200 })).data || [],
  });
  const teachersQuery = useQuery({
    queryKey: ['sa-teachers-options'],
    queryFn: async () => (await teacherService.list({ limit: 200, isActive: 'true' })).data || [],
  });

  const invalidateStructure = () => {
    queryClient.invalidateQueries({ queryKey: ['sa-departments'] });
    queryClient.invalidateQueries({ queryKey: ['sa-years'] });
    queryClient.invalidateQueries({ queryKey: ['sa-divisions'] });
    queryClient.invalidateQueries({ queryKey: ['sa-classes'] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { level, mode, item } = modalState;
      if (level === 'department') {
        const payload = { name: formState.name, code: formState.code };
        return mode === 'edit'
          ? departmentService.update(item._id, payload)
          : departmentService.create(payload);
      }
      if (level === 'year') {
        return mode === 'edit'
          ? yearService.update(item._id, { name: formState.name, order: Number(formState.order) })
          : yearService.create({
              departmentId: formState.departmentId,
              name: formState.name,
              order: Number(formState.order),
            });
      }
      if (level === 'division') {
        return mode === 'edit'
          ? divisionService.update(item._id, { name: formState.name })
          : divisionService.create({ yearId: formState.yearId, name: formState.name });
      }
      // class
      if (mode === 'edit') {
        return classService.update(item._id, {
          className: formState.className,
          semester: Number(formState.semester),
          academicYear: formState.academicYear,
        });
      }
      return classService.create({
        className: formState.className,
        semester: Number(formState.semester),
        academicYear: formState.academicYear,
        departmentId: formState.departmentId,
        yearId: formState.yearId,
        divisionId: formState.divisionId,
      });
    },
    onSuccess: () => {
      invalidateStructure();
      toast.success('Academic structure saved');
      setModalState((p) => ({ ...p, open: false }));
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save item');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return null;
      const { level, item } = deleteTarget;
      if (level === 'department') return departmentService.remove(item._id);
      if (level === 'year') return yearService.remove(item._id);
      if (level === 'division') return divisionService.remove(item._id);
      return classService.remove(item._id);
    },
    onSuccess: () => {
      invalidateStructure();
      toast.success('Item deleted');
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Unable to delete item');
    },
  });

  const assignMutation = useMutation({
    mutationFn: () => classService.assignTeachers(assignClassTarget._id, selectedTeacherIds),
    onSuccess: () => {
      invalidateStructure();
      toast.success('Class teachers updated');
      setAssignClassTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to assign teachers');
    },
  });

  const toggleDept = (deptId) => {
    setExpandedDepts((prev) => ({
      ...prev,
      [deptId]: prev[deptId] === undefined ? false : !prev[deptId],
    }));
  };

  const isDeptExpanded = (deptId) => expandedDepts[deptId] !== false;

  const openModal = ({ level, mode = 'create', item = null, departmentId = '', yearId = '', divisionId = '' }) => {
    setModalState({ open: true, level, mode, item });
    setFormState({
      name: item?.name || '',
      code: item?.code || '',
      order: item?.order || 1,
      className: item?.className || '',
      semester: item?.semester || 1,
      academicYear: item?.academicYear || '2026-27',
      departmentId,
      yearId,
      divisionId,
    });
  };

  const openAssignTeachers = (cls) => {
    setAssignClassTarget(cls);
    setSelectedTeacherIds((cls.teacherIds || []).map((t) => t._id || t));
  };

  const toggleTeacherSelection = (teacherId) => {
    setSelectedTeacherIds((prev) =>
      prev.includes(teacherId) ? prev.filter((id) => id !== teacherId) : [...prev, teacherId]
    );
  };

  return {
    departments: depsQuery.data || [],
    years: yearsQuery.data || [],
    divisions: divisionsQuery.data || [],
    classes: classesQuery.data || [],
    teachers: teachersQuery.data || [],
    isLoading:
      depsQuery.isLoading || yearsQuery.isLoading || divisionsQuery.isLoading || classesQuery.isLoading,
    isDeptExpanded,
    toggleDept,
    modalState,
    setModalState,
    formState,
    setFormState,
    openModal,
    handleSaveSubmit: (e) => {
      e.preventDefault();
      saveMutation.mutate();
    },
    isSaving: saveMutation.isPending,
    deleteTarget,
    setDeleteTarget,
    confirmDelete: () => deleteMutation.mutate(),
    isDeleting: deleteMutation.isPending,
    assignClassTarget,
    setAssignClassTarget,
    selectedTeacherIds,
    openAssignTeachers,
    toggleTeacherSelection,
    saveAssignedTeachers: () => assignMutation.mutate(),
    isAssigning: assignMutation.isPending,
  };
}
