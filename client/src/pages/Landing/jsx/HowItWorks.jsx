import { motion } from 'framer-motion';
import { HOW_IT_WORKS_STEPS } from '../js/carouselConfig';
import '../css/HowItWorks.css';

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-section">
      <div className="container">
        <div className="how-section__header">
          <span className="how-section__kicker">Verified Academic Chain</span>
          <h2 className="how-section__title">Top-down onboarding built for real schools</h2>
          <p className="how-section__lead">
            Zero unverified signups. Every account is provisioned cleanly through your institution’s
            hierarchy so classes, teachers, and exams stay strictly isolated.
          </p>
        </div>

        <div className="how-grid">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <motion.article
              key={item.step}
              className="how-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
            >
              <div className="how-card__top">
                <span className="how-card__step">{item.step}</span>
                <span className="how-card__role">{item.role}</span>
              </div>
              <h3 className="how-card__title">{item.title}</h3>
              <p className="how-card__desc">{item.description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
