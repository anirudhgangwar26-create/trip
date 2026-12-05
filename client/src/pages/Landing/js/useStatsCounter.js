import { useEffect, useRef, useState } from 'react';

export function useStatsCounter(stats) {
  const sectionRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [counts, setCounts] = useState({
    schools: 0,
    students: 0,
    quizzes: 0,
    attempts: 0,
  });

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasAnimated) return undefined;

    const targets = {
      schools: Number(stats?.schools || 0),
      students: Number(stats?.students || 0),
      quizzes: Number(stats?.quizzes || 0),
      attempts: Number(stats?.attempts || 0),
    };

    const duration = 900;
    const startTime = performance.now();
    let frameId = null;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts({
        schools: Math.round(targets.schools * eased),
        students: Math.round(targets.students * eased),
        quizzes: Math.round(targets.quizzes * eased),
        attempts: Math.round(targets.attempts * eased),
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [hasAnimated, stats]);

  return {
    sectionRef,
    counts,
  };
}
