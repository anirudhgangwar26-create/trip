import { useQuery } from '@tanstack/react-query';
import { siteContentService } from '../../../services/siteContentService';
import { FALLBACK_SLIDES } from './carouselConfig';

export function useLanding() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-landing-content'],
    queryFn: async () => {
      const res = await siteContentService.getPublicLanding();
      return res.data;
    },
    staleTime: 60 * 1000,
    retry: 1,
  });

  const carousel =
    Array.isArray(data?.carousel) && data.carousel.length > 0 ? data.carousel : FALLBACK_SLIDES;

  const features = Array.isArray(data?.features) ? data.features : [];
  const testimonials = Array.isArray(data?.testimonials) ? data.testimonials : [];
  const faqs = Array.isArray(data?.faqs) ? data.faqs : [];
  const stats = data?.stats || {
    schools: 0,
    students: 0,
    quizzes: 0,
    attempts: 0,
  };

  return {
    carousel,
    features,
    testimonials,
    faqs,
    stats,
    isLoading,
    isError,
  };
}
