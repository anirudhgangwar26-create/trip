import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import logoMark from '../../../assets/logo-mark.svg';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <div className="footer__brand">
            <img src={logoMark} alt="QuizPulse" className="footer__logo" />
            <span className="footer__brand-name">QuizPulse</span>
          </div>
          <p className="footer__tagline">
            Multi-school online assessment infrastructure built for isolated institutional cohorts,
            verified faculties, and secure server-graded examinations.
          </p>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Platform</h4>
          <a href="#how-it-works" className="footer__link">
            How It Works
          </a>
          <a href="#features" className="footer__link">
            Core Features
          </a>
          <a href="#faq" className="footer__link">
            Help &amp; FAQ
          </a>
          <Link to={ROUTE_PATHS.LOGIN} className="footer__link">
            Portal Login
          </Link>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Contact Support</h4>
          <div className="footer__contact-item">
            <Mail size={16} />
            <span>support@quizpulse.edu</span>
          </div>
          <div className="footer__contact-item">
            <Phone size={16} />
            <span>+1 (800) 555-0194</span>
          </div>
          <div className="footer__contact-item">
            <MapPin size={16} />
            <span>Academic Tech Park, Suite 400</span>
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>&copy; {new Date().getFullYear()} QuizPulse Assessment Suite. All rights reserved.</p>
      </div>
    </footer>
  );
}
