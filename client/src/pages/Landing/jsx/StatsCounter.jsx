import { Building2, ClipboardCheck, FileQuestion, GraduationCap } from 'lucide-react';
import { useStatsCounter } from '../js/useStatsCounter';
import '../css/StatsCounter.css';

export default function StatsCounter({ stats }) {
  const { sectionRef, counts } = useStatsCounter(stats);

  return (
    <section ref={sectionRef} className="stats-band">
      <div className="container">
        <div className="stats-band__grid">
          <div className="stats-band__item">
            <Building2 size={24} className="stats-band__icon" />
            <span className="stats-band__value">{counts.schools.toLocaleString()}</span>
            <span className="stats-band__label">Active Partner Schools</span>
          </div>
          <div className="stats-band__item">
            <GraduationCap size={24} className="stats-band__icon" />
            <span className="stats-band__value">{counts.students.toLocaleString()}</span>
            <span className="stats-band__label">Enrolled Students</span>
          </div>
          <div className="stats-band__item">
            <FileQuestion size={24} className="stats-band__icon" />
            <span className="stats-band__value">{counts.quizzes.toLocaleString()}</span>
            <span className="stats-band__label">Published Assessments</span>
          </div>
          <div className="stats-band__item">
            <ClipboardCheck size={24} className="stats-band__icon" />
            <span className="stats-band__value">{counts.attempts.toLocaleString()}</span>
            <span className="stats-band__label">Server-Graded Attempts</span>
          </div>
        </div>
      </div>
    </section>
  );
}
