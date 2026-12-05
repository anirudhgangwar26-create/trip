import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { usePagination } from '../../../../hooks/usePagination';
import { auditService } from '../../../../services/auditService';
import { schoolService } from '../../../../services/schoolService';

export function useAuditLogs() {
  const { page, limit, setPage, resetPage } = usePagination(1, 20);
  const [schoolId, setSchoolId] = useState('');
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');

  const schoolsQuery = useQuery({
    queryKey: ['audit-school-options'],
    queryFn: async () => {
      const res = await schoolService.list({ limit: 100 });
      return res.data || [];
    },
  });

  const logsQuery = useQuery({
    queryKey: ['admin-audit-logs', page, limit, schoolId, entity, action],
    queryFn: () => {
      const params = { page, limit };
      if (schoolId) params.schoolId = schoolId;
      if (entity) params.entity = entity;
      if (action) params.action = action;
      return auditService.list(params);
    },
  });

  return {
    logs: logsQuery.data?.data || [],
    meta: logsQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoading: logsQuery.isLoading,
    schools: schoolsQuery.data || [],
    schoolId,
    setSchoolId: (e) => {
      setSchoolId(e.target.value);
      resetPage();
    },
    entity,
    setEntity: (e) => {
      setEntity(e.target.value);
      resetPage();
    },
    action,
    setAction: (e) => {
      setAction(e.target.value);
      resetPage();
    },
    setPage,
  };
}
