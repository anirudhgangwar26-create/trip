import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../../../../hooks/useAuth';
import { useDebounce } from '../../../../hooks/useDebounce';
import { usePagination } from '../../../../hooks/usePagination';
import { useToast } from '../../../../hooks/useToast';
import { questionBankService } from '../../../../services/questionBankService';
import { questionService } from '../../../../services/questionService';
import { subjectService } from '../../../../services/subjectService';
import { downloadBlobAsFile } from '../../../../utils/csvDownload';

const DEFAULT_MCQ_OPTIONS = [
  { optionText: '', isCorrect: true, order: 1 },
  { optionText: '', isCorrect: false, order: 2 },
  { optionText: '', isCorrect: false, order: 3 },
  { optionText: '', isCorrect: false, order: 4 },
];

const DEFAULT_TF_OPTIONS = [
  { optionText: 'True', isCorrect: true, order: 1 },
  { optionText: 'False', isCorrect: false, order: 2 },
];

const EMPTY_QUESTION = {
  questionText: '',
  questionType: 'mcq',
  subjectId: '',
  marks: 2,
  difficulty: 'medium',
  topic: '',
  explanation: '',
  questionBankId: '',
  options: DEFAULT_MCQ_OPTIONS,
};

const EMPTY_BANK = {
  bankName: '',
  description: '',
  subjectId: '',
  isPublic: false,
};

