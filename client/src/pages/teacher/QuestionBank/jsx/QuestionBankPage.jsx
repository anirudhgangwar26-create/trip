import { Download, Edit3, Eye, FolderPlus, Plus, Trash2, Upload } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog/ConfirmDialog';
import FileUpload from '../../../../components/ui/FileUpload/FileUpload.jsx';
import Input from '../../../../components/ui/Input/Input';
import Modal from '../../../../components/ui/Modal/Modal';
import Pagination from '../../../../components/ui/Pagination/Pagination';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Spinner from '../../../../components/ui/Spinner/Spinner';
import Table from '../../../../components/ui/Table/Table';
import Tabs from '../../../../components/ui/Tabs/Tabs';
import { useQuestionBank } from '../js/useQuestionBank';
import '../css/QuestionBankPage.css';

export default function QuestionBankPage() {
  const {
    currentUserId,
    activeTab,
    setActiveTab,
    subjects,
    questions,
    meta,
    isLoadingQuestions,
    banks,
    isLoadingBanks,
    search,
    setSearch,
    subjectFilter,
    setSubjectFilter,
    difficultyFilter,
    setDifficultyFilter,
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
    handleSaveQuestion,
    isSavingQuestion,
    deleteQuestionTarget,
    setDeleteQuestionTarget,
    confirmDeleteQuestion,
    isDeletingQuestion,
    csvModalOpen,
    setCsvModalOpen,
    csvSubjectId,
    setCsvSubjectId,
    csvBankId,
    setCsvBankId,
    csvFile,
    setCsvFile,
    importReport,
    handleDownloadQuestionTemplate,
    handleImportQuestions,
    isImportingQuestions,
    bankModalOpen,
    setBankModalOpen,
    editingBank,
    bankForm,
    setBankForm,
    openCreateBank,
    openEditBank,
    handleSaveBank,
    isSavingBank,
    deleteBankTarget,
    setDeleteBankTarget,
    confirmDeleteBank,
    isDeletingBank,
    inspectBankId,
    setInspectBankId,
    inspectedBank,
    isLoadingBankDetail,
    addQuestionToBankId,
    setAddQuestionToBankId,
    handleAddQuestionToBank,
    handleRemoveQuestionFromBank,
  } = useQuestionBank();

  const subjectOptions = subjects.map((s) => ({
    value: s._id,
    label: `${s.subjectName} (${s.subjectCode})`,
  }));

  const bankOptions = banks.map((b) => ({
    value: b._id,
    label: `${b.bankName} (${b.isPublic ? 'Public' : 'Private'})`,
  }));

  const questionColumns = [
    {
      key: 'questionText',
      header: 'Question',
      render: (row) => (
        <div>
          <strong className="qb-qtext">{row.questionText}</strong>
          <div className="qb-sub">
            {row.subjectId?.subjectCode || 'SUBJ'} · {row.topic || 'General'} ·{' '}
            {(row.options || []).length} options
          </div>
        </div>
      ),
    },
    {
      key: 'questionType',
      header: 'Type',
      render: (row) => (
        <Badge variant="info">{row.questionType === 'true_false' ? 'True/False' : 'MCQ'}</Badge>
      ),
    },
    {
      key: 'difficulty',
      header: 'Difficulty',
      render: (row) => (
        <Badge
          variant={
            row.difficulty === 'hard'
              ? 'danger'
              : row.difficulty === 'medium'
              ? 'warning'
              : 'success'
          }
        >
          {row.difficulty}
        </Badge>
      ),
    },
    { key: 'marks', header: 'Marks' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isOwner = String(row.createdBy?._id || row.createdBy) === String(currentUserId);
        return isOwner ? (
          <div className="qb-actions">
            <Button variant="outline" size="sm" onClick={() => openEditQuestion(row)}>
              <Edit3 size={14} />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteQuestionTarget(row)}>
              <Trash2 size={14} />
              Delete
            </Button>
          </div>
        ) : (
          <span className="qb-sub">Shared by {row.createdBy?.name || 'Faculty'}</span>
        );
      },
    },
  ];

  const bankColumns = [
    {
      key: 'bankName',
      header: 'Bank Name',
      render: (row) => (
        <div>
          <strong>{row.bankName}</strong>
          <div className="qb-sub">{row.description || 'No description'}</div>
        </div>
      ),
    },
    {
      key: 'subjectId',
      header: 'Subject',
      render: (row) => row.subjectId?.subjectName || '—',
    },
    {
      key: 'questionIds',
      header: 'Questions',
      render: (row) => `${(row.questionIds || []).length} items`,
    },
    {
      key: 'isPublic',
      header: 'Visibility',
      render: (row) => (
        <Badge variant={row.isPublic ? 'success' : 'neutral'}>
          {row.isPublic ? 'School Public' : 'Private'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isOwner = String(row.createdBy?._id || row.createdBy) === String(currentUserId);
        return (
          <div className="qb-actions">
            <Button variant="outline" size="sm" onClick={() => setInspectBankId(row._id)}>
              <Eye size={14} />
              Open
            </Button>
            {isOwner && (
              <>
                <Button variant="ghost" size="sm" onClick={() => openEditBank(row)}>
                  <Edit3 size={14} />
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeleteBankTarget(row)}>
                  <Trash2 size={14} />
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  const tabItems = [
    {
      value: 'questions',
      label: 'Questions Library',
      content: (
        <>
          <div className="toolbar-row">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search question text or topic..."
            />
            <div className="toolbar-filters">
              <Select
                id="qb-subj-filter"
                value={subjectFilter}
                onChange={setSubjectFilter}
                placeholder="All Subjects"
                options={subjectOptions}
              />
              <Select
                id="qb-diff-filter"
                value={difficultyFilter}
                onChange={setDifficultyFilter}
                placeholder="All Difficulties"
                options={[
                  { value: 'easy', label: 'Easy' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'hard', label: 'Hard' },
                ]}
              />
            </div>
          </div>

          <Table
            columns={questionColumns}
            data={questions}
            isLoading={isLoadingQuestions}
            emptyTitle="No questions found"
            emptyDescription="Create a question manually or import a CSV batch."
          />

          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </>
      ),
    },
    {
      value: 'banks',
      label: 'Reusable Question Banks',
      content: (
        <Table
          columns={bankColumns}
          data={banks}
          isLoading={isLoadingBanks}
          emptyTitle="No question banks created"
          emptyDescription="Group questions into private or school-shared banks for rapid quiz assembly."
        />
      ),
    },
  ];

  const isInspectedBankOwner =
    inspectedBank &&
    String(inspectedBank.createdBy?._id || inspectedBank.createdBy) === String(currentUserId);

  return (
    <div className="qb-page">
      <div className="page-header">
        <div>
          <h1>Question Bank Studio</h1>
          <p>Author reusable MCQ and True/False items and organize shared faculty collections.</p>
        </div>
        <div className="page-header__actions">
          <Button variant="outline" onClick={() => setCsvModalOpen(true)}>
            <Upload size={16} />
            CSV Import
          </Button>
          <Button variant="outline" onClick={openCreateBank}>
            <FolderPlus size={16} />
            New Bank
          </Button>
          <Button variant="primary" onClick={openCreateQuestion}>
            <Plus size={18} />
            Add Question
          </Button>
        </div>
      </div>

      <Card>
        <Tabs items={tabItems} value={activeTab} onValueChange={setActiveTab} />
      </Card>

      <Modal
        open={qModalOpen}
        onOpenChange={setQModalOpen}
        title={editingQuestion ? 'Edit Question' : 'Create Question'}
        size="lg"
      >
        <form className="form-grid" onSubmit={handleSaveQuestion}>
          <div className="form-grid__full">
            <Input
              id="q-text"
              as="textarea"
              label="Question Prompt"
              required
              value={qForm.questionText}
              onChange={(e) => setQForm((p) => ({ ...p, questionText: e.target.value }))}
            />
          </div>
          <Select
            id="q-type"
            label="Question Type"
            value={qForm.questionType}
            onChange={(e) => handleQuestionTypeChange(e.target.value)}
            options={[
              { value: 'mcq', label: 'Multiple Choice (MCQ)' },
              { value: 'true_false', label: 'True / False' },
            ]}
          />
          <Select
            id="q-subj"
            label="Subject"
            required
            placeholder="Select subject..."
            value={qForm.subjectId}
            onChange={(e) => setQForm((p) => ({ ...p, subjectId: e.target.value }))}
            options={subjectOptions}
          />
          <Input
            id="q-marks"
            type="number"
            min="0.5"
            step="0.5"
            label="Marks"
            required
            value={qForm.marks}
            onChange={(e) => setQForm((p) => ({ ...p, marks: e.target.value }))}
          />
          <Select
            id="q-diff"
            label="Difficulty"
            value={qForm.difficulty}
            onChange={(e) => setQForm((p) => ({ ...p, difficulty: e.target.value }))}
            options={[
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
              { value: 'hard', label: 'Hard' },
            ]}
          />
          <Input
            id="q-topic"
            label="Topic"
            placeholder="e.g. Indexing & Aggregation"
            value={qForm.topic}
            onChange={(e) => setQForm((p) => ({ ...p, topic: e.target.value }))}
          />
          {!editingQuestion && (
            <Select
              id="q-bank"
              label="Add to Question Bank (optional)"
              placeholder="None"
              value={qForm.questionBankId}
              onChange={(e) => setQForm((p) => ({ ...p, questionBankId: e.target.value }))}
              options={bankOptions}
            />
          )}

          <div className="form-grid__full qb-options-box">
            <span className="qb-options-title">Answer Options (select the single correct answer)</span>
            <div className="qb-options-list">
              {qForm.options.map((opt, idx) => (
                <div key={idx} className="qb-option-row">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={Boolean(opt.isCorrect)}
                    onChange={() => setCorrectOptionIndex(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                  />
                  <input
                    type="text"
                    className="qb-option-input"
                    required
                    placeholder={`Option ${idx + 1}`}
                    value={opt.optionText}
                    onChange={(e) => updateOptionText(idx, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="form-grid__full">
            <Input
              id="q-exp"
              as="textarea"
              label="Answer Explanation (shown after quiz if results enabled)"
              value={qForm.explanation}
              onChange={(e) => setQForm((p) => ({ ...p, explanation: e.target.value }))}
            />
          </div>

          <div className="form-grid__full qb-modal-actions">
            <Button variant="outline" onClick={() => setQModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSavingQuestion}>
              {editingQuestion ? 'Save Question' : 'Create Question'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={csvModalOpen}
        onOpenChange={setCsvModalOpen}
        title="Bulk CSV Question Import"
        subtitle="Upload MCQ and True/False questions into a subject and optional bank."
        size="lg"
      >
        <div className="qb-csv-stack">
          <div className="qb-csv-bar">
            <span>Use the official multi-column CSV template</span>
            <Button variant="outline" size="sm" onClick={handleDownloadQuestionTemplate}>
              <Download size={14} />
              Download Template
            </Button>
          </div>

          <div className="form-grid">
            <Select
              id="q-csv-subj"
              label="Target Subject"
              placeholder="Select subject..."
              value={csvSubjectId}
              onChange={(e) => setCsvSubjectId(e.target.value)}
              options={subjectOptions}
            />
            <Select
              id="q-csv-bank"
              label="Also Link to Bank (optional)"
              placeholder="None"
              value={csvBankId}
              onChange={(e) => setCsvBankId(e.target.value)}
              options={bankOptions}
            />
          </div>

          <FileUpload onFileSelect={setCsvFile} />

          {importReport && (
            <div className="qb-import-report">
              <div className="qb-import-summary">
                <Badge variant="success">Imported: {importReport.importedCount}</Badge>
                <Badge variant={importReport.errorCount > 0 ? 'danger' : 'neutral'}>
                  Errors: {importReport.errorCount}
                </Badge>
              </div>
              {importReport.errors?.length > 0 && (
                <div className="qb-import-errors">
                  {importReport.errors.map((err, idx) => (
                    <div key={idx}>
                      Row {err.row}: {err.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="qb-modal-actions">
            <Button variant="outline" onClick={() => setCsvModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              disabled={!csvFile || !csvSubjectId}
              isLoading={isImportingQuestions}
              onClick={handleImportQuestions}
            >
              Upload &amp; Import
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={bankModalOpen}
        onOpenChange={setBankModalOpen}
        title={editingBank ? 'Edit Question Bank' : 'Create Question Bank'}
      >
        <form className="form-grid" onSubmit={handleSaveBank}>
          <div className="form-grid__full">
            <Input
              id="bank-name"
              label="Bank Name"
              required
              value={bankForm.bankName}
              onChange={(e) => setBankForm((p) => ({ ...p, bankName: e.target.value }))}
            />
          </div>
          <Select
            id="bank-subj"
            label="Subject"
            required
            placeholder="Select subject..."
            value={bankForm.subjectId}
            onChange={(e) => setBankForm((p) => ({ ...p, subjectId: e.target.value }))}
            options={subjectOptions}
          />
          <Select
            id="bank-vis"
            label="Visibility"
            value={String(bankForm.isPublic)}
            onChange={(e) => setBankForm((p) => ({ ...p, isPublic: e.target.value === 'true' }))}
            options={[
              { value: 'false', label: 'Private (Only Me)' },
              { value: 'true', label: 'Public (Shared within School)' },
            ]}
          />
          <div className="form-grid__full">
            <Input
              id="bank-desc"
              as="textarea"
              label="Description"
              value={bankForm.description}
              onChange={(e) => setBankForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="form-grid__full qb-modal-actions">
            <Button variant="outline" onClick={() => setBankModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSavingBank}>
              Save Bank
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(inspectBankId)}
        onOpenChange={(open) => !open && setInspectBankId(null)}
        title={inspectedBank?.bankName || 'Question Bank Details'}
        subtitle={inspectedBank?.subjectId?.subjectName}
        size="lg"
      >
        {isLoadingBankDetail ? (
          <Spinner label="Loading bank questions..." />
        ) : (
          <div className="qb-bank-detail">
            {isInspectedBankOwner && (
              <div className="qb-bank-add-row">
                <Select
                  id="qb-add-existing"
                  value={addQuestionToBankId}
                  onChange={(e) => setAddQuestionToBankId(e.target.value)}
                  placeholder="Select a question from library to link..."
                  options={questions.map((q) => ({
                    value: q._id,
                    label: `${q.questionText.slice(0, 65)} (${q.marks}m)`,
                  }))}
                />
                <Button
                  variant="primary"
                  disabled={!addQuestionToBankId}
                  onClick={handleAddQuestionToBank}
                >
                  Link Question
                </Button>
              </div>
            )}

            <div className="qb-bank-qlist">
              {(inspectedBank?.questions || []).length === 0 ? (
                <p className="qb-sub">No questions inside this bank yet.</p>
              ) : (
                (inspectedBank?.questions || []).map((q, idx) => (
                  <div key={q._id} className="qb-bank-qitem">
                    <div>
                      <strong>
                        {idx + 1}. {q.questionText}
                      </strong>
                      <div className="qb-sub">
                        {q.questionType} · {q.marks} marks · {q.difficulty}
                      </div>
                    </div>
                    {isInspectedBankOwner && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveQuestionFromBank(q._id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteQuestionTarget)}
        onOpenChange={(open) => !open && setDeleteQuestionTarget(null)}
        title="Delete Question?"
        description="Questions already linked to quizzes are archived safely rather than purged."
        confirmLabel="Delete"
        isLoading={isDeletingQuestion}
        onConfirm={confirmDeleteQuestion}
      />

      <ConfirmDialog
        open={Boolean(deleteBankTarget)}
        onOpenChange={(open) => !open && setDeleteBankTarget(null)}
        title="Delete Question Bank?"
        description={`Delete "${deleteBankTarget?.bankName}"? Underlying questions remain in the library.`}
        confirmLabel="Delete Bank"
        isLoading={isDeletingBank}
        onConfirm={confirmDeleteBank}
      />
    </div>
  );
}
