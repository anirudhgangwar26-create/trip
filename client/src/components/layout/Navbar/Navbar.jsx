import { Menu, Moon, Sun, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import logoMark from '../../../assets/logo-mark.svg';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import Button from '../../ui/Button/Button';
import { useNavbar } from './Navbar.js';
import './Navbar.css';

export default function Navbar() {
  const {
    mobileOpen,
    toggleMobileMenu,
    closeMobileMenu,
    isAuthenticated,
    dashboardPath,
    isDark,
    toggleTheme,
  } = useNavbar();

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to={ROUTE_PATHS.LANDING} className="navbar__brand" onClick={closeMobileMenu}>
          <img src={logoMark} alt="QuizPulse" className="navbar__logo" />
          <span className="navbar__title">QuizPulse</span>
        </Link>

        <nav className={`navbar__links ${mobileOpen ? 'navbar__links--open' : ''}`}>
          <a href="#how-it-works" className="navbar__link" onClick={closeMobileMenu}>
            How It Works
          </a>
          <a href="#features" className="navbar__link" onClick={closeMobileMenu}>
            Features
          </a>
          <a href="#benefits" className="navbar__link" onClick={closeMobileMenu}>
            Roles
          </a>
          <a href="#faq" className="navbar__link" onClick={closeMobileMenu}>
            FAQ
          </a>

          <div className="navbar__actions">
            <button
              type="button"
              className="navbar__theme-btn"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {isAuthenticated ? (
              <Link to={dashboardPath} onClick={closeMobileMenu}>
                <Button variant="primary" size="md">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <Link to={ROUTE_PATHS.LOGIN} onClick={closeMobileMenu}>
                <Button variant="accent" size="md">
                  Portal Login
                </Button>
              </Link>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
