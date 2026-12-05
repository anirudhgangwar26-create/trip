import './Avatar.css';

function getInitials(name) {
  if (!name) return 'QP';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar--${size}`} aria-label={name || 'User avatar'}>
      {getInitials(name)}
    </span>
  );
}
