import { CheckCircle2 } from 'lucide-react';
import { ROLE_BENEFIT_CARDS } from '../js/carouselConfig';
import '../css/RoleBenefits.css';

export default function RoleBenefits() {
  return (
    <section id="benefits" className="roles-section">
      <div className="container">
        <div className="roles-section__header">
          <span className="roles-section__kicker">Role-Tailored Workspaces</span>
          <h2 className="roles-section__title">
            Purpose-built experiences for every stakeholder
          </h2>
          <p className="roles-section__lead">
            Every role receives dedicated tools, clear permissions, and clean reporting without clutter.
          </p>
        </div>

        <div className="roles-grid">
          {ROLE_BENEFIT_CARDS.map((card) => (
            <article key={card.role} className={`role-card ${card.accentClass}`}>
              <div className="role-card__head">
                <span className="role-card__badge">{card.badge}</span>
                <h3 className="role-card__title">{card.role}</h3>
                <p className="role-card__summary">{card.summary}</p>
              </div>
              <ul className="role-card__list">
                {card.points.map((point) => (
                  <li key={point} className="role-card__item">
                    <CheckCircle2 size={16} className="role-card__check" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
