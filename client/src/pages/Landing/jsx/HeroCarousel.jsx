import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import Button from '../../../components/ui/Button/Button';
import { ROUTE_PATHS } from '../../../routes/routePaths';
import { resolveSlideImage } from '../js/carouselConfig';
import '../css/HeroCarousel.css';

export default function HeroCarousel({ slides }) {
  return (
    <section className="hero-carousel surface-grain">
      <div className="container">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={24}
          slidesPerView={1}
          loop={slides.length > 1}
          autoplay={{ delay: 5200, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation={slides.length > 1}
          className="hero-carousel__swiper"
        >
          {slides.map((slide, index) => {
            const ctaLink = slide.ctaLink || ROUTE_PATHS.LOGIN;
            const isAnchor = ctaLink.startsWith('#');
            return (
              <SwiperSlide key={slide._id || index}>
                <div className="hero-slide">
                  <div className="hero-slide__content">
                    <span className="hero-slide__eyebrow">
                      <ShieldCheck size={16} />
                      Enterprise Multi-School Quiz Infrastructure
                    </span>
                    <h1 className="hero-slide__title">{slide.title}</h1>
                    <p className="hero-slide__subtitle">{slide.subtitle}</p>
                    <div className="hero-slide__actions">
                      {isAnchor ? (
                        <a href={ctaLink}>
                          <Button variant="accent" size="lg">
                            {slide.ctaText || 'Explore Platform'}
                            <ArrowRight size={18} />
                          </Button>
                        </a>
                      ) : (
                        <Link to={ctaLink}>
                          <Button variant="accent" size="lg">
                            {slide.ctaText || 'Sign In to Portal'}
                            <ArrowRight size={18} />
                          </Button>
                        </Link>
                      )}
                      <a href="#how-it-works">
                        <Button variant="outline" size="lg">
                          See Academic Workflow
                        </Button>
                      </a>
                    </div>
                  </div>
                  <div className="hero-slide__visual">
                    <img
                      src={resolveSlideImage(slide.imageUrl, index)}
                      alt={slide.title}
                      className="hero-slide__img"
                    />
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
}
