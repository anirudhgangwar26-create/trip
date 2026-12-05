import './Spinner.css';

export default function Spinner({ fullScreen = false, label = 'Loading...', size = 'md' }) {
  return (
    <div className={`spinner-wrap ${fullScreen ? 'spinner-wrap--fullscreen' : ''}`}>
      <div className={`spinner spinner--${size}`} role="status" aria-label={label} />
      {label && <span className="spinner__label">{label}</span>}
    </div>
  );
}
