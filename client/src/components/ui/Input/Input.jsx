import './Input.css';

export default function Input({
  label,
  error,
  helperText,
  id,
  as = 'input',
  className = '',
  ...rest
}) {
  const FieldTag = as;

  return (
    <div className={`field ${className}`}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
        </label>
      )}
      <FieldTag
        id={id}
        className={`field__control ${as === 'textarea' ? 'field__control--textarea' : ''} ${
          error ? 'field__control--error' : ''
        }`}
        {...rest}
      />
      {error ? (
        <span className="field__error">{error}</span>
      ) : (
        helperText && <span className="field__helper">{helperText}</span>
      )}
    </div>
  );
}
