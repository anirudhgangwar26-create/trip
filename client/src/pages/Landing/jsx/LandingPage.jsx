import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../../../components/layout/Footer/Footer';
import Navbar from '../../../components/layout/Navbar/Navbar.jsx';
import Button from '../../../components/ui/Button/Button';
import Spinner from '../../../components/ui/Spinner/Spinner';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import { useLanding } from '../js/useLanding';
import '../css/LandingPage.css';
import FaqAccordion from './FaqAccordion';
import FeaturesGrid from './FeaturesGrid';
import HeroCarousel from './HeroCarousel';
import HowItWorks from './HowItWorks';
import RoleBenefits from './RoleBenefits';
import StatsCounter from './StatsCounter';
import Testimonials from './Testimonials';

export default function LandingPage() {
  const { carousel, features, testimonials, faqs, stats, isLoading } = useLanding();

  return (
    <div className="landing-page">
      <Navbar />
      <main className="landing-page__main">
        {isLoading ? (
          <div className="landing-page__loader">
            <Spinner label="Loading QuizPulse platform..." />
          </div>
        ) : (
          <>
            <HeroCarousel slides={carousel} />
            <HowItWorks />
            <FeaturesGrid features={features} />
            <StatsCounter stats={stats} />
            <RoleBenefits />
            <Testimonials testimonials={testimonials} />
            <FaqAccordion faqs={faqs} />

            <section className="landing-cta">
              <div className="container">
                <div className="landing-cta__box">
                  <div>
                    <h2 className="landing-cta__title">Ready to access your school workspace?</h2>
                    <p className="landing-cta__sub">
                      Sign in with the institutional credentials issued by your administrator or
                      faculty.
                    </p>
                  </div>
                  <Link to={ROUTE_PATHS.LOGIN}>
                    <Button variant="accent" size="lg">
                      Sign In Now
                      <ArrowRight size={18} />
                    </Button>
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
