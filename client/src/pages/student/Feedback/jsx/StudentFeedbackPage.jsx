import { MessageSquareHeart, Send, Star } from 'lucide-react';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import Card from '../../../../components/ui/Card/Card';
import EmptyState from '../../../../components/ui/EmptyState/EmptyState';
import Input from '../../../../components/ui/Input/Input';
import Select from '../../../../components/ui/Select/Select';
import Skeleton from '../../../../components/ui/Skeleton/Skeleton';
import { formatDateTime } from '../../../../utils/formatDate';
import { useStudentFeedback } from '../js/useStudentFeedback';
import '../css/StudentFeedbackPage.css';

const RATINGS = [1, 2, 3, 4, 5];

export default function StudentFeedbackPage() {
  const {
    quizOptions,
    feedbackList,
    isLoading,
    isSubmitting,
    quizId,
    setQuizId,
    rating,
    setRating,
    comments,
    setComments,
    handleSubmit,
  } = useStudentFeedback();

  return (
    <div className="sfeedback-page">
      <div className="page-header">
        <div>
          <h1>Quiz Feedback</h1>
          <p>Share constructive ratings and comments on assessments you have attempted.</p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton variant="card" count={2} />
      ) : (
        <div className="bento-grid">
          <div className="bento-span-5">
            <Card
              title="Submit or Update Feedback"
              subtitle="Only quizzes you have attempted are eligible"
            >
              {quizOptions.length === 0 ? (
                <EmptyState
                  icon={MessageSquareHeart}
                  title="No attempted quizzes yet"
                  description="Complete a quiz attempt before submitting feedback for your teacher."
                />
              ) : (
                <form className="sfeedback-form" onSubmit={handleSubmit}>
                  <Select
                    id="feedback-quiz"
                    label="Select Attempted Quiz"
                    value={quizId}
                    onChange={(e) => setQuizId(e.target.value)}
                    options={quizOptions}
                    required
                  />

                  <div className="sfeedback-rating">
                    <span className="sfeedback-rating__label">Overall Rating ({rating} / 5)</span>
                    <div className="sfeedback-stars" role="group" aria-label="Star rating">
                      {RATINGS.map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`sfeedback-star ${
                            star <= rating ? 'sfeedback-star--active' : ''
                          }`}
                          aria-label={`Rate ${star} out of 5`}
                        >
                          <Star size={20} fill={star <= rating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <Input
                    id="feedback-comments"
                    label="Comments (Optional)"
                    as="textarea"
                    rows={4}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Share thoughts on question clarity, difficulty, or timing..."
                  />

                  <div className="sfeedback-form__actions">
                    <Button type="submit" variant="primary" isLoading={isSubmitting}>
                      <Send size={15} />
                      Submit Feedback
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>

          <div className="bento-span-7">
            <Card title="My Submitted Feedback" subtitle={`${feedbackList.length} review(s) recorded`}>
              {feedbackList.length === 0 ? (
                <EmptyState
                  title="No feedback submitted yet"
                  description="Your submitted quiz ratings and comments will appear here."
                />
              ) : (
                <div className="sfeedback-list">
                  {feedbackList.map((fb) => (
                    <article key={fb._id} className="sfeedback-item">
                      <div className="sfeedback-item__top">
                        <strong>{fb.quizId?.title || 'Quiz'}</strong>
                        <Badge variant="info">{fb.rating} / 5 Stars</Badge>
                      </div>
                      <p className="sfeedback-item__comment">
                        {fb.comments || 'No written comments provided.'}
                      </p>
                      <span className="sfeedback-item__date">{formatDateTime(fb.createdAt)}</span>
                    </article>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
