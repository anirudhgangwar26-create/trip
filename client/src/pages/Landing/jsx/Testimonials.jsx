import { Quote } from 'lucide-react';
import '../css/Testimonials.css';

export default function Testimonials({ testimonials }) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="testimonials-section">
      <div className="container">
        <div className="testimonials-section__header">
          <span className="testimonials-section__kicker">Academic Voices</span>
          <h2 className="testimonials-section__title">
            Trusted by deans, faculty, and student cohorts
          </h2>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((item, idx) => (
            <article key={item._id || idx} className="testimonial-card">
              <Quote size={24} className="testimonial-card__quote" />
              <h3 className="testimonial-card__headline">{item.title}</h3>
              <p className="testimonial-card__body">{item.description}</p>
              <footer className="testimonial-card__author">
                <strong className="testimonial-card__name">{item.authorName}</strong>
                <span className="testimonial-card__role">{item.authorRole}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
