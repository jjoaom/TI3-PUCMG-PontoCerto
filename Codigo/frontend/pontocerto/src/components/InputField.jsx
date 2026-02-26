export default function InputField({ id, label, type = 'text', value, onChange, required, className = 'form-control', labelClassName = 'form-label', containerClassName = 'mb-3', ...rest }) {
  return (
    <div className={containerClassName}>
      {label && (
        <label className={labelClassName} htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={className}
        value={value}
        onChange={onChange}
        required={required}
        {...rest}
      />
    </div>
  );
}