export function useQuestionBank() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { page, limit, setPage, resetPage } = usePagination(1, 10);

  const [activeTab, setActiveTab] = useState('questions');
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Question modal state
  const [qModalOpen, setQModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [qForm, setQForm] = useState(EMPTY_QUESTION);
  const [deleteQuestionTarget, setDeleteQuestionTarget] = useState(null);

  // CSV modal state
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvSubjectId, setCsvSubjectId] = useState('');
  const [csvBankId, setCsvBankId] = useState('');
  const [csvFile, setCsvFile] = useState(null);
  const [importReport, setImportReport] = useState(null);

  // Question Bank modal state
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [bankForm, setBankForm] = useState(EMPTY_BANK);
  const [deleteBankTarget, setDeleteBankTarget] = useState(null);
  const [inspectBankId, setInspectBankId] = useState(null);
  const [addQuestionToBankId, setAddQuestionToBankId] = useState('');

  const subjectsQuery = useQuery({
    queryKey: ['teacher-subjects'],
    queryFn: async () => (await subjectService.list({ limit: 100 })).data || [],
  });

  const questionsQuery = useQuery({
    queryKey: ['teacher-questions', page, limit, debouncedSearch, subjectFilter, difficultyFilter],
    queryFn: () => {
      const params = { page, limit };
      if (debouncedSearch) params.search = debouncedSearch;
      if (subjectFilter) params.subjectId = subjectFilter;
      if (difficultyFilter) params.difficulty = difficultyFilter;
      return questionService.list(params);
    },
  });

  const banksQuery = useQuery({
    queryKey: ['teacher-question-banks', subjectFilter],
    queryFn: () => {
      const params = { limit: 100 };
      if (subjectFilter) params.subjectId = subjectFilter;
      return questionBankService.list(params);
    },
  });

  const bankDetailQuery = useQuery({
    queryKey: ['teacher-question-bank-detail', inspectBankId],
    queryFn: async () => (await questionBankService.getById(inspectBankId)).data,
    enabled: Boolean(inspectBankId),
  });

  const saveQuestionMutation = useMutation({
    mutationFn: () => {
      const payload = {
        questionText: qForm.questionText,
        questionType: qForm.questionType,
        subjectId: qForm.subjectId,
        marks: Number(qForm.marks),
        difficulty: qForm.difficulty,
        topic: qForm.topic,
        explanation: qForm.explanation,
        options: qForm.options.map((opt, idx) => ({
          optionText: opt.optionText,
          isCorrect: Boolean(opt.isCorrect),
          order: idx + 1,
        })),
      };
      if (!editingQuestion && qForm.questionBankId) {
        payload.questionBankId = qForm.questionBankId;
      }
      return editingQuestion
        ? questionService.update(editingQuestion._id, payload)
        : questionService.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-questions'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      toast.success(editingQuestion ? 'Question updated' : 'Question added');
      setQModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save question');
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: (id) => questionService.remove(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['teacher-questions'] });
      toast.success(res.message || 'Question deleted');
      setDeleteQuestionTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete question');
    },
  });

  const importQuestionsMutation = useMutation({
    mutationFn: () => questionService.importCsv(csvFile, csvSubjectId, csvBankId || undefined),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['teacher-questions'] });
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      setImportReport(res.data);
      toast.success(`Imported ${res.data?.importedCount || 0} questions`);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Question CSV import failed');
    },
  });

  const saveBankMutation = useMutation({
    mutationFn: () =>
      editingBank
        ? questionBankService.update(editingBank._id, bankForm)
        : questionBankService.create(bankForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      toast.success(editingBank ? 'Question bank updated' : 'Question bank created');
      setBankModalOpen(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save question bank');
    },
  });

  const deleteBankMutation = useMutation({
    mutationFn: (id) => questionBankService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      toast.success('Question bank deleted');
      setDeleteBankTarget(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete bank');
    },
  });

  const addQuestionToBankMutation = useMutation({
    mutationFn: () => questionBankService.addQuestions(inspectBankId, [addQuestionToBankId]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-question-bank-detail', inspectBankId] });
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      setAddQuestionToBankId('');
      toast.success('Question linked to bank');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not add question to bank');
    },
  });

  const removeQuestionFromBankMutation = useMutation({
    mutationFn: (questionId) => questionBankService.removeQuestion(inspectBankId, questionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-question-bank-detail', inspectBankId] });
      queryClient.invalidateQueries({ queryKey: ['teacher-question-banks'] });
      toast.success('Question removed from bank');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Could not remove question');
    },
  });

  const openCreateQuestion = () => {
    const subjects = subjectsQuery.data || [];
    setEditingQuestion(null);
    setQForm({
      ...EMPTY_QUESTION,
      subjectId: subjectFilter || subjects[0]?._id || '',
      options: DEFAULT_MCQ_OPTIONS.map((o) => ({ ...o })),
    });
    setQModalOpen(true);
  };

  const openEditQuestion = (q) => {
    setEditingQuestion(q);
    setQForm({
      questionText: q.questionText || '',
      questionType: q.questionType || 'mcq',
      subjectId: q.subjectId?._id || q.subjectId || '',
      marks: q.marks || 2,
      difficulty: q.difficulty || 'medium',
      topic: q.topic || '',
      explanation: q.explanation || '',
      questionBankId: '',
      options: (q.options || []).map((o, idx) => ({
        optionText: o.optionText,
        isCorrect: Boolean(o.isCorrect),
        order: idx + 1,
      })),
    });
    setQModalOpen(true);
  };

  const handleQuestionTypeChange = (type) => {
    setQForm((prev) => ({
      ...prev,
      questionType: type,
      options:
        type === 'true_false'
          ? DEFAULT_TF_OPTIONS.map((o) => ({ ...o }))
          : DEFAULT_MCQ_OPTIONS.map((o) => ({ ...o })),
    }));
  };

  const updateOptionText = (index, text) => {
    setQForm((prev) => ({
      ...prev,
      options: prev.options.map((opt, idx) => (idx === index ? { ...opt, optionText: text } : opt)),
    }));
  };

  const setCorrectOptionIndex = (index) => {
    setQForm((prev) => ({
      ...prev,
      options: prev.options.map((opt, idx) => ({ ...opt, isCorrect: idx === index })),
    }));
  };

  const openCreateBank = () => {
    const subjects = subjectsQuery.data || [];
    setEditingBank(null);
    setBankForm({ ...EMPTY_BANK, subjectId: subjectFilter || subjects[0]?._id || '' });
    setBankModalOpen(true);
  };

  const openEditBank = (bank) => {
    setEditingBank(bank);
    setBankForm({
      bankName: bank.bankName || '',
      description: bank.description || '',
      subjectId: bank.subjectId?._id || bank.subjectId || '',
      isPublic: Boolean(bank.isPublic),
    });
    setBankModalOpen(true);
  };

  const handleDownloadQuestionTemplate = async () => {
    try {
      const blob = await questionService.downloadTemplate();
      downloadBlobAsFile(blob, 'questions_template.csv');
    } catch {
      toast.error('Failed to download question template');
    }
  };

  return {
    currentUserId: user?._id,
    activeTab,
    setActiveTab,
    subjects: subjectsQuery.data || [],
    questions: questionsQuery.data?.data || [],
    meta: questionsQuery.data?.meta || { page: 1, totalPages: 1 },
    isLoadingQuestions: questionsQuery.isLoading,
    banks: banksQuery.data?.data || [],
    isLoadingBanks: banksQuery.isLoading,
    search,
    setSearch: (v) => {
      setSearch(v);
      resetPage();
    },
    subjectFilter,
    setSubjectFilter: (e) => {
      setSubjectFilter(e.target.value);
      resetPage();
    },
    difficultyFilter,
    setDifficultyFilter: (e) => {
      setDifficultyFilter(e.target.value);
      resetPage();
    },
    setPage,
    qModalOpen,
    setQModalOpen,
    editingQuestion,
    qForm,
    setQForm,
    openCreateQuestion,
    openEditQuestion,
    handleQuestionTypeChange,
    updateOptionText,
    setCorrectOptionIndex,
    handleSaveQuestion: (e) => {
      e.preventDefault();
      saveQuestionMutation.mutate();
    },
    isSavingQuestion: saveQuestionMutation.isPending,
    deleteQuestionTarget,
    setDeleteQuestionTarget,
    confirmDeleteQuestion: () =>
      deleteQuestionTarget && deleteQuestionMutation.mutate(deleteQuestionTarget._id),
    isDeletingQuestion: deleteQuestionMutation.isPending,
    csvModalOpen,
    setCsvModalOpen: (open) => {
      setCsvModalOpen(open);
      if (open && !csvSubjectId) {
        setCsvSubjectId(subjectFilter || subjectsQuery.data?.[0]?._id || '');
      }
      if (!open) {
        setCsvFile(null);
        setImportReport(null);
      }
    },
    csvSubjectId,
    setCsvSubjectId,
    csvBankId,
    setCsvBankId,
    csvFile,
    setCsvFile,
    importReport,
    handleDownloadQuestionTemplate,
    handleImportQuestions: () => csvFile && csvSubjectId && importQuestionsMutation.mutate(),
    isImportingQuestions: importQuestionsMutation.isPending,
    bankModalOpen,
    setBankModalOpen,
    editingBank,
    bankForm,
    setBankForm,
    openCreateBank,
    openEditBank,
    handleSaveBank: (e) => {
      e.preventDefault();
      saveBankMutation.mutate();
    },
    isSavingBank: saveBankMutation.isPending,
    deleteBankTarget,
    setDeleteBankTarget,
    confirmDeleteBank: () => deleteBankTarget && deleteBankMutation.mutate(deleteBankTarget._id),
    isDeletingBank: deleteBankMutation.isPending,
    inspectBankId,
    setInspectBankId,
    inspectedBank: bankDetailQuery.data,
    isLoadingBankDetail: bankDetailQuery.isLoading,
    addQuestionToBankId,
    setAddQuestionToBankId,
    handleAddQuestionToBank: () => addQuestionToBankId && addQuestionToBankMutation.mutate(),
    handleRemoveQuestionFromBank: (qId) => removeQuestionFromBankMutation.mutate(qId),
  };
}
