import { ChevronDown } from 'lucide-react';
import { useFaqAccordion } from '../js/useFaqAccordion';
import '../css/FaqAccordion.css';

export default function FaqAccordion({ faqs }) {
  const { openIndex, toggleIndex } = useFaqAccordion(0);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  return (
    <section id="faq" className="faq-section">
      <div className="container">
        <div className="faq-section__layout">
          <div className="faq-section__intro">
            <span className="faq-section__kicker">Frequently Asked</span>
            <h2 className="faq-section__title">Questions &amp; Governance Policies</h2>
            <p className="faq-section__lead">
              Answers on institutional onboarding, exam integrity, and tenant boundaries.
            </p>
          </div>

          <div className="faq-list">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <article
                  key={item._id || idx}
                  className={`faq-item ${isOpen ? 'faq-item--open' : ''}`}
                >
                  <button
                    type="button"
                    className="faq-item__trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggleIndex(idx)}
                  >
                    <span className="faq-item__question">{item.question}</span>
                    <ChevronDown size={18} className="faq-item__chevron" />
                  </button>
                  {isOpen && <div className="faq-item__answer">{item.answer}</div>}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
