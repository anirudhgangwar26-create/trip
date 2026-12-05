import { motion } from 'framer-motion';
import { FALLBACK_FEATURES, getFeatureIconComponent } from '../js/FeaturesGrid';
import '../css/FeaturesGrid.css';

export default function FeaturesGrid({ features }) {
  const items = features.length > 0 ? features : FALLBACK_FEATURES;

  return (
    <section id="features" className="features-section">
      <div className="container">
        <div className="features-section__header">
          <span className="features-section__kicker">Platform Capabilities</span>
          <h2 className="features-section__title">
            Security, reliability, and speed in every exam window
          </h2>
          <p className="features-section__lead">
            Engineered for real institutional assessments—from reusable question banks to
            zero-leak answer protection.
          </p>
        </div>

        <div className="features-grid">
          {items.map((feature, index) => {
            const IconComponent = getFeatureIconComponent(feature.iconName);
            return (
              <motion.article
                key={feature._id || index}
                className="feature-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
              >
                <div className="feature-card__icon">
                  <IconComponent size={22} />
                </div>
                {feature.subtitle && <span className="feature-card__sub">{feature.subtitle}</span>}
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
