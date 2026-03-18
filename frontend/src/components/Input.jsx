import React from 'react';

const Input = React.forwardRef(({ id, label, type = 'text', error, ...props }, ref) => {
  return (
    <div className="form-group">
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <input
        ref={ref}
        id={id}
        type={type}
        className="form-input"
        style={{ borderColor: error ? 'var(--accent)' : '' }}
        {...props}
      />
      {error && <span style={{ color: 'var(--accent)', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
