import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Rocket, Save } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import Input from '../../../../components/ui/Input/Input';
import SearchBar from '../../../../components/ui/SearchBar/SearchBar.jsx';
import Select from '../../../../components/ui/Select/Select';
import Spinner from '../../../../components/ui/Spinner/Spinner';
import { useQuizBuilder } from '../js/useQuizBuilder';
import '../css/QuizBuilderPage.css';

export default function QuizBuilderPage() {
  const {
    editQuizId,
    isLoadingExisting,
    isLockedForEdit,
    step,
    setStep,
    formState,
    setFormState,
    subjects,
    classes,
    banks,
    filteredQuestions,
    questionSearch,
    setQuestionSearch,
    selectedBankId,
    setSelectedBankId,
    handleImportFromBank,
    selectedTotalMarks,
    toggleId,
    saveDraft,
    saveAndPublish,
    isSaving,
  } = useQuizBuilder();

  if (isLoadingExisting) {
    return <Spinner label="Loading quiz configuration..." />;
  }

  return (
    <div className="qbuilder-page">
      <div className="page-header">
        <div>
          <h1>{editQuizId ? 'Edit Quiz' : 'Quiz Builder Wizard'}</h1>
          <p>Configure timing rules, select questions from banks, and assign target classes.</p>
        </div>
        <div className="qbuilder-summary-pill">
          <span>{formState.questionIds.length} Questions</span>
          <strong>{selectedTotalMarks} Total Marks</strong>
        </div>
      </div>

      {isLockedForEdit && (
        <div className="qbuilder-lock-banner">
          <Lock size={18} />
          <div>
            <strong>Structural Edits Locked</strong>
            <p>
              Students have already attempted this quiz. Duplicate it from My Quizzes if you need a
              modified copy.
            </p>
          </div>
        </div>
      )}

      <div className="qbuilder-steps">
        {[
          { num: 1, label: '1. Details & Rules' },
          { num: 2, label: '2. Questions' },
          { num: 3, label: '3. Assign Classes' },
          { num: 4, label: '4. Review & Publish' },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            className={`qbuilder-step-btn ${step === item.num ? 'qbuilder-step-btn--active' : ''}`}
            onClick={() => setStep(item.num)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <Card title="Quiz Details & Exam Policy">
          <div className="form-grid">
            <Input
              id="qb-title"
              label="Quiz Title"
              required
              placeholder="e.g. DBMS Mid-Term Assessment"
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            />
            <Select
              id="qb-subject"
              label="Subject"
              required
              placeholder="Select subject..."
              value={formState.subjectId}
              onChange={(e) => setFormState((p) => ({ ...p, subjectId: e.target.value }))}
              options={subjects.map((s) => ({
                value: s._id,
                label: `${s.subjectName} (${s.subjectCode})`,
              }))}
            />
            <div className="form-grid__full">
              <Input
                id="qb-desc"
                as="textarea"
                label="Instructions / Description"
                value={formState.description}
                onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <Input
              id="qb-dur"
              type="number"
              min={1}
              label="Duration (Minutes)"
              value={formState.duration}
              onChange={(e) => setFormState((p) => ({ ...p, duration: e.target.value }))}
            />
            <Input
              id="qb-attempts"
              type="number"
              min={1}
              label="Attempt Limit"
              value={formState.attemptLimit}
              onChange={(e) => setFormState((p) => ({ ...p, attemptLimit: e.target.value }))}
            />
            <Input
              id="qb-start"
              type="datetime-local"
              label="Window Start Time"
              value={formState.startTime}
              onChange={(e) => setFormState((p) => ({ ...p, startTime: e.target.value }))}
            />
            <Input
              id="qb-end"
              type="datetime-local"
              label="Window End Time"
              value={formState.endTime}
              onChange={(e) => setFormState((p) => ({ ...p, endTime: e.target.value }))}
            />

            <div className="form-grid__full qbuilder-toggles">
              <label className="qbuilder-check">
                <input
                  type="checkbox"
                  checked={formState.negativeMarking}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, negativeMarking: e.target.checked }))
                  }
                />
                <span>Enable Negative Marking</span>
              </label>

              {formState.negativeMarking && (
                <Input
                  id="qb-neg-val"
                  type="number"
                  min={0}
                  step="0.25"
                  label="Penalty per wrong answer"
                  value={formState.negativeMarkValue}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, negativeMarkValue: e.target.value }))
                  }
                />
              )}

              <label className="qbuilder-check">
                <input
                  type="checkbox"
                  checked={formState.shuffleQuestions}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, shuffleQuestions: e.target.checked }))
                  }
                />
                <span>Shuffle Questions per Attempt</span>
              </label>

              <label className="qbuilder-check">
                <input
                  type="checkbox"
                  checked={formState.shuffleOptions}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, shuffleOptions: e.target.checked }))
                  }
                />
                <span>Shuffle Options per Question</span>
              </label>

              <label className="qbuilder-check">
                <input
                  type="checkbox"
                  checked={formState.showResults}
                  onChange={(e) => setFormState((p) => ({ ...p, showResults: e.target.checked }))}
                />
                <span>Allow Detailed Answer Key Review After Submission</span>
              </label>
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card
          title="Select Questions"
          subtitle="Pick from your school question library or load an entire Question Bank."
        >
          <div className="toolbar-row">
            <SearchBar
              value={questionSearch}
              onChange={setQuestionSearch}
              placeholder="Filter questions..."
            />
            <div className="qbuilder-bank-import">
              <Select
                id="qb-load-bank"
                value={selectedBankId}
                onChange={(e) => setSelectedBankId(e.target.value)}
                placeholder="Pull from Question Bank..."
                options={banks.map((b) => ({
                  value: b._id,
                  label: `${b.bankName} (${(b.questionIds || []).length}q)`,
                }))}
              />
              <Button
                variant="outline"
                disabled={!selectedBankId}
                onClick={handleImportFromBank}
              >
                Import Bank
              </Button>
            </div>
          </div>

          <div className="qbuilder-q-list">
            {filteredQuestions.length === 0 ? (
              <p className="qbuilder-empty">
                No matching questions found for this subject. Add questions in Question Bank first.
              </p>
            ) : (
              filteredQuestions.map((q) => {
                const checked = formState.questionIds.includes(q._id);
                return (
                  <label
                    key={q._id}
                    className={`qbuilder-q-item ${checked ? 'qbuilder-q-item--selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleId('questionIds', q._id)}
                    />
                    <div className="qbuilder-q-item__body">
                      <strong>{q.questionText}</strong>
                      <div className="qbuilder-q-item__meta">
                        <Badge variant="info">{q.questionType}</Badge>
                        <Badge variant="neutral">{q.difficulty}</Badge>
                        <span>{q.marks} marks</span>
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card title="Assign Target Classes" subtitle="Only students in selected classes can view and attempt this quiz.">
          <div className="qbuilder-class-grid">
            {classes.map((cls) => {
              const checked = formState.classIds.includes(cls._id);
              return (
                <label
                  key={cls._id}
                  className={`qbuilder-class-card ${checked ? 'qbuilder-class-card--selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId('classIds', cls._id)}
                  />
                  <div>
                    <strong>{cls.className}</strong>
                    <div className="qbuilder-class-meta">
                      Sem {cls.semester} · Div {cls.division} · {cls.academicYear}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card title="Review & Confirm">
          <div className="qbuilder-review-grid">
            <div className="qbuilder-review-item">
              <span>Title</span>
              <strong>{formState.title || 'Untitled Quiz'}</strong>
            </div>
            <div className="qbuilder-review-item">
              <span>Duration &amp; Attempts</span>
              <strong>
                {formState.duration} mins · Max {formState.attemptLimit} attempt(s)
              </strong>
            </div>
            <div className="qbuilder-review-item">
              <span>Questions &amp; Marks</span>
              <strong>
                {formState.questionIds.length} questions · {selectedTotalMarks} total marks
              </strong>
            </div>
            <div className="qbuilder-review-item">
              <span>Assigned Classes</span>
              <strong>{formState.classIds.length} class(es) selected</strong>
            </div>
            <div className="qbuilder-review-item">
              <span>Negative Marking</span>
              <strong>
                {formState.negativeMarking ? `Yes (-${formState.negativeMarkValue})` : 'Disabled'}
              </strong>
            </div>
            <div className="qbuilder-review-item">
              <span>Detailed Answer Key</span>
              <strong>{formState.showResults ? 'Visible after submission' : 'Score Only'}</strong>
            </div>
          </div>

          <div className="qbuilder-review-actions">
            <Button
              variant="outline"
              disabled={isLockedForEdit || !formState.title || !formState.subjectId}
              isLoading={isSaving}
              onClick={saveDraft}
            >
              <Save size={16} />
              Save as Draft
            </Button>
            <Button
              variant="primary"
              disabled={
                isLockedForEdit ||
                !formState.title ||
                !formState.subjectId ||
                formState.questionIds.length === 0 ||
                formState.classIds.length === 0
              }
              isLoading={isSaving}
              onClick={saveAndPublish}
            >
              <Rocket size={16} />
              Publish Quiz &amp; Notify Students
            </Button>
          </div>
        </Card>
      )}

      <div className="qbuilder-footer-nav">
        <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
          <ArrowLeft size={16} />
          Previous Step
        </Button>
        {step < 4 ? (
          <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
            Next Step
            <ArrowRight size={16} />
          </Button>
        ) : (
          <span className="qbuilder-ready-hint">
            <CheckCircle2 size={16} />
            Ready to save or publish
          </span>
        )}
      </div>
    </div>
  );
}
