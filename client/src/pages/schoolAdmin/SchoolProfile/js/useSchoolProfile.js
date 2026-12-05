import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useToast } from '../../../../hooks/useToast';
import { schoolService } from '../../../../services/schoolService';

export function useSchoolProfile() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [formState, setFormState] = useState({
    name: '',
    city: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
    logoUrl: '',
  });

  const query = useQuery({
    queryKey: ['my-school-profile'],
    queryFn: async () => (await schoolService.getMySchool()).data,
  });

  useEffect(() => {
    if (query.data) {
      setFormState({
        name: query.data.name || '',
        city: query.data.city || '',
        address: query.data.address || '',
        contactEmail: query.data.contactEmail || '',
        contactPhone: query.data.contactPhone || '',
        logoUrl: query.data.logoUrl || '',
      });
    }
  }, [query.data]);

  const updateMutation = useMutation({
    mutationFn: (payload) => schoolService.updateMySchool(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-school-profile'] });
      toast.success('School profile updated successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update school profile');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formState);
  };

  return {
    school: query.data,
    isLoading: query.isLoading,
    formState,
    setFormState,
    handleSubmit,
    isSaving: updateMutation.isPending,
  };
}
