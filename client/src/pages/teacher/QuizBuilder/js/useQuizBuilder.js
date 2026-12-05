import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../../../hooks/useToast';
import { ROUTE_PATHS } from '../../../../routes/routePaths';
import { classService } from '../../../../services/classService';
import { questionBankService } from '../../../../services/questionBankService';
import { questionService } from '../../../../services/questionService';
import { quizService } from '../../../../services/quizService';
import { subjectService } from '../../../../services/subjectService';
import { toDateTimeLocalValue } from '../../../../utils/formatDate';

export function useQuizBuilder() {
  const [searchParams] = useSearchParams();
  const editQuizId = searchParams.get('edit');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [questionSearch, setQuestionSearch] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');
  const [isLockedForEdit, setIsLockedForEdit] = useState(false);

  const now = new Date();
  const defaultEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [formState, setFormState] = useState({
    title: '',
    description: '',
    subjectId: '',
    duration: 30,
    attemptLimit: 1,
    negativeMarking: false,
    negativeMarkValue: 0.25,
    startTime: toDateTimeLocalValue(now),
    endTime: toDateTimeLocalValue(defaultEnd),
    shuffleQuestions: false,
    shuffleOptions: false,
    showResults: true,
    questionIds: [],
    classIds: [],
  });

  const subjectsQuery = useQuery({
    queryKey: ['teacher-subjects'],
    queryFn: async () => (await subjectService.list({ limit: 100 })).data || [],
  });
  const classesQuery = useQuery({
    queryKey: ['teacher-classes'],
    queryFn: async () => (await classService.list({ limit: 100 })).data || [],
  });
  const questionsQuery = useQuery({
    queryKey: ['builder-questions'],
    queryFn: async () => (await questionService.list({ limit: 200 })).data || [],
  });
  const banksQuery = useQuery({
    queryKey: ['builder-banks'],
    queryFn: async () => (await questionBankService.list({ limit: 100 })).data || [],
  });

  const existingQuizQuery = useQuery({
    queryKey: ['quiz-detail', editQuizId],
    queryFn: async () => (await quizService.getById(editQuizId)).data,
    enabled: Boolean(editQuizId),
  });

  useEffect(() => {
    if (!existingQuizQuery.data) return;
    const q = existingQuizQuery.data;
    setIsLockedForEdit(Boolean(q.isLockedForEdit));
    setFormState({
      title: q.title || '',
      description: q.description || '',
      subjectId: q.subjectId?._id || q.subjectId || '',
      duration: q.duration || 30,
      attemptLimit: q.attemptLimit || 1,
      negativeMarking: Boolean(q.negativeMarking),
      negativeMarkValue: q.negativeMarkValue || 0,
      startTime: toDateTimeLocalValue(q.startTime),
      endTime: toDateTimeLocalValue(q.endTime),
      shuffleQuestions: Boolean(q.shuffleQuestions),
      shuffleOptions: Boolean(q.shuffleOptions),
      showResults: Boolean(q.showResults),
      questionIds: (q.questionIds || []).map((id) => String(id)),
      classIds: (q.classIds || []).map((c) => String(c._id || c)),
    });
  }, [existingQuizQuery.data]);

  const allQuestions = questionsQuery.data || [];

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      const matchesSubject =
        !formState.subjectId || String(q.subjectId?._id || q.subjectId) === formState.subjectId;
      const matchesSearch =
        !questionSearch.trim() ||
        q.questionText.toLowerCase().includes(questionSearch.toLowerCase()) ||
        (q.topic || '').toLowerCase().includes(questionSearch.toLowerCase());
      return matchesSubject && matchesSearch;
    });
  }, [allQuestions, formState.subjectId, questionSearch]);

  const selectedTotalMarks = useMemo(() => {
    const qMap = new Map(allQuestions.map((q) => [String(q._id), Number(q.marks) || 0]));
    return formState.questionIds.reduce((sum, id) => sum + (qMap.get(String(id)) || 0), 0);
  }, [allQuestions, formState.questionIds]);

  const toggleId = (field, id) => {
    setFormState((prev) => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter((x) => x !== id)
        : [...prev[field], id],
    }));
  };

  const handleImportFromBank = async () => {
    if (!selectedBankId) return;
    try {
      const res = await questionBankService.getById(selectedBankId);
      const bankQuestions = res.data?.questions || [];
      const newIds = bankQuestions.map((q) => String(q._id));
      setFormState((prev) => ({
        ...prev,
        questionIds: Array.from(new Set([...prev.questionIds, ...newIds])),
      }));
      toast.success(`Added ${newIds.length} questions from bank`);
    } catch {
      toast.error('Failed to load questions from selected bank');
    }
  };

  const saveQuizMutation = useMutation({
    mutationFn: async ({ publishAfterSave }) => {
      if (new Date(formState.endTime) <= new Date(formState.startTime)) {
        throw new Error('End time must be later than start time.');
      }
      const payload = {
        title: formState.title,
        description: formState.description,
        subjectId: formState.subjectId,
        duration: Number(formState.duration),
        attemptLimit: Number(formState.attemptLimit),
        negativeMarking: Boolean(formState.negativeMarking),
        negativeMarkValue: formState.negativeMarking ? Number(formState.negativeMarkValue) || 0 : 0,
        startTime: new Date(formState.startTime).toISOString(),
        endTime: new Date(formState.endTime).toISOString(),
        shuffleQuestions: Boolean(formState.shuffleQuestions),
        shuffleOptions: Boolean(formState.shuffleOptions),
        showResults: Boolean(formState.showResults),
        questionIds: formState.questionIds,
        classIds: formState.classIds,
      };

      const res = editQuizId
        ? await quizService.update(editQuizId, payload)
        : await quizService.create(payload);

      const savedId = res.data?._id || editQuizId;
      if (publishAfterSave && savedId) {
        await quizService.publish(savedId);
      }
      return { publishAfterSave };
    },
    onSuccess: ({ publishAfterSave }) => {
      queryClient.invalidateQueries({ queryKey: ['teacher-quizzes'] });
      toast.success(publishAfterSave ? 'Quiz published and students notified!' : 'Quiz draft saved');
      navigate(ROUTE_PATHS.TEACHER_QUIZZES);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to save quiz');
    },
  });

  return {
    editQuizId,
    isLoadingExisting: Boolean(editQuizId) && existingQuizQuery.isLoading,
    isLockedForEdit,
    step,
    setStep,
    formState,
    setFormState,
    subjects: subjectsQuery.data || [],
    classes: classesQuery.data || [],
    banks: banksQuery.data || [],
    filteredQuestions,
    questionSearch,
    setQuestionSearch,
    selectedBankId,
    setSelectedBankId,
    handleImportFromBank,
    selectedTotalMarks,
    toggleId,
    saveDraft: () => saveQuizMutation.mutate({ publishAfterSave: false }),
    saveAndPublish: () => saveQuizMutation.mutate({ publishAfterSave: true }),
    isSaving: saveQuizMutation.isPending,
  };
}
