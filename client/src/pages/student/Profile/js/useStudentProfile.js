import { useEffect, useState } from 'react';
import { useAuth } from '../../../../hooks/useAuth';
import { useToast } from '../../../../hooks/useToast';
import { authService } from '../../../../services/authService';
import { extractApiError } from '../../../../utils/apiError';

export function useStudentProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setDepartment(user?.department || '');
  }, [user]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error('Full name cannot be empty.');
      return;
    }

    try {
      setIsSaving(true);
      await authService.updateProfile({
        name: name.trim(),
        department: department.trim(),
      });
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to update profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  return {
    user,
    name,
    setName,
    department,
    setDepartment,
    isSaving,
    handleSave,
  };
}
