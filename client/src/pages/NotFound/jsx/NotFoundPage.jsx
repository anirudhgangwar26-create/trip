import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button/Button';
import { useNotFound } from '../js/useNotFound';
import '../css/NotFoundPage.css';

export default function NotFoundPage() {
  const { isAuthenticated, returnPath } = useNotFound();

  return (
    <div className="notfound-page surface-grain">
      <div className="notfound-card">
        <div className="notfound-card__icon">
          <Compass size={32} />
        </div>
        <span className="notfound-card__code">404</span>
        <h1 className="notfound-card__title">Page not found</h1>
        <p className="notfound-card__desc">
          The page you requested does not exist or you do not have permission to open that route.
        </p>
        <Link to={returnPath}>
          <Button variant="primary" size="lg">
            <ArrowLeft size={18} />
            {isAuthenticated ? 'Return to Dashboard' : 'Back to Home'}
          </Button>
        </Link>
      </div>
    </div>
  );
}
