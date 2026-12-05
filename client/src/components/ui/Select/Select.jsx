import './Select.css';

export default function Select({
  label,
  id,
  options = [],
  placeholder,
  error,
  className = '',
  children,
  ...rest
}) {
  return (
    <div className={`select-field ${className}`}>
      {label && (
        <label htmlFor={id} className="select-field__label">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`select-field__control ${error ? 'select-field__control--error' : ''}`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
      {error && <span className="select-field__error">{error}</span>}
    </div>
  );
}
