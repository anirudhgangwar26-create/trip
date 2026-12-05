import './Skeleton.css';

export default function Skeleton({ variant = 'line', count = 1 }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={`skeleton skeleton--${variant}`} />
      ))}
    </div>
  );
}
